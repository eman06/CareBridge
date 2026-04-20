'use client';

/**
 * Volunteer Profile Dashboard Component
 * 
 * Personal dashboard showing:
 * - Total Approved Hours
 * - List of Projects Contributed To
 * - Status of Recent Task Applications
 */

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Volunteer,
  VolunteerStats,
  Project,
  HourLog,
} from '@/app/lib/types/volunteer';
import {
  getVolunteerProfile,
  getVolunteerStats,
  getVolunteerProjects,
  getVolunteerHourLogs,
} from '@/app/lib/actions/volunteer';

interface VolunteerDashboardProps {
  volunteerId: string;
}

export function VolunteerDashboard({ volunteerId }: VolunteerDashboardProps) {
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [stats, setStats] = useState<VolunteerStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [hourLogs, setHourLogs] = useState<HourLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, [volunteerId]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [volunteerData, statsData, projectsData, hourLogsData] = await Promise.all([
        getVolunteerProfile(volunteerId),
        getVolunteerStats(volunteerId),
        getVolunteerProjects(volunteerId),
        getVolunteerHourLogs(volunteerId),
      ]);

      if (!volunteerData) {
        throw new Error('Volunteer profile not found');
      }

      setVolunteer(volunteerData);
      setStats(statsData);
      setProjects(projectsData);
      setHourLogs(hourLogsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-gray-600 mt-4">Loading your dashboard...</p>
      </div>
    );
  }

  if (error || !volunteer || !stats) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700">
        ⚠️ {error || 'Failed to load dashboard'}
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
            {volunteer.firstName?.[0]}
            {volunteer.lastName?.[0]}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {volunteer.firstName} {volunteer.lastName}
            </h1>
            <p className="text-gray-600">{volunteer.email}</p>
            {volunteer.bio && (
              <p className="text-gray-700 mt-2 max-w-2xl">{volunteer.bio}</p>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Approved Hours */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-md p-6 border border-green-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-green-600 text-sm font-semibold">APPROVED HOURS</p>
              <p className="text-3xl font-bold text-green-700 mt-2">
                {stats.totalApprovedHours}
                <span className="text-lg">h</span>
              </p>
            </div>
            <span className="text-4xl">✓</span>
          </div>
        </div>

        {/* Pending Hours */}
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg shadow-md p-6 border border-yellow-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-yellow-600 text-sm font-semibold">PENDING HOURS</p>
              <p className="text-3xl font-bold text-yellow-700 mt-2">
                {stats.totalPendingHours}
                <span className="text-lg">h</span>
              </p>
            </div>
            <span className="text-4xl">⏳</span>
          </div>
        </div>

        {/* Projects */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-md p-6 border border-blue-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-600 text-sm font-semibold">PROJECTS</p>
              <p className="text-3xl font-bold text-blue-700 mt-2">
                {stats.projectsContributedTo}
              </p>
            </div>
            <span className="text-4xl">📁</span>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-md p-6 border border-purple-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-purple-600 text-sm font-semibold">COMPLETED TASKS</p>
              <p className="text-3xl font-bold text-purple-700 mt-2">
                {stats.completedTasks}
              </p>
            </div>
            <span className="text-4xl">🎯</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/volunteer/tasks"
          className="p-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-md transition-colors flex items-center justify-between"
        >
          <span className="font-semibold">Browse & Sign Up for Tasks</span>
          <span className="text-2xl">→</span>
        </Link>
        <Link
          href="/volunteer/log-hours"
          className="p-6 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition-colors flex items-center justify-between"
        >
          <span className="font-semibold">Log Your Volunteer Hours</span>
          <span className="text-2xl">→</span>
        </Link>
      </div>

      {/* Projects Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            Projects Contributed To ({projects.length})
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Active and past volunteer projects
          </p>
        </div>

        {projects.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {projects.map(project => (
              <div key={project.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {project.title}
                  </h3>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      project.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : project.status === 'on_hold'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {project.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-2">{project.description}</p>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>📊 Total Impact: {project.totalImpact}h</span>
                  <span>
                    📅{' '}
                    {new Date(project.startDate).toLocaleDateString()} -
                    {project.endDate ? (
                      new Date(project.endDate).toLocaleDateString()
                    ) : (
                      <span>Ongoing</span>
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center text-gray-600">
            <p className="mb-4">
              You haven't contributed to any projects yet. Start by applying for tasks!
            </p>
            <Link
              href="/volunteer/tasks"
              className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Browse Tasks
            </Link>
          </div>
        )}
      </div>

      {/* Recent Applications */}
      {volunteer.appliedTasks && volunteer.appliedTasks.length > 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">
              Current Tasks ({volunteer.appliedTasks.length})
            </h2>
            <p className="text-gray-600 text-sm mt-1">
              Tasks you've signed up for and are currently tracking
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {volunteer.appliedTasks.map((taskId, idx) => (
              <div key={idx} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-900">Task ID: {taskId}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Application Status: <span className="font-medium">Pending Review</span>
                    </p>
                  </div>
                  <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1 rounded-full">
                    PENDING
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hourLogs.length > 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Hour Log History</h2>
            <p className="text-gray-600 text-sm mt-1">
              Your approved and pending logged hours with status badges
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {hourLogs.map(log => (
              <div key={log.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{log.projectTitle}</p>
                    <p className="text-sm text-gray-600 mt-1">Date of Work: {new Date(log.workDate).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-600 mt-1">Hours: {log.hoursWorked}h</p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    log.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : log.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {log.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mt-3">{log.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg p-6 border border-indigo-200">
        <h3 className="font-semibold text-indigo-900 mb-3">💡 How to Earn More Hours</h3>
        <ul className="text-sm text-indigo-800 space-y-2">
          <li>✓ Browse and sign up for open tasks in the Volunteers tab</li>
          <li>✓ Log your hours after completing work on a task</li>
          <li>✓ Hours are added to your approved count after admin review</li>
          <li>✓ Completed hours count toward project impact metrics</li>
          <li>✓ Track your contribution history on this dashboard</li>
        </ul>
      </div>

      {/* Refresh Button */}
      <div className="text-center">
        <button
          onClick={fetchDashboardData}
          className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Refresh Dashboard
        </button>
      </div>
    </div>
  );
}
