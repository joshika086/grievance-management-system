package com.civicresolve.controller;

import com.civicresolve.dto.GrievanceDtos.DashboardStatsDto;
import com.civicresolve.dto.GrievanceDtos.GrievanceDto;
import com.civicresolve.entity.User;
import com.civicresolve.service.AuthService;
import com.civicresolve.service.GrievanceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/grievances")
public class GrievanceController {

    private final GrievanceService grievanceService;
    private final AuthService authService;

    public GrievanceController(GrievanceService grievanceService, AuthService authService) {
        this.grievanceService = grievanceService;
        this.authService = authService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboard(Authentication authentication) {
        User citizen = authService.getAuthenticatedUser(authentication.getName());
        return ResponseEntity.ok(grievanceService.getCitizenDashboard(citizen.getId()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<GrievanceDto>> getMyGrievances(Authentication authentication) {
        User citizen = authService.getAuthenticatedUser(authentication.getName());
        return ResponseEntity.ok(grievanceService.getCitizenGrievances(citizen.getId()));
    }

    @GetMapping("/track/{grievanceCode}")
    public ResponseEntity<GrievanceDto> trackGrievance(
            @PathVariable String grievanceCode,
            Authentication authentication
    ) {
        User currentUser = authService.getAuthenticatedUser(authentication.getName());
        return ResponseEntity.ok(grievanceService.trackByCode(grievanceCode, currentUser));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<GrievanceDto> submitGrievance(
            Authentication authentication,
            @RequestParam String title,
            @RequestParam String description,
            @RequestParam String location,
            @RequestParam String address,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false, defaultValue = "MEDIUM") String priority,
            @RequestParam(required = false) String aiCategory,
            @RequestParam(required = false) String aiRecommendedDepartment,
            @RequestParam(required = false) String aiPriority,
            @RequestParam(required = false) String aiReasoning,
            @RequestPart(value = "image", required = false) MultipartFile image
    ) {
        User citizen = authService.getAuthenticatedUser(authentication.getName());
        GrievanceDto created = grievanceService.submitGrievance(
                citizen,
                title,
                description,
                location,
                address,
                category,
                departmentId,
                priority,
                aiCategory,
                aiRecommendedDepartment,
                aiPriority,
                aiReasoning,
                image
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
