package com.civicresolve.service;

import com.civicresolve.dto.GrievanceDtos.*;
import com.civicresolve.entity.*;
import com.civicresolve.exception.ApiException;
import com.civicresolve.repository.DepartmentRepository;
import com.civicresolve.repository.GrievanceRepository;
import com.civicresolve.repository.GrievanceStatusHistoryRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Year;
import java.util.List;
import java.util.UUID;

@Service
public class GrievanceService {

    private static final List<GrievanceStatus> PENDING_STATUSES = List.of(
            GrievanceStatus.SUBMITTED,
            GrievanceStatus.DEPARTMENT_ASSIGNED,
            GrievanceStatus.UNDER_REVIEW
    );

    private final GrievanceRepository grievanceRepository;
    private final DepartmentRepository departmentRepository;
    private final GrievanceStatusHistoryRepository historyRepository;
    private final NotificationService notificationService;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public GrievanceService(
            GrievanceRepository grievanceRepository,
            DepartmentRepository departmentRepository,
            GrievanceStatusHistoryRepository historyRepository,
            NotificationService notificationService
    ) {
        this.grievanceRepository = grievanceRepository;
        this.departmentRepository = departmentRepository;
        this.historyRepository = historyRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public GrievanceDto submitGrievance(
            User citizen,
            String title,
            String description,
            String location,
            String address,
            String category,
            Long departmentId,
            String priorityStr,
            String aiCategory,
            String aiRecommendedDepartment,
            String aiPriority,
            String aiReasoning,
            MultipartFile image
    ) {
        if (title == null || title.isBlank() || description == null || description.isBlank()
                || location == null || location.isBlank() || address == null || address.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Title, description, location, and address are required.");
        }

        Grievance grievance = new Grievance();
        grievance.setGrievanceCode(generateTempCode());
        grievance.setTitle(title.trim());
        grievance.setDescription(description.trim());
        grievance.setLocation(location.trim());
        grievance.setAddress(address.trim());
        grievance.setCategory(cleanOrNull(category) != null ? category.trim() : cleanOrNull(aiCategory));
        grievance.setAiCategory(cleanOrNull(aiCategory));
        grievance.setAiRecommendedDepartment(cleanOrNull(aiRecommendedDepartment));
        grievance.setAiPriority(cleanOrNull(aiPriority));
        grievance.setAiReasoning(cleanOrNull(aiReasoning));
        grievance.setPriority(parsePriority(priorityStr));
        grievance.setCitizen(citizen);

        if (departmentId != null) {
            Department department = departmentRepository.findById(departmentId)
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected department not found."));
            grievance.setDepartment(department);
            grievance.setStatus(GrievanceStatus.DEPARTMENT_ASSIGNED);
        } else {
            grievance.setStatus(GrievanceStatus.SUBMITTED);
        }

        if (image != null && !image.isEmpty()) {
            grievance.setImageUrl(saveUploadedImage(image));
        }

        Grievance saved = grievanceRepository.save(grievance);

        // Assign clean sequential human-readable code (e.g., GRV-2026-0001)
        String finalCode = String.format("GRV-%d-%04d", Year.now().getValue(), saved.getId());
        saved.setGrievanceCode(finalCode);
        saved = grievanceRepository.save(saved);

        addHistoryEntry(
                saved,
                GrievanceStatus.SUBMITTED,
                "Complaint submitted by citizen.",
                citizen
        );

        if (saved.getDepartment() != null) {
            addHistoryEntry(
                    saved,
                    GrievanceStatus.DEPARTMENT_ASSIGNED,
                    "Initially routed to " + saved.getDepartment().getName() + ".",
                    citizen
            );
        }

        notificationService.createNotification(
                citizen,
                saved,
                "Grievance Submitted",
                "Your grievance " + finalCode + " has been submitted successfully."
        );

        return toDto(saved, true);
    }

    public DashboardStatsDto getCitizenDashboard(Long citizenId) {
        long total = grievanceRepository.countByCitizenId(citizenId);
        long pending = grievanceRepository.countByCitizenIdAndStatusIn(citizenId, PENDING_STATUSES);
        long inProgress = grievanceRepository.countByCitizenIdAndStatus(citizenId, GrievanceStatus.IN_PROGRESS);
        long resolved = grievanceRepository.countByCitizenIdAndStatus(citizenId, GrievanceStatus.RESOLVED);

        List<GrievanceDto> recent = grievanceRepository.findTop5ByCitizenIdOrderByCreatedAtDesc(citizenId)
                .stream()
                .map(g -> toDto(g, false))
                .toList();

        return new DashboardStatsDto(total, pending, inProgress, resolved, recent);
    }

    public List<GrievanceDto> getCitizenGrievances(Long citizenId) {
        return grievanceRepository.findByCitizenIdOrderByCreatedAtDesc(citizenId)
                .stream()
                .map(g -> toDto(g, false))
                .toList();
    }

    public GrievanceDto trackByCode(String grievanceCode, User currentUser) {
        Grievance grievance = grievanceRepository.findByGrievanceCodeIgnoreCase(grievanceCode.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No grievance found with ID: " + grievanceCode));

        // Strict citizen privacy: citizens can only view their own complaints
        if (currentUser.getRole() != Role.ADMIN && !grievance.getCitizen().getId().equals(currentUser.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only track your own submitted grievances.");
        }

        return toDto(grievance, true);
    }

    public DashboardStatsDto getAdminDashboard() {
        long total = grievanceRepository.count();
        long pending = grievanceRepository.countByStatusIn(PENDING_STATUSES);
        long inProgress = grievanceRepository.countByStatus(GrievanceStatus.IN_PROGRESS);
        long resolved = grievanceRepository.countByStatus(GrievanceStatus.RESOLVED);

        List<GrievanceDto> recent = grievanceRepository.findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(g -> toDto(g, true))
                .toList();

        return new DashboardStatsDto(total, pending, inProgress, resolved, recent);
    }

    public List<GrievanceDto> searchAllGrievances(String search, String statusStr) {
        GrievanceStatus status = null;
        if (statusStr != null && !statusStr.isBlank() && !"ALL".equalsIgnoreCase(statusStr)) {
            try {
                status = GrievanceStatus.valueOf(statusStr.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid status filter: " + statusStr);
            }
        }
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();

        return grievanceRepository.searchGrievances(cleanSearch, status)
                .stream()
                .map(g -> toDto(g, true))
                .toList();
    }

    public GrievanceDto getGrievanceById(Long id) {
        Grievance grievance = grievanceRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Grievance not found."));
        return toDto(grievance, true);
    }

    @Transactional
    public GrievanceDto updateGrievanceByAdmin(Long id, AdminUpdateRequest request, User admin) {
        Grievance grievance = grievanceRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Grievance not found."));

        StringBuilder noteBuilder = new StringBuilder();
        if (request.departmentId() != null) {
            Department dept = departmentRepository.findById(request.departmentId())
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Department not found."));
            boolean deptChanged = grievance.getDepartment() == null
                    || !grievance.getDepartment().getId().equals(dept.getId());
            grievance.setDepartment(dept);
            if (deptChanged) {
                noteBuilder.append("Assigned to ").append(dept.getName()).append(". ");
            }
        }

        grievance.setStatus(request.status());
        if (request.remarks() != null && !request.remarks().isBlank()) {
            noteBuilder.append(request.remarks().trim());
        } else if (noteBuilder.isEmpty()) {
            noteBuilder.append("Status updated to ").append(request.status().name().replace('_', ' ')).append(".");
        }

        Grievance updated = grievanceRepository.save(grievance);

        addHistoryEntry(updated, updated.getStatus(), noteBuilder.toString().trim(), admin);

        notificationService.createNotification(
                updated.getCitizen(),
                updated,
                "Status Update: " + updated.getGrievanceCode(),
                noteBuilder.toString().trim()
        );

        return toDto(updated, true);
    }

    private void addHistoryEntry(Grievance grievance, GrievanceStatus status, String remarks, User actor) {
        GrievanceStatusHistory entry = new GrievanceStatusHistory();
        entry.setGrievance(grievance);
        entry.setStatus(status);
        entry.setRemarks(remarks);
        entry.setUpdatedBy(actor);
        historyRepository.save(entry);
    }

    private String saveUploadedImage(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null || !(contentType.equals("image/png")
                || contentType.equals("image/jpeg")
                || contentType.equals("image/webp"))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PNG, JPG, and WEBP images are allowed.");
        }

        try {
            Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);

            String extension = switch (contentType) {
                case "image/png" -> ".png";
                case "image/webp" -> ".webp";
                default -> ".jpg";
            };
            String filename = "grv_" + UUID.randomUUID().toString().replace("-", "") + extension;
            Path target = dir.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            return "/uploads/" + filename;
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save uploaded image.");
        }
    }

    private Priority parsePriority(String priorityStr) {
        if (priorityStr == null || priorityStr.isBlank()) {
            return Priority.MEDIUM;
        }
        try {
            return Priority.valueOf(priorityStr.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return Priority.MEDIUM;
        }
    }

    private String generateTempCode() {
        return "TMP-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
    }

    private String cleanOrNull(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }

    public GrievanceDto toDto(Grievance g, boolean includeHistory) {
        List<StatusHistoryDto> historyDtos = List.of();
        if (includeHistory) {
            historyDtos = historyRepository.findByGrievanceIdOrderByCreatedAtDesc(g.getId())
                    .stream()
                    .map(h -> new StatusHistoryDto(
                            h.getId(),
                            h.getStatus(),
                            h.getRemarks(),
                            h.getUpdatedBy() != null ? h.getUpdatedBy().getFullName() : null,
                            h.getCreatedAt()
                    ))
                    .toList();
        }

        return new GrievanceDto(
                g.getId(),
                g.getGrievanceCode(),
                g.getTitle(),
                g.getDescription(),
                g.getLocation(),
                g.getAddress(),
                g.getCategory(),
                g.getAiCategory(),
                g.getAiRecommendedDepartment(),
                g.getAiPriority(),
                g.getAiReasoning(),
                g.getPriority(),
                g.getStatus(),
                g.getImageUrl(),
                g.getCitizen().getId(),
                g.getCitizen().getFullName(),
                g.getCitizen().getEmail(),
                g.getCitizen().getMobileNumber(),
                g.getDepartment() != null ? g.getDepartment().getId() : null,
                g.getDepartment() != null ? g.getDepartment().getName() : null,
                g.getCreatedAt(),
                g.getUpdatedAt(),
                historyDtos
        );
    }
}
