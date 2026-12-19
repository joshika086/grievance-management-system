package com.civicresolve.ai;

import com.civicresolve.dto.AiDtos.*;
import com.civicresolve.entity.Department;
import com.civicresolve.entity.Grievance;
import com.civicresolve.entity.User;
import com.civicresolve.exception.ApiException;
import com.civicresolve.repository.DepartmentRepository;
import com.civicresolve.repository.GrievanceRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CivicAiService {

    private final DepartmentRepository departmentRepository;
    private final GrievanceRepository grievanceRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${app.ai.provider:gemini}")
    private String provider;

    @Value("${app.ai.api-key:}")
    private String apiKey;

    @Value("${app.ai.model:gemini-2.0-flash}")
    private String model;

    @Value("${app.ai.openai-base-url:https://api.openai.com/v1}")
    private String openaiBaseUrl;

    public CivicAiService(
            DepartmentRepository departmentRepository,
            GrievanceRepository grievanceRepository,
            ObjectMapper objectMapper
    ) {
        this.departmentRepository = departmentRepository;
        this.grievanceRepository = grievanceRepository;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    public ClassifyResponse classifyGrievance(ClassifyRequest request) {
        ensureApiKeyConfigured();

        List<Department> activeDepartments = departmentRepository.findByActiveTrueOrderByNameAsc();
        String deptListText = activeDepartments.stream()
                .map(d -> "- " + d.getName() + " (code: " + d.getCode() + "): " + nullSafe(d.getDescription()))
                .collect(Collectors.joining("\n"));

        String langInstruction = "ta".equalsIgnoreCase(request.language())
                ? "Write the 'reasoning' field in simple, understandable Tamil. Keep 'departmentName' EXACTLY as listed above in English, and 'priority' as LOW, MEDIUM, HIGH, or CRITICAL."
                : "Write the 'reasoning' field in concise English. Keep 'departmentName' EXACTLY as listed above, and 'priority' as LOW, MEDIUM, HIGH, or CRITICAL.";

        String systemPrompt = """
                You are an AI civic grievance classifier for a municipal grievance management system called CivicResolve.
                Analyze the citizen's complaint (which may be in English or Tamil) and classify it into ONE of the active departments below.

                Active Departments:
                %s

                Priority Rules:
                - CRITICAL: Immediate threat to life/safety (e.g., live exposed wire, major flood, burst main pipeline flooding houses).
                - HIGH: Serious service disruption affecting many residents (e.g., water leakage on street, sewage overflow, complete power outage).
                - MEDIUM: Important civic issue needing timely attention (e.g., pothole, non-working street light, uncollected garbage).
                - LOW: Minor inconvenience or cosmetic issue.

                %s

                Respond ONLY with valid raw JSON (no markdown fences, no extra text) using this exact structure:
                {
                  "category": "Short category name (e.g., Water Supply, Street Lighting, Road Damage)",
                  "departmentName": "Exact department name from the list above",
                  "priority": "LOW | MEDIUM | HIGH | CRITICAL",
                  "reasoning": "One brief sentence explaining why"
                }
                """.formatted(deptListText, langInstruction);

        String userPrompt = "Title: " + nullSafe(request.title()) + "\nDescription: " + request.description();

        String rawText = callLlm(systemPrompt, userPrompt, List.of());
        JsonNode json = parseJsonSafely(rawText);

        String category = json.path("category").asText("General Civic Issue").trim();
        String deptName = json.path("departmentName").asText("").trim();
        String priority = normalizePriority(json.path("priority").asText("MEDIUM"));
        String reasoning = json.path("reasoning").asText("").trim();

        Department matched = activeDepartments.stream()
                .filter(d -> d.getName().equalsIgnoreCase(deptName))
                .findFirst()
                .orElseGet(() -> activeDepartments.stream()
                        .filter(d -> !deptName.isEmpty() && d.getName().toLowerCase().contains(deptName.toLowerCase()))
                        .findFirst()
                        .orElse(null));

        return new ClassifyResponse(
                category,
                matched != null ? matched.getId() : null,
                matched != null ? matched.getName() : deptName,
                priority,
                reasoning
        );
    }

    public ChatResponse chat(ChatRequest request, User currentUser) {
        ensureApiKeyConfigured();

        List<Department> activeDepartments = departmentRepository.findByActiveTrueOrderByNameAsc();
        String deptContext = activeDepartments.stream()
                .map(d -> "- " + d.getName() + ": " + nullSafe(d.getDescription()))
                .collect(Collectors.joining("\n"));

        List<Grievance> userGrievances = grievanceRepository.findByCitizenIdOrderByCreatedAtDesc(currentUser.getId());
        String grievanceContext;
        if (userGrievances.isEmpty()) {
            grievanceContext = "This citizen currently has NO submitted grievances in the database.";
        } else {
            grievanceContext = userGrievances.stream()
                    .limit(15)
                    .map(g -> String.format(
                            "- ID: %s | Title: %s | Category: %s | Department: %s | Priority: %s | Status: %s | Submitted: %s | Updated: %s",
                            g.getGrievanceCode(),
                            g.getTitle(),
                            nullSafe(g.getCategory()),
                            g.getDepartment() != null ? g.getDepartment().getName() : "Not assigned yet",
                            g.getPriority().name(),
                            g.getStatus().name(),
                            g.getCreatedAt(),
                            g.getUpdatedAt()
                    ))
                    .collect(Collectors.joining("\n"));
        }

        String languageRule = "ta".equalsIgnoreCase(request.language())
                ? "Respond in simple, clear, understandable Tamil (even if you include English grievance IDs or department names where helpful). If the user writes in English, you may still prefer Tamil unless they explicitly ask for English."
                : "Respond in clear, friendly English. If the user writes in Tamil, respond in simple, understandable Tamil.";

        String systemPrompt = """
                You are the CivicResolve AI Assistant helping citizens with civic grievance lodging and tracking.
                Citizen name: %s

                Active Municipal Departments:
                %s

                How citizens submit a grievance in CivicResolve:
                1. Click "Submit Grievance" in the sidebar.
                2. Enter Title, Description, Location, Full Address, and optionally upload an image.
                3. Click "Analyze with AI" to auto-detect Category, Department, and Priority.
                4. Review/adjust the recommendations and click "Submit Grievance".
                5. A unique Grievance ID (like GRV-2026-0001) is generated for tracking.

                Complaint status lifecycle:
                Submitted -> Department Assigned -> Under Review -> In Progress -> Resolved.

                Actual grievances for THIS citizen from the MySQL database:
                %s

                STRICT RULES:
                - For complaint tracking/status questions, ONLY use the exact database records listed above.
                - NEVER invent, guess, or fabricate grievance IDs, dates, departments, or statuses.
                - If the user asks about a grievance ID not in their list above, politely tell them you cannot find that ID in their account.
                - Keep answers concise, helpful, and easy to understand.
                - %s

                Respond ONLY with valid raw JSON (no markdown code fences) using this exact structure:
                {
                  "reply": "Your helpful response text",
                  "suggestedCategory": "Optional category name if the user described a complaint, otherwise empty string",
                  "suggestedDepartment": "Optional EXACT department name from the list above if relevant, otherwise empty string"
                }
                """.formatted(currentUser.getFullName(), deptContext, grievanceContext, languageRule);

        String rawText = callLlm(systemPrompt, request.message(), request.history() != null ? request.history() : List.of());
        JsonNode json = parseJsonSafely(rawText);

        String reply = json.path("reply").asText("").trim();
        if (reply.isEmpty()) {
            reply = rawText.trim();
        }
        String suggestedCategory = emptyToNull(json.path("suggestedCategory").asText(""));
        String suggestedDepartment = emptyToNull(json.path("suggestedDepartment").asText(""));

        return new ChatResponse(reply, suggestedCategory, suggestedDepartment);
    }

    private void ensureApiKeyConfigured() {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI API key is not configured. Please set the AI_API_KEY environment variable (and optionally AI_PROVIDER=gemini or openai, and AI_MODEL) in the Spring Boot backend and restart the server."
            );
        }
    }

    private String callLlm(String systemPrompt, String userMessage, List<ChatMessage> history) {
        try {
            if ("openai".equalsIgnoreCase(provider)) {
                return callOpenAi(systemPrompt, userMessage, history);
            }
            return callGemini(systemPrompt, userMessage, history);
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to communicate with the AI provider (" + provider + "): " + ex.getMessage()
            );
        }
    }

    private String callGemini(String systemPrompt, String userMessage, List<ChatMessage> history) throws Exception {
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model,
                apiKey
        );

        List<Map<String, Object>> contents = new ArrayList<>();
        for (ChatMessage msg : history) {
            if (msg.content() == null || msg.content().isBlank()) continue;
            String geminiRole = "assistant".equalsIgnoreCase(msg.role()) ? "model" : "user";
            contents.add(Map.of(
                    "role", geminiRole,
                    "parts", List.of(Map.of("text", msg.content()))
            ));
        }
        contents.add(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", userMessage))
        ));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt))));
        body.put("contents", contents);
        body.put("generationConfig", Map.of(
                "temperature", 0.3,
                "responseMimeType", "application/json"
        ));

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();

        HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new ApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Gemini API returned HTTP " + response.statusCode() + ". Please verify your AI_API_KEY and AI_MODEL (" + model + ")."
            );
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
        if (textNode.isMissingNode() || textNode.asText().isBlank()) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Gemini API returned an empty response.");
        }
        return textNode.asText();
    }

    private String callOpenAi(String systemPrompt, String userMessage, List<ChatMessage> history) throws Exception {
        String base = openaiBaseUrl.endsWith("/") ? openaiBaseUrl.substring(0, openaiBaseUrl.length() - 1) : openaiBaseUrl;
        String url = base + "/chat/completions";

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt));
        for (ChatMessage msg : history) {
            if (msg.content() == null || msg.content().isBlank()) continue;
            String role = "assistant".equalsIgnoreCase(msg.role()) ? "assistant" : "user";
            messages.add(Map.of("role", role, "content", msg.content()));
        }
        messages.add(Map.of("role", "user", "content", userMessage));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("messages", messages);
        body.put("temperature", 0.3);
        body.put("response_format", Map.of("type", "json_object"));

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();

        HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new ApiException(
                    HttpStatus.BAD_GATEWAY,
                    "OpenAI API returned HTTP " + response.statusCode() + ". Please verify your AI_API_KEY and AI_MODEL (" + model + ")."
            );
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode textNode = root.path("choices").path(0).path("message").path("content");
        if (textNode.isMissingNode() || textNode.asText().isBlank()) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "OpenAI API returned an empty response.");
        }
        return textNode.asText();
    }

    private JsonNode parseJsonSafely(String rawText) {
        try {
            String cleaned = rawText.trim();
            if (cleaned.startsWith("```")) {
                cleaned = cleaned.replaceFirst("^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
            }
            return objectMapper.readTree(cleaned);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "AI returned an unexpected format. Please try again.");
        }
    }

    private String normalizePriority(String raw) {
        String p = raw == null ? "MEDIUM" : raw.trim().toUpperCase();
        return switch (p) {
            case "LOW", "MEDIUM", "HIGH", "CRITICAL" -> p;
            default -> "MEDIUM";
        };
    }

    private String nullSafe(String value) {
        return value == null ? "" : value;
    }

    private String emptyToNull(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
