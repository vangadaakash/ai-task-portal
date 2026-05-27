package com.futuretransformation.taskportal.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
public class AiDescriptionRequest {
    @Schema(description = "Task title to generate AI suggestions for", example = "Prepare client presentation")
    @NotBlank(message = "Title cannot be blank")
    private String title;
}
