package com.carebridge.service;

import com.carebridge.model.Donation;
import com.carebridge.model.FinancialReport;
import com.carebridge.repository.DonationRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.ExecutionException;

/**
 * Financial Report Service
 * 
 * Business logic for generating financial reports.
 * Aggregates data from Firestore and calculates key financial metrics.
 * 
 * Formula: Total Donations = ∑(All Donations where status = COMPLETED)
 * 
 * @author Eman (Backend/DB Logic)
 */
@Service
@Slf4j
public class FinancialReportService {

    private final DonationRepository donationRepository;

    public FinancialReportService(DonationRepository donationRepository) {
        this.donationRepository = donationRepository;
    }

    /**
     * Generate a financial report with aggregated donation statistics
     * 
     * @return FinancialReport containing total donations, count, average, etc.
     */
    public FinancialReport generateFinancialReport() throws ExecutionException, InterruptedException {
        try {
            List<Donation> allDonations = donationRepository.findAll();

            // Filter only completed donations
            List<Donation> completedDonations = allDonations.stream()
                    .filter(donation -> "COMPLETED".equals(donation.getStatus()))
                    .toList();

            if (completedDonations.isEmpty()) {
                log.info("No completed donations found for report");
                return FinancialReport.builder()
                        .totalDonations(0.0)
                        .totalDonationCount(0)
                        .averageDonation(0.0)
                        .highestDonation(0.0)
                        .lowestDonation(0.0)
                        .reportGeneratedAt(LocalDateTime.now())
                        .build();
            }

            // Calculate total donations: Total = ∑(Donations)
            double totalDonations = completedDonations.stream()
                    .mapToDouble(Donation::getAmount)
                    .sum();

            int totalCount = completedDonations.size();
            double average = totalDonations / totalCount;

            double highest = completedDonations.stream()
                    .mapToDouble(Donation::getAmount)
                    .max()
                    .orElse(0.0);

            double lowest = completedDonations.stream()
                    .mapToDouble(Donation::getAmount)
                    .min()
                    .orElse(0.0);

            FinancialReport report = FinancialReport.builder()
                    .totalDonations(totalDonations)
                    .totalDonationCount(totalCount)
                    .averageDonation(average)
                    .highestDonation(highest)
                    .lowestDonation(lowest)
                    .reportGeneratedAt(LocalDateTime.now())
                    .build();

            log.info("Financial report generated - Total: ${}, Count: {}", totalDonations, totalCount);
            return report;

        } catch (Exception e) {
            log.error("Error generating financial report: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate financial report", e);
        }
    }

    /**
     * Get total donations for a specific project
     * 
     * @param projectId the project identifier
     * @return total donations for the project
     */
    public Double getTotalDonationsByProject(String projectId) throws ExecutionException, InterruptedException {
        try {
            List<Donation> projectDonations = donationRepository.findByProjectId(projectId);
            return projectDonations.stream()
                    .filter(donation -> "COMPLETED".equals(donation.getStatus()))
                    .mapToDouble(Donation::getAmount)
                    .sum();
        } catch (Exception e) {
            log.error("Error calculating donations for project {}: {}", projectId, e.getMessage());
            throw new RuntimeException("Failed to calculate project donations", e);
        }
    }

}
