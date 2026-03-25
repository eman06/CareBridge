package com.carebridge.model;

import com.google.cloud.firestore.annotation.DocumentId;
import com.google.cloud.Timestamp;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Donation Model/POJO
 * 
 * Represents a donation made to a project.
 * This entity is stored in Firestore under the "donations" collection.
 * 
 * @author Eman (Backend/DB Logic)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Donation {

    @DocumentId
    private String id;

    private String projectId;

    private String donorName;

    private String donorEmail;

    private Double amount;

    private String currency;

    private String paymentMethod; // e.g., "CREDIT_CARD", "BANK_TRANSFER", "CASH"

    private String status; // e.g., "PENDING", "COMPLETED", "FAILED"

    private String description;

    private Timestamp donatedAt;

    private Timestamp createdAt;

    private Timestamp updatedAt;

    // Explicit getters and setters to ensure Lombok compatibility
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getProjectId() {
        return projectId;
    }

    public void setProjectId(String projectId) {
        this.projectId = projectId;
    }

    public String getDonorName() {
        return donorName;
    }

    public void setDonorName(String donorName) {
        this.donorName = donorName;
    }

    public String getDonorEmail() {
        return donorEmail;
    }

    public void setDonorEmail(String donorEmail) {
        this.donorEmail = donorEmail;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Timestamp getDonatedAt() {
        return donatedAt;
    }

    public void setDonatedAt(Timestamp donatedAt) {
        this.donatedAt = donatedAt;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
    }

    public Timestamp getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Timestamp updatedAt) {
        this.updatedAt = updatedAt;
    }

}
