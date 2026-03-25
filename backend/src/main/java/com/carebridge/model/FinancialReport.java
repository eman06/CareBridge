package com.carebridge.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Financial Report DTO
 * 
 * Data transfer object for financial reporting.
 * Used to return aggregated financial data to the frontend.
 * 
 * @author Maaz (CRUD/Export Logic)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinancialReport {

    private Double totalDonations;

    private Integer totalDonationCount;

    private Double averageDonation;

    private Double highestDonation;

    private Double lowestDonation;

    private LocalDateTime reportGeneratedAt;

}
