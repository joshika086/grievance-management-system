package com.civicresolve.dto;

import com.civicresolve.entity.GrievanceStatus;
import com.civicresolve.entity.Priority;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public class GrievanceDtos {

    public record StatusHistoryDto(
            Long id,
            GrievanceStatus status,
            String remarks,
            String updatedByName,
            LocalDateTime createdAt
    ) {}

    public record GrievanceDto(
            Long id,
            String grievanceCode,
            String title,
            String description,
            String location,
            String address,
            String category,
            String aiCategory,
            String aiRecommendedDepartment,
            String aiPriority,
            String aiReasoning,
            Priority priority,
            GrievanceStatus status,
            String imageUrl,
            Long citizenId,
            String citizenName,
            String citizenEmail,
            String citizenMobile,
            Long departmentId,
            String departmentName,
            LocalDateTime createdAt,
            LocalDateTime updatedAt,
            List<StatusHistoryDto> history
    ) {}

    public record DashboardStatsDto(
            long totalGrievances,
            long pendingGrievances,
            long inProgressGrievances,
            long resolvedGrievances,
            List<GrievanceDto> recentGrievances
    ) {}

    public record AdminUpdateRequest(
            Long departmentId,
            @NotNull(message = "Status is required")
            GrievanceStatus status,
            String remarks
    ) {}
}
