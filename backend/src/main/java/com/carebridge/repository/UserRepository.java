package com.carebridge.repository;

import com.carebridge.model.User;
import com.google.api.core.ApiFuture;
import com.google.cloud.firestore.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * User Repository
 *
 * Handles database operations for User entities in Firestore.
 *
 * @author AI Assistant
 */
@Repository
@Slf4j
public class UserRepository {

    private final Firestore firestore;
    private static final String COLLECTION_NAME = "users";

    public UserRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    /**
     * Save a user to Firestore
     *
     * @param user the user to save
     * @return the saved user with generated ID
     */
    public User save(User user) throws ExecutionException, InterruptedException {
        try {
            DocumentReference docRef;
            if (user.getId() == null) {
                // Create new document
                docRef = firestore.collection(COLLECTION_NAME).document();
                user.setId(docRef.getId());
            } else {
                // Update existing document
                docRef = firestore.collection(COLLECTION_NAME).document(user.getId());
            }

            ApiFuture<WriteResult> future = docRef.set(user);
            future.get(); // Wait for completion

            log.info("User {} saved to Firestore", user.getEmail());
            return user;
        } catch (Exception e) {
            log.error("Error saving user: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to save user", e);
        }
    }

    /**
     * Find user by ID
     *
     * @param id the user ID
     * @return optional user
     */
    public Optional<User> findById(String id) throws ExecutionException, InterruptedException {
        try {
            DocumentReference docRef = firestore.collection(COLLECTION_NAME).document(id);
            ApiFuture<DocumentSnapshot> future = docRef.get();
            DocumentSnapshot document = future.get();

            if (document.exists()) {
                User user = document.toObject(User.class);
                return Optional.ofNullable(user);
            }

            return Optional.empty();
        } catch (Exception e) {
            log.error("Error finding user by ID {}: {}", id, e.getMessage(), e);
            throw new RuntimeException("Failed to find user", e);
        }
    }

    /**
     * Find user by email
     *
     * @param email the user email
     * @return optional user
     */
    public Optional<User> findByEmail(String email) throws ExecutionException, InterruptedException {
        try {
            Query query = firestore.collection(COLLECTION_NAME)
                    .whereEqualTo("email", email)
                    .limit(1);

            ApiFuture<QuerySnapshot> future = query.get();
            QuerySnapshot querySnapshot = future.get();

            if (!querySnapshot.isEmpty()) {
                DocumentSnapshot document = querySnapshot.getDocuments().get(0);
                User user = document.toObject(User.class);
                return Optional.ofNullable(user);
            }

            return Optional.empty();
        } catch (Exception e) {
            log.error("Error finding user by email {}: {}", email, e.getMessage(), e);
            throw new RuntimeException("Failed to find user by email", e);
        }
    }

    /**
     * Get all users
     *
     * @return list of all users
     */
    public List<User> findAll() throws ExecutionException, InterruptedException {
        try {
            ApiFuture<QuerySnapshot> future = firestore.collection(COLLECTION_NAME).get();
            QuerySnapshot querySnapshot = future.get();

            List<User> users = new ArrayList<>();
            for (DocumentSnapshot document : querySnapshot.getDocuments()) {
                User user = document.toObject(User.class);
                if (user != null) {
                    users.add(user);
                }
            }

            log.info("Retrieved {} users from Firestore", users.size());
            return users;
        } catch (Exception e) {
            log.error("Error fetching all users: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to fetch users", e);
        }
    }

    /**
     * Delete user by ID
     *
     * @param id the user ID to delete
     */
    public void deleteById(String id) throws ExecutionException, InterruptedException {
        try {
            ApiFuture<WriteResult> future = firestore.collection(COLLECTION_NAME)
                    .document(id)
                    .delete();
            future.get();

            log.info("User {} deleted from Firestore", id);
        } catch (Exception e) {
            log.error("Error deleting user {}: {}", id, e.getMessage(), e);
            throw new RuntimeException("Failed to delete user", e);
        }
    }
}