package com.carebridge.controller;

import com.carebridge.model.FinancialReport;
import com.carebridge.service.FinancialReportService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutionException;

/**
 * Financial Report Controller
 * 
 * REST API endpoints for financial reporting.
 * Provides aggregated donation statistics to the frontend.
 * 
 * @author Eman (Backend/DB Logic)
 */
@RestController
@RequestMapping("/api/reports")
@Slf4j
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000" })
public class FinancialReportController {

    private final FinancialReportService financialReportService;

    public FinancialReportController(FinancialReportService financialReportService) {
        this.financialReportService = financialReportService;
    }

    /**
     * GET /api/reports/financial
     * Generate and return financial report with total donations
     * 
     * @return FinancialReport containing aggregated donation data
     */
    @GetMapping("/financial")
    public ResponseEntity<Map<String, Object>> getFinancialReport() {
        try {
            log.info("Generating financial report");
            FinancialReport report = financialReportService.generateFinancialReport();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Financial report generated successfully");
            response.put("data", report);

            return ResponseEntity.ok(response);
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error generating financial report: {}", e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to generate financial report");
            errorResponse.put("error", e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * GET /api/reports/project/{projectId}
     * Get total donations for a specific project
     */
    @GetMapping("/project/{projectId}")
    public ResponseEntity<Map<String, Object>> getProjectDonationTotal(@PathVariable String projectId) {
        try {
            Double total = financialReportService.getTotalDonationsByProject(projectId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("projectId", projectId);
            response.put("totalDonations", total);

            return ResponseEntity.ok(response);
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error calculating project donations: {}", e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to calculate project donations");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

}
