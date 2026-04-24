'use client';

/**
 * Admin Volunteer Roster Page
 * 
 * Displays a centralized view of all volunteers with:
 * - Volunteer name and email
 * - Total approved hours
 * - Current status
 * - Quick stats and analytics
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import { getAllVolunteers } from '@/app/lib/actions/volunteer';
import type { Volunteer } from '@/app/lib/types/volunteer';
import { useAuth } from '@/app/lib/hooks/useAuth';
import { Mail, Clock, UserCheck, Users, Bell } from 'lucide-react';
import { sendBulkTaskReminders } from '@/app/lib/utils/notifications';

export default function AdminVolunteerRoster() {
  const router = useRouter();
  const { userId, isLoading: authLoading } = useAuth('admin');
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [filteredVolunteers, setFilteredVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'hours' | 'email'>('name');
  const [sendingReminders, setSendingReminders] = useState(false);
  const [reminderResult, setReminderResult] = useState<{ sent: number; failed: number } | null>(null);

  // Check admin access
  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role !== 'admin') {
      router.push('/auth/login');
    }
  }, [router]);

  // Load volunteers
  useEffect(() => {
    if (authLoading || !userId) return;

    const loadVolunteers = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getAllVolunteers();
        setVolunteers(data);
        setFilteredVolunteers(data);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load volunteers';
        setError(errorMsg);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadVolunteers();
  }, [authLoading, userId]);

  // Filter and sort volunteers
  useEffect(() => {
    let filtered = volunteers;

    // Apply search
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        v =>
          v.firstName.toLowerCase().includes(term) ||
          v.lastName.toLowerCase().includes(term) ||
          v.email.toLowerCase().includes(term)
      );
    }

    // Apply sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return `${a.firstName} ${a.lastName}`.localeCompare(
            `${b.firstName} ${b.lastName}`
          );
        case 'hours':
          return b.approvedHours - a.approvedHours;
        case 'email':
          return a.email.localeCompare(b.email);
        default:
          return 0;
      }
    });

    setFilteredVolunteers(sorted);
  }, [searchTerm, sortBy, volunteers]);

  // Calculate stats
  const stats = {
    totalVolunteers: volunteers.length,
    totalApprovedHours: volunteers.reduce((sum, v) => sum + v.approvedHours, 0),
    averageHours:
      volunteers.length > 0
        ? Math.round(
            (volunteers.reduce((sum, v) => sum + v.approvedHours, 0) / volunteers.length) * 10
          ) / 10
        : 0,
    activeVolunteers: volunteers.filter(v => v.approvedHours > 0).length,
  };

  if (authLoading || loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 overflow-auto flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="text-gray-600 mt-4">Loading volunteer roster...</p>
          </div>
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
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">👥 Volunteer Roster</h1>
              <p className="text-gray-600 mt-2">
                Centralized management view of all volunteers and their contributions
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button
                onClick={async () => {
                  setSendingReminders(true);
                  setReminderResult(null);
                  try {
                    const result = await sendBulkTaskReminders();
                    setReminderResult({ sent: result.sent, failed: result.failed });
                  } catch {
                    setReminderResult({ sent: 0, failed: 1 });
                  } finally {
                    setSendingReminders(false);
                  }
                }}
                disabled={sendingReminders}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 py-2.5 rounded-lg font-semibold transition-colors shadow"
              >
                <Bell size={16} />
                {sendingReminders ? 'Sending Reminders…' : 'Send Task Reminders'}
              </button>
              {reminderResult && (
                <p className="text-sm text-gray-600">
                  ✅ {reminderResult.sent} sent
                  {reminderResult.failed > 0 && `, ⚠️ ${reminderResult.failed} failed`}
                </p>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Total Volunteers */}
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-indigo-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Total Volunteers</p>
                  <p className="text-3xl font-bold text-indigo-600 mt-2">
                    {stats.totalVolunteers}
                  </p>
                </div>
                <Users size={40} className="text-indigo-100" />
              </div>
            </div>

            {/* Total Hours */}
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Total Approved Hours</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {stats.totalApprovedHours.toLocaleString()}h
                  </p>
                </div>
                <Clock size={40} className="text-green-100" />
              </div>
            </div>

            {/* Average Hours */}
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Average Hours/Volunteer</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{stats.averageHours}h</p>
                </div>
                <Mail size={40} className="text-blue-100" />
              </div>
            </div>

            {/* Active Volunteers */}
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Active Volunteers</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">
                    {stats.activeVolunteers}
                  </p>
                </div>
                <UserCheck size={40} className="text-purple-100" />
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              ⚠️ {error}
            </div>
          )}

          {/* Search and Filter */}
          <div className="mb-6 bg-white rounded-lg shadow p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as 'name' | 'hours' | 'email')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="name">Sort by Name</option>
                <option value="hours">Sort by Hours (High to Low)</option>
                <option value="email">Sort by Email</option>
              </select>
            </div>
            <p className="text-sm text-gray-600">
              Showing {filteredVolunteers.length} of {volunteers.length} volunteers
            </p>
          </div>

          {/* Volunteers Table */}
          {filteredVolunteers.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              {volunteers.length === 0 ? (
                <>
                  <p className="text-gray-600 text-lg mb-2">No volunteers found</p>
                  <p className="text-gray-500">
                    Volunteers will appear here once they sign up
                  </p>
                </>
              ) : (
                <>
                  <p className="text-gray-600 text-lg mb-2">No results match your search</p>
                  <p className="text-gray-500">Try adjusting your search terms</p>
                </>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  {/* Table Header */}
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Volunteer Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Approved Hours
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Pending Hours
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Member Since
                      </th>
                    </tr>
                  </thead>

                  {/* Table Body */}
                  <tbody className="divide-y divide-gray-200">
                    {filteredVolunteers.map(volunteer => (
                      <tr
                        key={volunteer.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        {/* Name */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center mr-3">
                              <span className="text-sm font-semibold text-indigo-600">
                                {volunteer.firstName[0]}
                                {volunteer.lastName[0]}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {volunteer.firstName} {volunteer.lastName}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <a
                            href={`mailto:${volunteer.email}`}
                            className="text-sm text-indigo-600 hover:underline"
                          >
                            {volunteer.email}
                          </a>
                        </td>

                        {/* Approved Hours */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                            {volunteer.approvedHours}h
                          </span>
                        </td>

                        {/* Pending Hours */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {volunteer.pendingHours > 0 ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-800">
                              {volunteer.pendingHours}h
                            </span>
                          ) : (
                            <span className="text-sm text-gray-500">-</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {volunteer.approvedHours > 0 ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <span className="w-2 h-2 bg-green-600 rounded-full mr-2"></span>
                              Active
                            </span>
                          ) : volunteer.pendingHours > 0 ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              <span className="w-2 h-2 bg-yellow-600 rounded-full mr-2"></span>
                              Pending Review
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                              Registered
                            </span>
                          )}
                        </td>

                        {/* Member Since */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {volunteer.createdAt.toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
