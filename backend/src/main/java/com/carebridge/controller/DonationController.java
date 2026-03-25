package com.carebridge.controller;

import com.carebridge.model.Donation;
import com.carebridge.model.FinancialReport;
import com.carebridge.service.DonationService;
import com.carebridge.service.FinancialReportService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * Donation Controller
 * 
 * REST API endpoints for donation operations.
 * Handles POST, GET requests from the frontend.
 * CORS enabled for localhost:3000
 * 
 * @author Maaz (CRUD/Export Logic)
 */
@RestController
@RequestMapping("/api/donations")
@Slf4j
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000" })
public class DonationController {

    private final DonationService donationService;
    private final FinancialReportService financialReportService;

    public DonationController(DonationService donationService, FinancialReportService financialReportService) {
        this.donationService = donationService;
        this.financialReportService = financialReportService;
    }

    /**
     * POST /api/donations
     * Create a new donation
     * 
     * @param donation the donation data from frontend
     * @return the created donation with ID
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createDonation(@RequestBody Donation donation) {
        try {
            log.info("Received donation request for project: {}", donation.getProjectId());
            Donation saved = donationService.createDonation(donation);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Donation created successfully");
            response.put("data", saved);

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error creating donation: {}", e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to create donation");
            errorResponse.put("error", e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * GET /api/donations/{id}
     * Get a specific donation by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getDonationById(@PathVariable String id) {
        try {
            Optional<Donation> donation = donationService.getDonationById(id);

            Map<String, Object> response = new HashMap<>();
            if (donation.isPresent()) {
                response.put("success", true);
                response.put("data", donation.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Donation not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error retrieving donation: {}", e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve donation");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * GET /api/donations
     * Get all donations
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllDonations() {
        try {
            List<Donation> donations = donationService.getAllDonations();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("count", donations.size());
            response.put("data", donations);

            return ResponseEntity.ok(response);
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error retrieving all donations: {}", e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve donations");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * GET /api/donations/project/{projectId}
     * Get all donations for a specific project
     */
    @GetMapping("/project/{projectId}")
    public ResponseEntity<Map<String, Object>> getDonationsByProject(@PathVariable String projectId) {
        try {
            List<Donation> donations = donationService.getDonationsByProjectId(projectId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("count", donations.size());
            response.put("data", donations);

            return ResponseEntity.ok(response);
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error retrieving project donations: {}", e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve project donations");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

}
