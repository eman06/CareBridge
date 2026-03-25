package com.carebridge.repository;

import com.carebridge.model.Donation;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;
import com.google.cloud.firestore.QuerySnapshot;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * Donation Repository
 * 
 * Data access layer for Donation entity.
 * Handles all Firestore operations related to donations.
 * 
 * @author Eman (Backend/DB Logic)
 */
@Repository
@Slf4j
public class DonationRepository {

    private final Firestore firestore;
    private static final String COLLECTION_NAME = "donations";

    public DonationRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    /**
     * Save a new donation to Firestore
     */
    public Donation save(Donation donation) throws ExecutionException, InterruptedException {
        try {
            String documentId = firestore.collection(COLLECTION_NAME)
                    .add(donation)
                    .get()
                    .getId();
            donation.setId(documentId);
            log.info("Donation saved with ID: {}", documentId);
            return donation;
        } catch (Exception e) {
            log.error("Error saving donation: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to save donation", e);
        }
    }

    /**
     * Find a donation by ID
     */
    public Optional<Donation> findById(String id) throws ExecutionException, InterruptedException {
        try {
            Donation donation = firestore.collection(COLLECTION_NAME)
                    .document(id)
                    .get()
                    .get()
                    .toObject(Donation.class);
            return Optional.ofNullable(donation);
        } catch (Exception e) {
            log.error("Error fetching donation with ID {}: {}", id, e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Get all donations
     */
    public List<Donation> findAll() throws ExecutionException, InterruptedException {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION_NAME)
                    .get()
                    .get();
            List<Donation> donations = new ArrayList<>();
            snapshot.getDocuments().forEach(doc -> {
                Donation donation = doc.toObject(Donation.class);
                donations.add(donation);
            });
            log.info("Retrieved {} donations from Firestore", donations.size());
            return donations;
        } catch (Exception e) {
            log.error("Error fetching all donations: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to fetch donations", e);
        }
    }

    /**
     * Find donations by project ID
     */
    public List<Donation> findByProjectId(String projectId) throws ExecutionException, InterruptedException {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION_NAME)
                    .whereEqualTo("projectId", projectId)
                    .get()
                    .get();
            List<Donation> donations = new ArrayList<>();
            snapshot.getDocuments().forEach(doc -> {
                Donation donation = doc.toObject(Donation.class);
                donations.add(donation);
            });
            return donations;
        } catch (Exception e) {
            log.error("Error fetching donations for project {}: {}", projectId, e.getMessage());
            throw new RuntimeException("Failed to fetch donations for project", e);
        }
    }

    /**
     * Update a donation
     */
    public void update(String id, Donation donation) throws ExecutionException, InterruptedException {
        try {
            firestore.collection(COLLECTION_NAME)
                    .document(id)
                    .set(donation)
                    .get();
            log.info("Donation with ID {} updated", id);
        } catch (Exception e) {
            log.error("Error updating donation: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to update donation", e);
        }
    }

    /**
     * Delete a donation
     */
    public void delete(String id) throws ExecutionException, InterruptedException {
        try {
            firestore.collection(COLLECTION_NAME)
                    .document(id)
                    .delete()
                    .get();
            log.info("Donation with ID {} deleted", id);
        } catch (Exception e) {
            log.error("Error deleting donation: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to delete donation", e);
        }
    }

}
