'use client';

/**
 * Log Hours Component
 * 
 * Allows volunteers to log hours worked on projects
 * Volunteers select from assigned projects
 * Status defaults to 'Pending'
 */

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Project } from '@/app/lib/types/volunteer';
import {
  getVolunteerProjects,
  logVolunteerHours,
} from '@/app/lib/actions/volunteer';

interface LogHoursFormProps {
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
}

export function LogHoursForm({
  volunteerId,
  volunteerName,
  volunteerEmail,
}: LogHoursFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Get projectId from URL parameters
  const projectIdFromUrl = searchParams.get('projectId');

  const [formData, setFormData] = useState({
    projectId: projectIdFromUrl || '',
    workDate: new Date().toISOString().slice(0, 10),
    hoursWorked: '',
    description: '',
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    // Update projectId if it comes from URL
    if (projectIdFromUrl && !formData.projectId) {
      setFormData(prev => ({
        ...prev,
        projectId: projectIdFromUrl,
      }));
    }
  }, [projectIdFromUrl]);

  const fetchProjects = async () => {
    setFetching(true);
    setError('');
    try {
      const fetchedProjects = await getVolunteerProjects(volunteerId);
      setProjects(fetchedProjects);

      if (fetchedProjects.length === 0) {
        setError(
          'You are not assigned to any projects yet. Sign up for a task to get started.'
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!formData.projectId) {
        throw new Error('Please select a project');
      }

      const hoursWorked = parseFloat(formData.hoursWorked);
      if (!hoursWorked || hoursWorked <= 0) {
        throw new Error('Hours worked must be greater than 0');
      }

      if (!formData.description.trim()) {
        throw new Error('Please provide a description of work');
      }

      const selectedProject = projects.find(p => p.id === formData.projectId);
      if (!selectedProject) {
        throw new Error('Selected project not found');
      }

      const workDate = new Date(formData.workDate);
      if (Number.isNaN(workDate.getTime())) {
        throw new Error('Please select a valid work date');
      }

      await logVolunteerHours(
        volunteerId,
        volunteerName,
        volunteerEmail,
        formData.projectId,
        selectedProject.title,
        workDate,
        hoursWorked,
        formData.description
      );

      setSuccess(true);
      setFormData({
        projectId: '',
        hoursWorked: '',
        description: '',
      });

      // Show success message then redirect
      setTimeout(() => {
        router.push('/volunteer/dashboard');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log hours');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Log Your Hours</h1>
        <p className="text-gray-600 mt-2">
          Record the volunteer hours you've completed. All submissions are pending
          admin approval.
        </p>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-md p-8 border border-gray-200"
      >
        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            ⚠️ {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            ✓ Hours logged successfully! Redirecting to dashboard...
          </div>
        )}

        {/* Loading Projects */}
        {fetching && (
          <div className="mb-6 text-center py-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="text-gray-600 mt-2">Loading your projects...</p>
          </div>
        )}

        {!fetching && (
          <>
            {/* Project Selection */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Select Project <span className="text-red-500">*</span>
              </label>
              <select
                name="projectId"
                value={formData.projectId}
                onChange={handleChange}
                disabled={projects.length === 0}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">-- Select a project --</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.title} (Impact: {project.totalImpact}h)
                  </option>
                ))}
              </select>
              {projects.length === 0 && !fetching && (
                <p className="text-xs text-gray-500 mt-2">
                  No projects available. Apply for tasks first!
                </p>
              )}
            </div>

            {/* Work Date */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Date of Work <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="workDate"
                value={formData.workDate}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Hours Worked */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Hours Worked <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="hoursWorked"
                value={formData.hoursWorked}
                onChange={handleChange}
                step={0.5}
                min="0.5"
                required
                placeholder="e.g., 2.5"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-xs text-gray-500 mt-2">Minimum: 0.5 hours</p>
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Work Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Describe what you did, tasks completed, and any notes for the admin..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
              />
              <p className="text-xs text-gray-500 mt-2">
                {formData.description.length} characters
              </p>
            </div>

            {/* Status Info */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Status:</strong> Your submission will be marked as{' '}
                <span className="font-semibold">Pending</span> and reviewed by an admin.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading || projects.length === 0}
                className="flex-1 py-3 px-4 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Submitting...' : 'Submit Hours'}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 py-3 px-4 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </form>

      {/* Info Box */}
      <div className="mt-8 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg p-6 border border-indigo-200">
        <h3 className="font-semibold text-indigo-900 mb-2">💡 Tips for logging hours</h3>
        <ul className="text-sm text-indigo-800 space-y-1">
          <li>• Be specific about what you accomplished</li>
          <li>• Include any challenges or blockers you encountered</li>
          <li>• Note any special skills you used</li>
          <li>• Admins review submissions within 24 hours</li>
        </ul>
      </div>
    </div>
  );
}
