package com.civicresolve.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class AiDtos {

    public record ClassifyRequest(
            String title,
            @NotBlank(message = "Complaint description is required")
            String description,
            String language
    ) {}

    public record ClassifyResponse(
            String category,
            Long departmentId,
            String departmentName,
            String priority,
            String reasoning
    ) {}

    public record ChatMessage(
            String role,
            String content
    ) {}

    public record ChatRequest(
            @NotBlank(message = "Message is required")
            String message,
            String language,
            List<ChatMessage> history
    ) {}

    public record ChatResponse(
            String reply,
            String suggestedCategory,
            String suggestedDepartment
    ) {}
}
