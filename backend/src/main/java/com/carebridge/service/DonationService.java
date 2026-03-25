package com.carebridge.service;

import com.carebridge.model.Donation;
import com.carebridge.repository.DonationRepository;
import com.google.cloud.Timestamp;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * Donation Service
 * 
 * Business logic for donation operations.
 * Acts as an intermediary between controller and repository.
 * 
 * @author Maaz (CRUD/Export Logic)
 */
@Service
@Slf4j
public class DonationService {

    private final DonationRepository donationRepository;

    public DonationService(DonationRepository donationRepository) {
        this.donationRepository = donationRepository;
    }

    /**
     * Create a new donation
     */
    public Donation createDonation(Donation donation) throws ExecutionException, InterruptedException {
        try {
            donation.setCreatedAt(Timestamp.now());
            donation.setUpdatedAt(Timestamp.now());
            donation.setStatus("PENDING"); // Default status
            if (donation.getDonatedAt() == null) {
                donation.setDonatedAt(Timestamp.now());
            }
            Donation saved = donationRepository.save(donation);
            log.info("Donation created successfully");
            return saved;
        } catch (Exception e) {
            log.error("Error creating donation: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to create donation", e);
        }
    }

    /**
     * Get donation by ID
     */
    public Optional<Donation> getDonationById(String id) throws ExecutionException, InterruptedException {
        try {
            return donationRepository.findById(id);
        } catch (Exception e) {
            log.error("Error retrieving donation: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to retrieve donation", e);
        }
    }

    /**
     * Get all donations
     */
    public List<Donation> getAllDonations() throws ExecutionException, InterruptedException {
        try {
            return donationRepository.findAll();
        } catch (Exception e) {
            log.error("Error retrieving donations: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to retrieve donations", e);
        }
    }

    /**
     * Get donations by project ID
     */
    public List<Donation> getDonationsByProjectId(String projectId) throws ExecutionException, InterruptedException {
        try {
            return donationRepository.findByProjectId(projectId);
        } catch (Exception e) {
            log.error("Error retrieving donations for project: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to retrieve donations for project", e);
        }
    }

    /**
     * Update donation status
     */
    public void updateDonationStatus(String id, String status) throws ExecutionException, InterruptedException {
        try {
            Optional<Donation> existingDonation = donationRepository.findById(id);
            if (existingDonation.isPresent()) {
                Donation donation = existingDonation.get();
                donation.setStatus(status);
                donation.setUpdatedAt(Timestamp.now());
                donationRepository.update(id, donation);
                log.info("Donation status updated to: {}", status);
            } else {
                throw new RuntimeException("Donation not found with id: " + id);
            }
        } catch (Exception e) {
            log.error("Error updating donation status: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to update donation status", e);
        }
    }

}
