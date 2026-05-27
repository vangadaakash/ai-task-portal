package com.futuretransformation.taskportal.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
@Schema(description = "Request object for creating or updating a task")
public class TaskRequest {
    @Schema(description = "Task title", example = "Fix login bug", maxLength = 255)
    @NotBlank(message = "Title cannot be blank")
    @Size(max = 255, message = "Title must be under 255 characters")
    private String title;

    @Schema(description = "Detailed task description", example = "Users cannot login with special characters in password")
    private String description;

    @Schema(description = "Task priority level", example = "HIGH", allowableValues = {"LOW", "MEDIUM", "HIGH"})
    @NotBlank(message = "Priority cannot be blank")
    private String priority; // LOW, MEDIUM, HIGH

    @Schema(description = "Task status", example = "TODO", allowableValues = {"TODO", "IN_PROGRESS", "DONE"})
    @NotBlank(message = "Status cannot be blank")
    private String status; // TODO, IN_PROGRESS, DONE

    @Schema(description = "Task due date", example = "2026-06-15")
    private LocalDate dueDate;

    @Schema(description = "Estimated effort to complete task", example = "4 hours")
    private String estimatedEffort;
}
