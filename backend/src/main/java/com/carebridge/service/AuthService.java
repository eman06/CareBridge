package com.carebridge.service;

import com.carebridge.model.User;
import com.carebridge.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * Authentication Service
 *
 * Handles user authentication and user management operations.
 *
 * @author AI Assistant
 */
@Service
@Slf4j
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Authenticate user with email and password
     *
     * @param email    user email
     * @param password user password
     * @return authenticated user
     * @throws Exception if authentication fails
     */
    public User authenticate(String email, String password) throws Exception {
        try {
            Optional<User> userOpt = userRepository.findByEmail(email);

            if (userOpt.isEmpty()) {
                throw new Exception("User not found");
            }

            User user = userOpt.get();

            // Check if user is active
            if (!Boolean.TRUE.equals(user.getActive())) {
                throw new Exception("Account is disabled");
            }

            // Simple password check (in production, use proper password hashing)
            if (!password.equals(user.getPassword())) {
                throw new Exception("Invalid password");
            }

            log.info("User {} authenticated successfully", email);
            return user;

        } catch (ExecutionException | InterruptedException e) {
            log.error("Error during authentication for email: {}", email, e);
            throw new Exception("Authentication service unavailable");
        }
    }

    /**
     * Create a new user
     *
     * @param user user to create
     * @return created user
     */
    public User createUser(User user) throws ExecutionException, InterruptedException {
        // Check if user already exists
        Optional<User> existingUser = userRepository.findByEmail(user.getEmail());
        if (existingUser.isPresent()) {
            throw new RuntimeException("User with email already exists");
        }

        // Set default values
        if (user.getActive() == null) {
            user.setActive(true);
        }
        if (user.getRole() == null) {
            user.setRole("user");
        }

        User savedUser = userRepository.save(user);
        log.info("User {} created successfully", user.getEmail());
        return savedUser;
    }
}