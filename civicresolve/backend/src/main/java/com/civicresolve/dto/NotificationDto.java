package com.civicresolve.dto;

import java.time.LocalDateTime;

public record NotificationDto(
        Long id,
        String title,
        String message,
        boolean read,
        Long grievanceId,
        String grievanceCode,
        LocalDateTime createdAt
) {}
