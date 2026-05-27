package com.futuretransformation.taskportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AiDescriptionResponse {
    @Schema(description = "AI-generated task description", example = "Prepare a comprehensive client presentation with Q&A slides")
    private String description;

    @Schema(description = "AI-suggested task priority", example = "HIGH")
    private String priority;

    @Schema(description = "AI-estimated effort to complete", example = "4 hours")
    private String estimatedEffort;
}
