"use client";

import Sidebar from "../components/Sidebar";

/**
 * Projects Page
 * 
 * Placeholder page for projects management.
 * Will display all active projects and allow CRUD operations.
 * 
 * @author Maaz (CRUD/Export Logic)
 */
export default function Projects() {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900">📁 Projects</h1>
            <p className="text-gray-600 mt-2">Manage and track all NGO projects</p>
          </div>

          {/* Coming Soon */}
          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-center">
              <p className="text-6xl mb-4">🏗️</p>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Coming Soon</h2>
              <p className="text-gray-600 mb-6">
                Projects management interface is under development.
              </p>
              <p className="text-sm text-gray-500">
                Check back soon for project creation and tracking features.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
