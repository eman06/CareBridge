package com.carebridge.repository;

import com.carebridge.model.Project;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QuerySnapshot;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * Project Repository
 * 
 * Data access layer for Project entity.
 * Handles all Firestore operations related to projects.
 * 
 * @author Eman (Backend/DB Logic)
 */
@Repository
@Slf4j
public class ProjectRepository {

    private final Firestore firestore;
    private static final String COLLECTION_NAME = "projects";

    public ProjectRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    /**
     * Save a new project to Firestore
     */
    public Project save(Project project) throws ExecutionException, InterruptedException {
        try {
            String documentId = firestore.collection(COLLECTION_NAME)
                    .add(project)
                    .get()
                    .getId();
            project.setId(documentId);
            log.info("Project saved with ID: {}", documentId);
            return project;
        } catch (Exception e) {
            log.error("Error saving project: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to save project", e);
        }
    }

    /**
     * Find a project by ID
     */
    public Optional<Project> findById(String id) throws ExecutionException, InterruptedException {
        try {
            Project project = firestore.collection(COLLECTION_NAME)
                    .document(id)
                    .get()
                    .get()
                    .toObject(Project.class);
            return Optional.ofNullable(project);
        } catch (Exception e) {
            log.error("Error fetching project with ID {}: {}", id, e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Get all active projects
     */
    public List<Project> findAllActive() throws ExecutionException, InterruptedException {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION_NAME)
                    .whereEqualTo("status", "ACTIVE")
                    .get()
                    .get();
            List<Project> projects = new ArrayList<>();
            snapshot.getDocuments().forEach(doc -> {
                Project project = doc.toObject(Project.class);
                projects.add(project);
            });
            return projects;
        } catch (Exception e) {
            log.error("Error fetching active projects: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to fetch active projects", e);
        }
    }

    /**
     * Get all projects
     */
    public List<Project> findAll() throws ExecutionException, InterruptedException {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION_NAME)
                    .get()
                    .get();
            List<Project> projects = new ArrayList<>();
            snapshot.getDocuments().forEach(doc -> {
                Project project = doc.toObject(Project.class);
                projects.add(project);
            });
            log.info("Retrieved {} projects from Firestore", projects.size());
            return projects;
        } catch (Exception e) {
            log.error("Error fetching all projects: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to fetch projects", e);
        }
    }

    /**
     * Delete project by ID
     */
    public void deleteById(String id) throws ExecutionException, InterruptedException {
        try {
            firestore.collection(COLLECTION_NAME)
                    .document(id)
                    .delete()
                    .get();
            log.info("Project {} deleted from Firestore", id);
        } catch (Exception e) {
            log.error("Error deleting project {}: {}", id, e.getMessage(), e);
            throw new RuntimeException("Failed to delete project", e);
        }
    }
}
