package com.carebridge.model;

import com.google.cloud.firestore.annotation.DocumentId;
import com.google.cloud.Timestamp;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Project Model/POJO
 * 
 * Represents a project managed by the NGO.
 * This entity is stored in Firestore under the "projects" collection.
 * 
 * @author Eman (Backend/DB Logic)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Project {

    @DocumentId
    private String id;

    private String title;

    private String description;

    private Double targetAmount;

    private Double raisedAmount;

    private String status; // e.g., "ACTIVE", "COMPLETED", "ON_HOLD"

    private String category; // e.g., "HEALTH", "EDUCATION", "EMERGENCY"

    private String imageUrl;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    private Timestamp createdAt;

    private Timestamp updatedAt;

}
