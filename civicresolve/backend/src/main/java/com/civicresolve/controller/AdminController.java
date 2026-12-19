package com.civicresolve.controller;

import com.civicresolve.dto.GrievanceDtos.AdminUpdateRequest;
import com.civicresolve.dto.GrievanceDtos.DashboardStatsDto;
import com.civicresolve.dto.GrievanceDtos.GrievanceDto;
import com.civicresolve.entity.User;
import com.civicresolve.service.AuthService;
import com.civicresolve.service.GrievanceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final GrievanceService grievanceService;
    private final AuthService authService;

    public AdminController(GrievanceService grievanceService, AuthService authService) {
        this.grievanceService = grievanceService;
        this.authService = authService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboard() {
        return ResponseEntity.ok(grievanceService.getAdminDashboard());
    }

    @GetMapping("/grievances")
    public ResponseEntity<List<GrievanceDto>> getAllGrievances(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(grievanceService.searchAllGrievances(search, status));
    }

    @GetMapping("/grievances/{id}")
    public ResponseEntity<GrievanceDto> getGrievanceById(@PathVariable Long id) {
        return ResponseEntity.ok(grievanceService.getGrievanceById(id));
    }

    @PutMapping("/grievances/{id}")
    public ResponseEntity<GrievanceDto> updateGrievance(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateRequest request,
            Authentication authentication
    ) {
        User admin = authService.getAuthenticatedUser(authentication.getName());
        return ResponseEntity.ok(grievanceService.updateGrievanceByAdmin(id, request, admin));
    }
}
