'use client';

/**
 * Apply for Task Component
 * 
 * Allows volunteers to view and sign up for open tasks
 * Prevents duplicate applications
 * Shows task details, requirements, and priority
 */

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Clock3, LogIn } from 'lucide-react';
import { Task } from '@/app/lib/types/volunteer';
import { getAllTasks, applyForTask, checkTaskSignUpExists, getVolunteerAppliedTasks } from '@/app/lib/actions/volunteer';

interface TaskCardProps {
  task: Task;
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
  onTaskApplied?: () => void;
}

function TaskCard({
  task,
  volunteerId,
  volunteerName,
  volunteerEmail,
  onTaskApplied,
}: TaskCardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isApplied, setIsApplied] = useState(false);

  useEffect(() => {
    // Check if already applied
    checkTaskSignUpExists(volunteerId, task.id).then(setIsApplied);
  }, [task.id, volunteerId]);

  const handleApply = async () => {
    setLoading(true);
    setError('');

    try {
      await applyForTask(volunteerId, task.id, volunteerName, volunteerEmail);
      setSuccess(true);
      setIsApplied(true);
      onTaskApplied?.();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'open'
      ? 'text-green-600 bg-green-50'
      : 'text-gray-600 bg-gray-50';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900">{task.title}</h3>
          <p className="text-sm text-gray-600">
            Project ID: {task.projectId}
          </p>
        </div>
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full ${getPriorityColor(
            task.priority || 'medium'
          )}`}
        >
          {(task.priority || 'medium').toUpperCase()}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-700 mb-4 line-clamp-2">{task.description}</p>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4 bg-gray-50 p-3 rounded">
        <div>
          <p className="text-xs text-gray-600">Status</p>
          <p className={`font-semibold ${getStatusColor(task.status)}`}>
            {task.status === 'open' ? '🟢 Open' : '🔴 Closed'}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Volunteers</p>
          <p className="font-semibold text-gray-900">
            {task.volunteerCount}
            {task.maxVolunteers ? `/${task.maxVolunteers}` : '+'}
          </p>
        </div>
        {task.hoursRequired && (
          <div>
            <p className="text-xs text-gray-600">Hours Required</p>
            <p className="font-semibold text-gray-900">{task.hoursRequired}h</p>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-600">Start Date</p>
          <p className="font-semibold text-gray-900">
            {new Date(task.startDate).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Skills */}
      {task.skillsRequired && task.skillsRequired.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-600 mb-2">SKILLS REQUIRED</p>
          <div className="flex flex-wrap gap-2">
            {task.skillsRequired.map(skill => (
              <span
                key={skill}
                className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
          ✓ Successfully signed up for this task!
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={handleApply}
        disabled={loading || isApplied || task.status !== 'open'}
        className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
          isApplied
            ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
            : task.status !== 'open'
            ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
            : 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800'
        }`}
      >
        {isApplied ? (
          <span className="inline-flex items-center justify-center gap-2">
            <CheckCircle2 size={18} /> Already Applied
          </span>
        ) : loading ? (
          'Applying...'
        ) : (
          <span className="inline-flex items-center justify-center gap-2">
            Sign Up Now
            <ChevronRight size={16} />
          </span>
        )}
      </button>
    </div>
  );
}

interface TaskBrowserProps {
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
}

export function TaskBrowser({
  volunteerId,
  volunteerName,
  volunteerEmail,
}: TaskBrowserProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [appliedTasks, setAppliedTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: 'open',
    priority: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Apply filters
    let filtered = tasks;
    if (filters.status) {
      filtered = filtered.filter(t => t.status === filters.status);
    }
    if (filters.priority) {
      filtered = filtered.filter(t => t.priority === filters.priority);
    }
    setFilteredTasks(filtered);
  }, [tasks, filters]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [fetchedTasks, fetchedAppliedTasks] = await Promise.all([
        getAllTasks(),
        getVolunteerAppliedTasks(volunteerId),
      ]);
      setTasks(fetchedTasks);
      setAppliedTasks(fetchedAppliedTasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Volunteer Tasks</h1>
        <p className="text-gray-600">
          Browse and sign up for volunteer opportunities
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filters.status}
              onChange={e => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={filters.priority}
              onChange={e => setFilters({ ...filters, priority: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={fetchData}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-gray-600 mt-4">Loading tasks...</p>
        </div>
      )}

      {/* Tasks Grid */}
      {!loading && filteredTasks.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              volunteerId={volunteerId}
              volunteerName={volunteerName}
              volunteerEmail={volunteerEmail}
              onTaskApplied={fetchData}
            />
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && filteredTasks.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600 text-lg">No tasks available matching your filters</p>
        </div>
      )}

      {/* Applied Tasks Section */}
      {appliedTasks.length > 0 && (
        <div className="mt-12 bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Active Tasks ({appliedTasks.length})</h2>
            <p className="text-gray-600 text-sm mt-1">Tasks you've signed up for. Log your hours here.</p>
          </div>

          <div className="divide-y divide-gray-200">
            {appliedTasks.map(task => (
              <div key={task.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900">{task.title}</h3>
                    <p className="text-sm text-gray-600">
                      Project ID: {task.projectId}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-800">
                    APPLIED
                  </span>
                </div>

                <p className="text-gray-700 mb-4 line-clamp-2">{task.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 bg-gray-50 p-3 rounded">
                  <div>
                    <p className="text-xs text-gray-600">Priority</p>
                    <p className="font-semibold text-gray-900 capitalize">{task.priority}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Status</p>
                    <p className={`font-semibold ${task.status === 'open' ? 'text-green-600' : 'text-gray-600'}`}>
                      {task.status === 'open' ? '🟢 Open' : '🔴 Closed'}
                    </p>
                  </div>
                  {task.hoursRequired && (
                    <div>
                      <p className="text-xs text-gray-600">Hours Required</p>
                      <p className="font-semibold text-gray-900">{task.hoursRequired}h</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-gray-600">Start Date</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(task.startDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link
                    href={`/volunteer/log-hours?projectId=${task.projectId}&taskId=${task.id}`}
                    className="flex-1 py-2 px-4 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <LogIn size={18} />
                    Log Hours for This Task
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
