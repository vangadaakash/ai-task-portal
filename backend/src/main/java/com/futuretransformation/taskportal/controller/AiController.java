package com.futuretransformation.taskportal.controller;

import com.futuretransformation.taskportal.dto.AiDescriptionRequest;
import com.futuretransformation.taskportal.dto.AiDescriptionResponse;
import com.futuretransformation.taskportal.service.AiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI Generation", description = "AI-powered task automation endpoints using Gemini API")
public class AiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/generate")
    @Operation(summary = "Generate task details", description = "Use Gemini AI to automatically generate task description, priority, and estimated effort based on task title")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "AI generation successful",
            content = @Content(mediaType = "application/json", schema = @Schema(implementation = AiDescriptionResponse.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "503", description = "AI service unavailable - using fallback heuristic engine")
    })
    public ResponseEntity<AiDescriptionResponse> generateTaskDetails(@Valid @RequestBody AiDescriptionRequest request) {
        AiDescriptionResponse response = aiService.generateTaskDetails(request.getTitle());
        return ResponseEntity.ok(response);
    }
}
