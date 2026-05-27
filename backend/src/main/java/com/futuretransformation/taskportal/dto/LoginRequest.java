package com.futuretransformation.taskportal.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
public class LoginRequest {
    @Schema(description = "Username or email for login", example = "johndoe")
    @NotBlank(message = "Username cannot be blank")
    private String username;

    @Schema(description = "User password", example = "password123")
    @NotBlank(message = "Password cannot be blank")
    private String password;
}
