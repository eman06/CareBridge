"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import {
  getFinancialStats,
  getAllProjects,
  getProjectsByStatus,
} from "@/app/lib/actions/projects";
import type { Project } from "@/app/lib/types/volunteer";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Download, TrendingUp } from "lucide-react";

interface FinancialStats {
  totalDonations: number;
  activeProjects: number;
  completedProjects: number;
  totalBudget: number;
  totalRaised: number;
}

/**
 * Financial Reports Page (Admin Only)
 * 
 * Comprehensive financial analysis and reporting
 * - Total donations and budget tracking
 * - Project financial status
 * - Revenue vs budget analysis
 * - Export functionality
 */
export default function FinancialReports() {
  const router = useRouter();
  const [stats, setStats] = useState<FinancialStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjects, setActiveProjects] = useState<Project[]>([]);
  const [completedProjects, setCompletedProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check admin access
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    if (role !== "admin") {
      router.push("/auth/login");
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, allProjects, active, completed] = await Promise.all([
        getFinancialStats(),
        getAllProjects(),
        getProjectsByStatus("active"),
        getProjectsByStatus("completed"),
      ]);

      setStats(statsData);
      setProjects(allProjects);
      setActiveProjects(active);
      setCompletedProjects(completed);
      setError("");
    } catch (err) {
      setError("Failed to load financial data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!projects.length) {
      alert("No data to export");
      return;
    }

    const headers = [
      "Project",
      "Status",
      "Target Budget",
      "Raised",
      "Progress %",
      "Impact (Hours)",
      "Start Date",
    ];

    const rows = projects.map((p) => [
      p.title,
      p.status,
      `$${p.targetBudget}`,
      `$${p.raisedAmount}`,
      `${Math.round((p.raisedAmount / (p.targetBudget || 1)) * 100)}%`,
      p.totalImpact,
      p.startDate.toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carebridge-financial-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Charts data
  const projectProgressData = projects
    .slice(0, 5)
    .map((p) => ({
      name: p.title.substring(0, 15),
      budget: p.targetBudget,
      raised: p.raisedAmount,
    }));

  const budgetDistributionData = [
    { name: "Raised", value: stats?.totalRaised || 0 },
    { name: "Remaining", value: Math.max(0, (stats?.totalBudget || 0) - (stats?.totalRaised || 0)) },
  ];

  const projectStatusData = [
    { name: "Active", value: stats?.activeProjects || 0 },
    { name: "Completed", value: stats?.completedProjects || 0 },
  ];

  const COLORS = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444"];

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600 text-lg">Loading financial data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">📊 Financial Reports</h1>
              <p className="text-gray-600 mt-2">Comprehensive financial analysis and statistics</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleExportCSV}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Download size={20} />
                Export CSV
              </button>
              <button
                onClick={handlePrint}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                Print
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              ⚠️ {error}
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-2">Total Donations</p>
              <p className="text-3xl font-bold text-indigo-600">
                ${(stats?.totalDonations || 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-2">All-time donations</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-2">Total Budget</p>
              <p className="text-3xl font-bold text-blue-600">
                ${(stats?.totalBudget || 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-2">Across all projects</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-2">Total Raised</p>
              <p className="text-3xl font-bold text-green-600">
                ${(stats?.totalRaised || 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {stats && stats.totalBudget > 0
                  ? `${Math.round((stats.totalRaised / stats.totalBudget) * 100)}% of budget`
                  : "0%"}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-2">Active Projects</p>
              <p className="text-3xl font-bold text-orange-600">{stats?.activeProjects || 0}</p>
              <p className="text-xs text-gray-500 mt-2">In progress</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm mb-2">Completed</p>
              <p className="text-3xl font-bold text-emerald-600">{stats?.completedProjects || 0}</p>
              <p className="text-xs text-gray-500 mt-2">Finished projects</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Bar Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Budget vs Raised (Top 5 Projects)</h2>
              {projectProgressData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={projectProgressData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                    <Legend />
                    <Bar dataKey="budget" fill="#4F46E5" name="Budget" />
                    <Bar dataKey="raised" fill="#10B981" name="Raised" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-12">No project data available</p>
              )}
            </div>

            {/* Pie Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Budget Distribution</h2>
              {budgetDistributionData.some((d) => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={budgetDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: $${value.toLocaleString()}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {budgetDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-12">No budget data available</p>
              )}
            </div>
          </div>

          {/* Project Details Table */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Project Financial Details</h2>
            {projects.length === 0 ? (
              <p className="text-gray-500 text-center py-12">No projects to display</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">Project</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-700">Budget</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-700">Raised</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-700">Progress</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-700">Impact (hrs)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-gray-900">{project.title}</p>
                            <p className="text-xs text-gray-500">{project.category}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              project.status === "active"
                                ? "bg-green-100 text-green-800"
                                : project.status === "completed"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {project.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-medium">
                          ${project.targetBudget.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-green-600">
                          ${project.raisedAmount.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-indigo-600 h-2 rounded-full"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (project.raisedAmount / (project.targetBudget || 1)) * 100
                                  )}%`,
                                }}
                              />
                            </div>
                            <span className="text-xs font-medium">
                              {Math.round(
                                (project.raisedAmount / (project.targetBudget || 1)) * 100
                              )}
                              %
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-purple-600">
                          {project.totalImpact}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Summary Stats */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                <TrendingUp className="inline mr-2" size={20} />
                Average Project Performance
              </h3>
              {projects.length > 0 ? (
                <>
                  <p className="text-blue-800 mt-2">
                    Average Budget: ${Math.round(
                      projects.reduce((sum, p) => sum + p.targetBudget, 0) / projects.length
                    ).toLocaleString()}
                  </p>
                  <p className="text-blue-800 mt-1">
                    Average Raised: ${Math.round(
                      projects.reduce((sum, p) => sum + p.raisedAmount, 0) / projects.length
                    ).toLocaleString()}
                  </p>
                  <p className="text-blue-800 mt-1">
                    Average Collection Rate:{" "}
                    {Math.round(
                      (projects.reduce((sum, p) => sum + p.raisedAmount, 0) /
                        (projects.reduce((sum, p) => sum + p.targetBudget, 0) || 1)) *
                        100
                    )}
                    %
                  </p>
                </>
              ) : (
                <p className="text-blue-800 mt-2">No data available</p>
              )}
            </div>

            <div className="bg-green-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-2">Impact Summary</h3>
              {projects.length > 0 ? (
                <>
                  <p className="text-green-800 mt-2">
                    Total Volunteer Hours: {projects.reduce((sum, p) => sum + p.totalImpact, 0)}
                  </p>
                  <p className="text-green-800 mt-1">
                    Active Projects: {activeProjects.length}
                  </p>
                  <p className="text-green-800 mt-1">
                    Completed Projects: {completedProjects.length}
                  </p>
                </>
              ) : (
                <p className="text-green-800 mt-2">No data available</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
