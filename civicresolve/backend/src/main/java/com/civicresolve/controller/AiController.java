package com.civicresolve.controller;

import com.civicresolve.ai.CivicAiService;
import com.civicresolve.dto.AiDtos.*;
import com.civicresolve.entity.User;
import com.civicresolve.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final CivicAiService civicAiService;
    private final AuthService authService;

    public AiController(CivicAiService civicAiService, AuthService authService) {
        this.civicAiService = civicAiService;
        this.authService = authService;
    }

    @PostMapping("/classify")
    public ResponseEntity<ClassifyResponse> classify(@Valid @RequestBody ClassifyRequest request) {
        return ResponseEntity.ok(civicAiService.classifyGrievance(request));
    }

    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(
            @Valid @RequestBody ChatRequest request,
            Authentication authentication
    ) {
        User currentUser = authService.getAuthenticatedUser(authentication.getName());
        return ResponseEntity.ok(civicAiService.chat(request, currentUser));
    }
}
