"use client";

import { useEffect } from "react";
import Sidebar from "../../components/Sidebar";

/**
 * Financial Reports Page (Admin Only)
 * 
 * Protected route for authorized users to view financial reports.
 * In production, this would be protected by Next.js Middleware.
 * 
 * @author Eman (Backend/DB Logic)
 */
export default function Reports() {
  useEffect(() => {
    // Check if user is admin
    const role = localStorage.getItem("userRole");
    if (role !== "admin") {
      window.location.href = "/auth/login";
    }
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
            <h1 className="text-4xl font-bold text-gray-900">📈 Financial Reports</h1>
            <p className="text-gray-600 mt-2">Comprehensive financial analysis and statistics</p>
          </div>

          {/* Coming Soon */}
          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-center">
              <p className="text-6xl mb-4">📊</p>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Coming Soon</h2>
              <p className="text-gray-600 mb-6">
                Advanced financial reporting features are being prepared. Check back soon!
              </p>
              <p className="text-sm text-gray-500">
                For now, use the Dashboard for basic statistics.
              </p>
            </div>
          </div>

          {/* Report Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">📋 Monthly Reports</h3>
              <p className="text-gray-600 text-sm">Detailed breakdown by month</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">📥 Export Data</h3>
              <p className="text-gray-600 text-sm">Download as PDF or CSV</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">📊 Analytics</h3>
              <p className="text-gray-600 text-sm">Trend analysis and forecasting</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
