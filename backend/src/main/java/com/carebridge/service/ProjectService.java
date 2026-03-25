package com.carebridge.service;

import com.carebridge.model.Project;
import com.carebridge.repository.ProjectRepository;
import com.google.cloud.Timestamp;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * Project Service
 *
 * Business logic for project operations.
 * Acts as an intermediary between controller and repository.
 *
 * @author AI Assistant
 */
@Service
@Slf4j
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    /**
     * Get all projects
     *
     * @return list of all projects
     */
    public List<Project> getAllProjects() throws ExecutionException, InterruptedException {
        return projectRepository.findAll();
    }

    /**
     * Get project by ID
     *
     * @param id project ID
     * @return optional project
     */
    public Optional<Project> getProjectById(String id) throws ExecutionException, InterruptedException {
        return projectRepository.findById(id);
    }

    /**
     * Create a new project
     *
     * @param project project to create
     * @return created project
     */
    public Project createProject(Project project) throws ExecutionException, InterruptedException {
        // Set timestamps
        project.setCreatedAt(Timestamp.now());
        project.setUpdatedAt(Timestamp.now());

        // Set default status if not provided
        if (project.getStatus() == null) {
            project.setStatus("ACTIVE");
        }

        // Set default category if not provided
        if (project.getCategory() == null) {
            project.setCategory("GENERAL");
        }

        Project savedProject = projectRepository.save(project);
        log.info("Project created: {}", savedProject.getTitle());
        return savedProject;
    }

    /**
     * Update an existing project
     *
     * @param id             project ID
     * @param updatedProject updated project data
     * @return updated project
     */
    public Project updateProject(String id, Project updatedProject) throws ExecutionException, InterruptedException {
        Optional<Project> existingProject = projectRepository.findById(id);

        if (existingProject.isEmpty()) {
            throw new RuntimeException("Project not found with id: " + id);
        }

        Project project = existingProject.get();

        // Update fields
        if (updatedProject.getTitle() != null) {
            project.setTitle(updatedProject.getTitle());
        }
        if (updatedProject.getDescription() != null) {
            project.setDescription(updatedProject.getDescription());
        }
        if (updatedProject.getTargetAmount() != null) {
            project.setTargetAmount(updatedProject.getTargetAmount());
        }
        if (updatedProject.getRaisedAmount() != null) {
            project.setRaisedAmount(updatedProject.getRaisedAmount());
        }
        if (updatedProject.getStatus() != null) {
            project.setStatus(updatedProject.getStatus());
        }
        if (updatedProject.getCategory() != null) {
            project.setCategory(updatedProject.getCategory());
        }
        if (updatedProject.getImageUrl() != null) {
            project.setImageUrl(updatedProject.getImageUrl());
        }
        if (updatedProject.getStartDate() != null) {
            project.setStartDate(updatedProject.getStartDate());
        }
        if (updatedProject.getEndDate() != null) {
            project.setEndDate(updatedProject.getEndDate());
        }

        // Update timestamp
        project.setUpdatedAt(Timestamp.now());

        Project savedProject = projectRepository.save(project);
        log.info("Project updated: {}", savedProject.getTitle());
        return savedProject;
    }

    /**
     * Delete a project
     *
     * @param id project ID to delete
     */
    public void deleteProject(String id) throws ExecutionException, InterruptedException {
        Optional<Project> project = projectRepository.findById(id);

        if (project.isEmpty()) {
            throw new RuntimeException("Project not found with id: " + id);
        }

        projectRepository.deleteById(id);
        log.info("Project deleted: {}", id);
    }
}