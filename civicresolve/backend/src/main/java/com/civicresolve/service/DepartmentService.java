package com.civicresolve.service;

import com.civicresolve.dto.DepartmentDtos.*;
import com.civicresolve.entity.Department;
import com.civicresolve.exception.ApiException;
import com.civicresolve.repository.DepartmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public List<DepartmentDto> getActiveDepartments() {
        return departmentRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(this::toDto)
                .toList();
    }

    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAllByOrderByNameAsc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public DepartmentDto createDepartment(DepartmentRequest request) {
        String name = request.name().trim();
        String code = request.code().trim().toUpperCase();

        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Department with this name already exists.");
        }
        if (departmentRepository.existsByCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Department with this code already exists.");
        }

        Department dept = new Department();
        dept.setName(name);
        dept.setCode(code);
        dept.setDescription(request.description());
        dept.setContactEmail(request.contactEmail());
        dept.setActive(request.active() == null || request.active());

        return toDto(departmentRepository.save(dept));
    }

    @Transactional
    public DepartmentDto updateDepartment(Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));

        String newName = request.name().trim();
        String newCode = request.code().trim().toUpperCase();

        departmentRepository.findByNameIgnoreCase(newName)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ApiException(HttpStatus.CONFLICT, "Another department already uses this name.");
                });

        departmentRepository.findByCodeIgnoreCase(newCode)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ApiException(HttpStatus.CONFLICT, "Another department already uses this code.");
                });

        dept.setName(newName);
        dept.setCode(newCode);
        dept.setDescription(request.description());
        dept.setContactEmail(request.contactEmail());
        if (request.active() != null) {
            dept.setActive(request.active());
        }

        return toDto(departmentRepository.save(dept));
    }

    @Transactional
    public void deleteDepartment(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        dept.setActive(false);
        departmentRepository.save(dept);
    }

    public DepartmentDto toDto(Department dept) {
        return new DepartmentDto(
                dept.getId(),
                dept.getName(),
                dept.getCode(),
                dept.getDescription(),
                dept.getContactEmail(),
                dept.isActive()
        );
    }
}
