package com.carebridge.controller;

import com.carebridge.model.User;
import com.carebridge.service.AuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutionException;

/**
 * Authentication Controller
 *
 * Handles user authentication and authorization.
 * Provides login, logout, and user management endpoints.
 *
 * @author AI Assistant
 */
@RestController
@RequestMapping("/api/auth")
@Slf4j
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000" })
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * POST /api/auth/login
     * Authenticate user with email and password
     *
     * @param loginRequest containing email and password
     * @return authentication result with user info and token
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> loginRequest) {
        try {
            String email = loginRequest.get("email");
            String password = loginRequest.get("password");

            if (email == null || password == null) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Email and password are required");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            User user = authService.authenticate(email, password);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("data", Map.of(
                    "user", user,
                    "token", "mock-jwt-token-" + user.getId() + "-" + System.currentTimeMillis()));

            log.info("User {} logged in successfully", email);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Login failed for email: {}", loginRequest.get("email"), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Invalid credentials");
            return ResponseEntity.status(401).body(errorResponse);
        }
    }

    /**
     * POST /api/auth/logout
     * Logout user (invalidate token)
     *
     * @return logout confirmation
     */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Logout successful");
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/auth/me
     * Get current user information
     *
     * @return current user data
     */
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser() {
        // In a real implementation, this would validate the JWT token
        // For now, return a mock response
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", Map.of(
                "id", "user-1",
                "email", "admin@carebridge.org",
                "name", "Admin User",
                "role", "admin"));
        return ResponseEntity.ok(response);
    }
}