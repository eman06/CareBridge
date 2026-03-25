"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import DonationForm from "../components/DonationForm";
import { getFinancialReport } from "../lib/api";
import type { FinancialReport } from "../lib/api";

/**
 * Dashboard Page
 * 
 * Main dashboard displaying:
 * - Total Donations
 * - Total Donation Count
 * - Average Donation
 * - Quick donation form
 * 
 * @author Umaima (Frontend/Auth UI)
 */
export default function Dashboard() {
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setLoading(true);
      const data = await getFinancialReport();
      setReport(data);
      setError("");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load report";
      setError(errorMessage);
      console.error("Error fetching report:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">Welcome to CareBridge - Overview of your NGO metrics</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Total Donations */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Total Donations</p>
                  {loading ? (
                    <p className="text-2xl font-bold text-gray-900 mt-2">Loading...</p>
                  ) : (
                    <p className="text-3xl font-bold text-indigo-600 mt-2">
                      ${report?.totalDonations?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </div>
                <div className="text-4xl">💰</div>
              </div>
            </div>

            {/* Donation Count */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Number of Donations</p>
                  {loading ? (
                    <p className="text-2xl font-bold text-gray-900 mt-2">Loading...</p>
                  ) : (
                    <p className="text-3xl font-bold text-green-600 mt-2">
                      {report?.totalDonationCount || "0"}
                    </p>
                  )}
                </div>
                <div className="text-4xl">📊</div>
              </div>
            </div>

            {/* Average Donation */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Average Donation</p>
                  {loading ? (
                    <p className="text-2xl font-bold text-gray-900 mt-2">Loading...</p>
                  ) : (
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                      ${report?.averageDonation?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </div>
                <div className="text-4xl">📈</div>
              </div>
            </div>

            {/* Active Projects */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Active Projects</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">5</p>
                </div>
                <div className="text-4xl">📁</div>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
              <button
                onClick={fetchReport}
                className="ml-2 underline cursor-pointer hover:font-semibold"
              >
                Retry
              </button>
            </div>
          )}

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Donation Form */}
            <div className="lg:col-span-1">
              <DonationForm onSuccess={fetchReport} />
            </div>

            {/* Additional Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Highest and Lowest Donations */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-gray-500 text-sm font-medium">Highest Donation</p>
                  {loading ? (
                    <p className="text-2xl font-bold mt-2">Loading...</p>
                  ) : (
                    <p className="text-2xl font-bold text-indigo-600 mt-2">
                      ${report?.highestDonation?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-gray-500 text-sm font-medium">Lowest Donation</p>
                  {loading ? (
                    <p className="text-2xl font-bold mt-2">Loading...</p>
                  ) : (
                    <p className="text-2xl font-bold text-indigo-600 mt-2">
                      ${report?.lowestDonation?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Links */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">📍 Quick Links</h3>
                <div className="space-y-2">
                  <a href="/donations" className="block text-indigo-600 hover:underline">
                    → View All Donations
                  </a>
                  <a href="/projects" className="block text-indigo-600 hover:underline">
                    → Manage Projects
                  </a>
                  <a href="/admin/reports" className="block text-indigo-600 hover:underline">
                    → Financial Reports
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
