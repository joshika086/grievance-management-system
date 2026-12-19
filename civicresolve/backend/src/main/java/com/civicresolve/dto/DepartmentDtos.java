package com.civicresolve.dto;

import jakarta.validation.constraints.NotBlank;

public class DepartmentDtos {

    public record DepartmentDto(
            Long id,
            String name,
            String code,
            String description,
            String contactEmail,
            boolean active
    ) {}

    public record DepartmentRequest(
            @NotBlank(message = "Department name is required")
            String name,
            @NotBlank(message = "Department code is required")
            String code,
            String description,
            String contactEmail,
            Boolean active
    ) {}
}
