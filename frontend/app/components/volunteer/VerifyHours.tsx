'use client';

/**
 * Admin Verify Hours Component
 * 
 * Dashboard for admins to review pending hour logs
 * Buttons to Approve or Reject with reasons
 * Updates hours in Firestore and adds to project impact
 */

import { useState, useEffect } from 'react';
import { HourLog } from '@/app/lib/types/volunteer';
import {
  getPendingHourLogs,
  approveHourLog,
  rejectHourLog,
} from '@/app/lib/actions/volunteer';

interface HourLogRowProps {
  log: HourLog;
  onApprove: (logId: string, approvedBy: string) => Promise<void>;
  onReject: (logId: string, reason: string) => Promise<void>;
  adminName: string;
}

function HourLogRow({ log, onApprove, onReject, adminName }: HourLogRowProps) {
  const [loading, setLoading] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [error, setError] = useState('');

  const handleApprove = async () => {
    setLoading(true);
    setError('');
    try {
      await onApprove(log.id, adminName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onReject(log.id, rejectReason);
      setShowRejectForm(false);
      setRejectReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">
            {log.volunteerName}
            <span className="text-gray-600 text-sm font-normal ml-2">
              ({log.volunteerEmail})
            </span>
          </h3>
          <p className="text-sm text-gray-600">
            Project: <span className="font-medium">{log.projectTitle}</span>
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-yellow-100 text-yellow-800">
          PENDING
        </span>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 bg-gray-50 p-3 rounded">
        <div>
          <p className="text-xs text-gray-600">Hours Logged</p>
          <p className="font-semibold text-lg text-indigo-600">{log.hoursWorked}h</p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Work Date</p>
          <p className="font-semibold text-gray-900">
            {new Date(log.workDate).toLocaleDateString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Submitted On</p>
          <p className="font-semibold text-gray-900">
            {new Date(log.loggedAt).toLocaleDateString()} {new Date(log.loggedAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Task ID</p>
          <p className="font-semibold text-gray-900">{log.taskId || 'N/A'}</p>
        </div>
      </div>

      {/* Description */}
      <div className="mb-4 bg-blue-50 border border-blue-200 rounded p-3">
        <p className="text-xs font-semibold text-blue-900 mb-1">WORK DESCRIPTION</p>
        <p className="text-sm text-blue-800">{log.description}</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Reject Form */}
      {showRejectForm && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded p-4">
          <label className="block text-sm font-semibold text-red-900 mb-2">
            Rejection Reason
          </label>
          <textarea
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            rows={3}
            placeholder="Explain why this submission is being rejected..."
            className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 font-sans"
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={handleReject}
              disabled={loading || !rejectReason.trim()}
              className="flex-1 px-3 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Rejecting...' : 'Confirm Reject'}
            </button>
            <button
              onClick={() => {
                setShowRejectForm(false);
                setRejectReason('');
                setError('');
              }}
              className="flex-1 px-3 py-2 bg-gray-300 text-gray-800 rounded text-sm font-medium hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {!showRejectForm && (
        <div className="flex gap-3">
          <button
            onClick={handleApprove}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 active:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Processing...
              </>
            ) : (
              <>✓ Approve</>
            )}
          </button>
          <button
            onClick={() => setShowRejectForm(true)}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 active:bg-red-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            ✕ Reject
          </button>
        </div>
      )}
    </div>
  );
}

interface VerifyHoursProps {
  adminName: string;
  adminId: string;
}

export function VerifyHours({ adminName, adminId }: VerifyHoursProps) {
  const [logs, setLogs] = useState<HourLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<HourLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [filters, setFilters] = useState({
    projectId: '',
    volunteerId: '',
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [logs, filters]);

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const fetchedLogs = await getPendingHourLogs();
      setLogs(fetchedLogs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = logs;

    if (filters.projectId) {
      filtered = filtered.filter(log => log.projectId === filters.projectId);
    }

    if (filters.volunteerId) {
      filtered = filtered.filter(log => log.volunteerId === filters.volunteerId);
    }

    setFilteredLogs(filtered);
  };

  const handleApprove = async (logId: string, approvedBy: string) => {
    try {
      await approveHourLog(logId, approvedBy);
      setSuccessMessage('Hours approved successfully!');
      await fetchLogs();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      throw err;
    }
  };

  const handleReject = async (logId: string, reason: string) => {
    try {
      await rejectHourLog(logId, reason);
      setSuccessMessage('Hours rejected successfully!');
      await fetchLogs();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      throw err;
    }
  };

  // Get unique projects for filter dropdown
  const uniqueProjects = Array.from(new Map(logs.map(log => [
    log.projectId,
    log.projectTitle,
  ])));

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Verify Volunteer Hours</h1>
        <p className="text-gray-600 mt-2">
          Review and approve/reject pending hour submissions
        </p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center gap-2">
          <span>✓</span> {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          ⚠️ {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Project
            </label>
            <select
              value={filters.projectId}
              onChange={e => setFilters({ ...filters, projectId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Projects</option>
              {uniqueProjects.map(([projectId, projectTitle]) => (
                <option key={projectId} value={projectId}>
                  {projectTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Volunteer
            </label>
            <input
              type="text"
              value={filters.volunteerId}
              onChange={e => setFilters({ ...filters, volunteerId: e.target.value })}
              placeholder="Volunteer email or name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={fetchLogs}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="pt-4 border-t border-gray-200 flex gap-4">
          <div className="text-sm">
            <span className="text-gray-600">Total Pending:</span>
            <span className="font-bold text-indigo-600 ml-1">{filteredLogs.length}</span>
          </div>
          <div className="text-sm">
            <span className="text-gray-600">Total Hours:</span>
            <span className="font-bold text-indigo-600 ml-1">
              {filteredLogs.reduce((sum, log) => sum + log.hoursWorked, 0).toFixed(1)}h
            </span>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-gray-600 mt-4">Loading pending submissions...</p>
        </div>
      )}

      {/* Hour Logs List */}
      {!loading && filteredLogs.length > 0 && (
        <div>
          {filteredLogs.map(log => (
            <HourLogRow
              key={log.id}
              log={log}
              onApprove={handleApprove}
              onReject={handleReject}
              adminName={adminName}
            />
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && filteredLogs.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-600 text-lg">
            {logs.length === 0
              ? 'No pending submissions to review'
              : 'No submissions match your filters'}
          </p>
        </div>
      )}
    </div>
  );
}
