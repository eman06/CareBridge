"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import { getAllProjects, createProject, updateProject, deleteProject } from "@/app/lib/actions/projects";
import type { Project } from "@/app/lib/types/volunteer";
import { Trash2, Edit2, Plus, ChevronDown } from "lucide-react";

/**
 * Admin Project Management Page
 * 
 * CRUD operations for NGO projects
 * - Create new projects
 * - Edit existing projects
 * - Delete projects
 * - View project details and statistics
 */
export default function AdminProjects() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    targetBudget: 0,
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

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await getAllProjects();
      setProjects(data);
    } catch (err) {
      setError("Failed to load projects");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      title: "",
      description: "",
      category: "General",
      targetBudget: 0,
      startDate: new Date().toISOString().split("T")[0],
      endDate: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Project title is required");
      return;
    }

    try {
      if (editingId) {
        // Update existing project
        await updateProject(editingId, {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          targetBudget: Number(formData.targetBudget),
          startDate: new Date(formData.startDate),
          endDate: formData.endDate ? new Date(formData.endDate) : undefined,
        });
      } else {
        // Create new project
        await createProject({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          targetBudget: Number(formData.targetBudget),
          startDate: new Date(formData.startDate),
          endDate: formData.endDate ? new Date(formData.endDate) : undefined,
        });
      }
      await loadProjects();
      handleReset();
      setError("");
    } catch (err) {
      setError("Failed to save project");
      console.error(err);
    }
  };

  const handleEdit = (project: Project) => {
    setFormData({
      title: project.title,
      description: project.description,
      category: project.category || "General",
      targetBudget: project.targetBudget || 0,
      startDate: project.startDate.toISOString().split("T")[0],
      endDate: project.endDate?.toISOString().split("T")[0] || "",
    });
    setEditingId(project.id);
    setShowForm(true);
    setExpandedId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      await deleteProject(id);
      await loadProjects();
    } catch (err) {
      setError("Failed to delete project");
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">📋 Project Management</h1>
              <p className="text-gray-600 mt-2">Create, edit, and manage NGO projects</p>
            </div>
            <button
              onClick={() => {
                handleReset();
                setShowForm(!showForm);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <Plus size={20} />
              New Project
            </button>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              ⚠️ {error}
            </div>
          )}

          {/* Form */}
          {showForm && (
            <div className="mb-8 bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {editingId ? "Edit Project" : "Create New Project"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="e.g., Food Drive 2026"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="General">General</option>
                      <option value="Education">Education</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Environment">Environment</option>
                      <option value="Community">Community</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Target Budget ($)
                    </label>
                    <input
                      type="number"
                      value={formData.targetBudget}
                      onChange={(e) =>
                        setFormData({ ...formData, targetBudget: Number(e.target.value) })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Describe your project..."
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium"
                  >
                    {editingId ? "Update Project" : "Create Project"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Projects List */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 mb-4">No projects yet. Create one to get started!</p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
              >
                Create First Project
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white rounded-lg shadow hover:shadow-lg transition"
                >
                  <div
                    className="p-6 cursor-pointer"
                    onClick={() =>
                      setExpandedId(expandedId === project.id ? null : project.id)
                    }
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">{project.title}</h3>
                        <p className="text-gray-600 mt-1">
                          {project.category} • Status: {project.status}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {project.startDate.toLocaleDateString()}
                          {project.endDate && ` - ${project.endDate.toLocaleDateString()}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(project);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(project.id);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={18} />
                        </button>
                        <ChevronDown
                          size={20}
                          className={`text-gray-400 transition ${
                            expandedId === project.id ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </div>

                    {expandedId === project.id && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-gray-700">{project.description}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                          <div className="bg-blue-50 p-4 rounded">
                            <p className="text-xs text-gray-500 uppercase">Budget</p>
                            <p className="text-xl font-bold text-blue-600">
                              ${project.targetBudget.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-green-50 p-4 rounded">
                            <p className="text-xs text-gray-500 uppercase">Raised</p>
                            <p className="text-xl font-bold text-green-600">
                              ${project.raisedAmount.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-purple-50 p-4 rounded">
                            <p className="text-xs text-gray-500 uppercase">Impact</p>
                            <p className="text-xl font-bold text-purple-600">
                              {project.totalImpact} hrs
                            </p>
                          </div>
                          <div className="bg-orange-50 p-4 rounded">
                            <p className="text-xs text-gray-500 uppercase">Progress</p>
                            <p className="text-xl font-bold text-orange-600">
                              {Math.round(
                                (project.raisedAmount / (project.targetBudget || 1)) * 100
                              )}
                              %
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
