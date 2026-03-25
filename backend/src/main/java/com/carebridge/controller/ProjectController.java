package com.carebridge.controller;

import com.carebridge.model.Project;
import com.carebridge.service.ProjectService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

/**
 * Project Controller
 *
 * REST API endpoints for project management operations.
 * Handles CRUD operations for NGO projects.
 *
 * @author AI Assistant
 */
@RestController
@RequestMapping("/api/projects")
@Slf4j
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000" })
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    /**
     * GET /api/projects
     * Get all projects
     *
     * @return list of all projects
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllProjects() {
        try {
            List<Project> projects = projectService.getAllProjects();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", projects);
            response.put("count", projects.size());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error fetching projects: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to fetch projects");
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    /**
     * GET /api/projects/{id}
     * Get project by ID
     *
     * @param id project ID
     * @return project data
     */
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getProjectById(@PathVariable String id) {
        try {
            Optional<Project> project = projectService.getProjectById(id);

            if (project.isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Project not found");
                return ResponseEntity.status(404).body(errorResponse);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", project.get());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error fetching project {}: {}", id, e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to fetch project");
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    /**
     * POST /api/projects
     * Create a new project
     *
     * @param project project data
     * @return created project
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createProject(@RequestBody Project project) {
        try {
            Project createdProject = projectService.createProject(project);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Project created successfully");
            response.put("data", createdProject);

            log.info("Project {} created successfully", createdProject.getTitle());
            return ResponseEntity.status(201).body(response);
        } catch (Exception e) {
            log.error("Error creating project: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to create project");
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    /**
     * PUT /api/projects/{id}
     * Update an existing project
     *
     * @param id      project ID
     * @param project updated project data
     * @return updated project
     */
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateProject(@PathVariable String id, @RequestBody Project project) {
        try {
            Project updatedProject = projectService.updateProject(id, project);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Project updated successfully");
            response.put("data", updatedProject);

            log.info("Project {} updated successfully", id);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.warn("Project {} not found for update", id);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(404).body(errorResponse);
        } catch (Exception e) {
            log.error("Error updating project {}: {}", id, e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to update project");
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    /**
     * DELETE /api/projects/{id}
     * Delete a project
     *
     * @param id project ID
     * @return deletion confirmation
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteProject(@PathVariable String id) {
        try {
            projectService.deleteProject(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Project deleted successfully");

            log.info("Project {} deleted successfully", id);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.warn("Project {} not found for deletion", id);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(404).body(errorResponse);
        } catch (Exception e) {
            log.error("Error deleting project {}: {}", id, e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to delete project");
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
}