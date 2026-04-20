"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import {
  getAllProjects,
} from "@/app/lib/actions/projects";
import {
  getTasksByProjectId,
  createTask,
  updateTask,
  deleteTask,
  assignVolunteerToTask,
  removeVolunteerFromTask,
} from "@/app/lib/actions/tasks";
import type { Project, Task } from "@/app/lib/types/volunteer";
import { Trash2, Edit2, Plus, Users, X } from "lucide-react";

/**
 * Admin Task Assignment Page
 * 
 * Manage tasks and assign volunteers
 * - Create tasks under projects
 * - Edit task details
 * - Assign/remove volunteers from tasks
 */
export default function AdminTaskAssignment() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const [taskFormData, setTaskFormData] = useState({
    title: "",
    description: "",
    category: "General",
    maxVolunteers: 10,
    requiredSkills: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
  });

  // Check admin access
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    if (role !== "admin") {
      router.push("/auth/login");
    }
    loadProjects();
  }, []);

  // Load tasks when project changes
  useEffect(() => {
    if (selectedProject) {
      loadTasks();
    } else {
      setTasks([]);
    }
  }, [selectedProject]);

  const loadProjects = async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load projects");
      console.error(err);
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    if (!selectedProject) return;
    try {
      const data = await getTasksByProjectId(selectedProject);
      setTasks(data);
    } catch (err) {
      setError("Failed to load tasks");
      console.error(err);
    }
  };

  const handleResetForm = () => {
    setTaskFormData({
      title: "",
      description: "",
      category: "General",
      maxVolunteers: 10,
      requiredSkills: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: "",
    });
    setEditingTaskId(null);
    setShowTaskForm(false);
  };

  const handleSubmitTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!taskFormData.title.trim()) {
      setError("Task title is required");
      return;
    }

    if (!selectedProject) {
      setError("Please select a project first");
      return;
    }

    try {
      if (editingTaskId) {
        await updateTask(editingTaskId, {
          title: taskFormData.title,
          description: taskFormData.description,
          category: taskFormData.category,
          maxVolunteers: Number(taskFormData.maxVolunteers),
          requiredSkills: taskFormData.requiredSkills.split(",").map((s) => s.trim()),
          startDate: new Date(taskFormData.startDate),
          endDate: taskFormData.endDate ? new Date(taskFormData.endDate) : undefined,
        });
      } else {
        await createTask({
          projectId: selectedProject,
          title: taskFormData.title,
          description: taskFormData.description,
          category: taskFormData.category,
          maxVolunteers: Number(taskFormData.maxVolunteers),
          requiredSkills: taskFormData.requiredSkills.split(",").map((s) => s.trim()),
          startDate: new Date(taskFormData.startDate),
          endDate: taskFormData.endDate ? new Date(taskFormData.endDate) : undefined,
        });
      }
      await loadTasks();
      handleResetForm();
      setError("");
    } catch (err) {
      setError("Failed to save task");
      console.error(err);
    }
  };

  const handleEditTask = (task: Task) => {
    setTaskFormData({
      title: task.title,
      description: task.description,
      category: task.category || "General",
      maxVolunteers: task.maxVolunteers || 10,
      requiredSkills: task.requiredSkills?.join(", ") || "",
      startDate: task.startDate.toISOString().split("T")[0],
      endDate: task.endDate?.toISOString().split("T")[0] || "",
    });
    setEditingTaskId(task.id);
    setShowTaskForm(true);
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await deleteTask(id);
      await loadTasks();
    } catch (err) {
      setError("Failed to delete task");
      console.error(err);
    }
  };

  const handleOpenAssignmentModal = (taskId: string) => {
    setSelectedTaskId(taskId);
    setShowAssignmentModal(true);
  };

  const handleRemoveVolunteer = async (taskId: string, volunteerId: string) => {
    try {
      await removeVolunteerFromTask(taskId, volunteerId);
      await loadTasks();
    } catch (err) {
      setError("Failed to remove volunteer");
      console.error(err);
    }
  };

  const selectedProjectData = projects.find((p) => p.id === selectedProject);
  const selectedTaskData = tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900">👥 Task Assignment</h1>
            <p className="text-gray-600 mt-2">Create tasks and assign volunteers to projects</p>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              ⚠️ {error}
            </div>
          )}

          {/* Project Selection */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading projects...</p>
            </div>
          ) : (
            <>
              <div className="mb-8 bg-white rounded-lg shadow p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Project
                </label>
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose a project --</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.status})
                    </option>
                  ))}
                </select>
              </div>

              {selectedProject && (
                <>
                  {/* Project Info */}
                  {selectedProjectData && (
                    <div className="mb-8 bg-indigo-50 rounded-lg shadow p-6">
                      <h2 className="text-2xl font-bold text-indigo-900">{selectedProjectData.title}</h2>
                      <p className="text-indigo-800 mt-2">{selectedProjectData.description}</p>
                    </div>
                  )}

                  {/* Task Form */}
                  {showTaskForm && (
                    <div className="mb-8 bg-white rounded-lg shadow-lg p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">
                        {editingTaskId ? "Edit Task" : "Create New Task"}
                      </h3>
                      <form onSubmit={handleSubmitTask} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Task Title *
                            </label>
                            <input
                              type="text"
                              value={taskFormData.title}
                              onChange={(e) =>
                                setTaskFormData({ ...taskFormData, title: e.target.value })
                              }
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              placeholder="e.g., Food Packaging"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Category
                            </label>
                            <select
                              value={taskFormData.category}
                              onChange={(e) =>
                                setTaskFormData({ ...taskFormData, category: e.target.value })
                              }
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="General">General</option>
                              <option value="Logistics">Logistics</option>
                              <option value="Community">Community</option>
                              <option value="Support">Support</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Max Volunteers
                            </label>
                            <input
                              type="number"
                              value={taskFormData.maxVolunteers}
                              onChange={(e) =>
                                setTaskFormData({
                                  ...taskFormData,
                                  maxVolunteers: Number(e.target.value),
                                })
                              }
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Start Date *
                            </label>
                            <input
                              type="date"
                              value={taskFormData.startDate}
                              onChange={(e) =>
                                setTaskFormData({ ...taskFormData, startDate: e.target.value })
                              }
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              End Date (Optional)
                            </label>
                            <input
                              type="date"
                              value={taskFormData.endDate}
                              onChange={(e) =>
                                setTaskFormData({ ...taskFormData, endDate: e.target.value })
                              }
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Required Skills (comma-separated)
                            </label>
                            <input
                              type="text"
                              value={taskFormData.requiredSkills}
                              onChange={(e) =>
                                setTaskFormData({
                                  ...taskFormData,
                                  requiredSkills: e.target.value,
                                })
                              }
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              placeholder="e.g., Physical fitness, Customer service"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description *
                          </label>
                          <textarea
                            value={taskFormData.description}
                            onChange={(e) =>
                              setTaskFormData({ ...taskFormData, description: e.target.value })
                            }
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Describe the task..."
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium"
                          >
                            {editingTaskId ? "Update Task" : "Create Task"}
                          </button>
                          <button
                            type="button"
                            onClick={handleResetForm}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg font-medium"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Add Task Button */}
                  {!showTaskForm && (
                    <button
                      onClick={() => setShowTaskForm(true)}
                      className="mb-8 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                      <Plus size={20} />
                      New Task
                    </button>
                  )}

                  {/* Tasks List */}
                  {tasks.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                      <p className="text-gray-600 mb-4">No tasks yet. Create one to get started!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {tasks.map((task) => (
                        <div key={task.id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <h3 className="text-lg font-bold text-gray-900">{task.title}</h3>
                              <p className="text-sm text-gray-500">
                                {task.category} • {task.status}
                              </p>
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleEditTask(task)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>

                          <p className="text-gray-700 mb-4 text-sm">{task.description}</p>

                          {task.requiredSkills && task.requiredSkills.length > 0 && (
                            <div className="mb-4">
                              <p className="text-xs font-medium text-gray-600 mb-2">Required Skills:</p>
                              <div className="flex flex-wrap gap-1">
                                {task.requiredSkills.map((skill) => (
                                  <span
                                    key={skill}
                                    className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          <button
                            onClick={() => handleOpenAssignmentModal(task.id)}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded flex items-center justify-center gap-2"
                          >
                            <Users size={16} />
                            Assign Volunteers ({task.assignedVolunteers?.length || 0})
                          </button>

                          {task.assignedVolunteers && task.assignedVolunteers.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                              <p className="text-xs font-medium text-gray-600 mb-2">Assigned Volunteers:</p>
                              <div className="space-y-2">
                                {task.assignedVolunteers.map((vid) => (
                                  <div
                                    key={vid}
                                    className="flex items-center justify-between bg-gray-50 p-2 rounded text-sm"
                                  >
                                    <span className="text-gray-700">{vid}</span>
                                    <button
                                      onClick={() => handleRemoveVolunteer(task.id, vid)}
                                      className="text-red-600 hover:text-red-800"
                                    >
                                      <X size={14} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
