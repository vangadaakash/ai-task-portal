package com.futuretransformation.taskportal.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Schema(description = "Response object containing task information")
public class TaskResponse {
    @Schema(description = "Unique task identifier", example = "1")
    private Long id;

    @Schema(description = "Task title", example = "Fix login bug")
    private String title;

    @Schema(description = "Detailed task description", example = "Users cannot login with special characters in password")
    private String description;

    @Schema(description = "Task priority level", example = "HIGH")
    private String priority;

    @Schema(description = "Task status", example = "TODO")
    private String status;

    @Schema(description = "Task due date", example = "2026-06-15")
    private LocalDate dueDate;

    @Schema(description = "Estimated effort to complete task", example = "4 hours")
    private String estimatedEffort;

    @Schema(description = "Task creation timestamp", example = "2026-05-26T10:30:00")
    private LocalDateTime createdAt;

    @Schema(description = "User ID who owns this task", example = "1")
    private Long userId;
}
