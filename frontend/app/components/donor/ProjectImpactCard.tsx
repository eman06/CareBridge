'use client';

/**
 * Project Impact Card Component
 * 
 * Displays a card showing a donor's contribution to a specific project
 * Includes: Project title, thumbnail, contribution amount, progress bar
 * 
 * Props:
 * - projectId: ID of the project
 * - projectTitle: Title of the project
 * - projectDescription: Brief description of the project
 * - projectCategory: Category/type of project
 * - donorContribution: Total amount this donor has contributed
 * - donationCount: Number of donations made to this project
 * - targetBudget: Project's target budget goal
 * - raisedAmount: Total amount raised for the project
 * - progressPercentage: Calculated progress percentage (0-100)
 * - lastDonatedAt: ISO date string of last donation
 * - onViewDetails?: Callback when card is clicked
 */

import { DollarSign, TrendingUp, Calendar, Gift } from 'lucide-react';
import { useState } from 'react';

interface ProjectImpactCardProps {
  projectId: string;
  projectTitle: string;
  projectDescription?: string;
  projectCategory?: string;
  donorContribution: number;
  donationCount: number;
  targetBudget: number;
  raisedAmount: number;
  progressPercentage: number;
  lastDonatedAt: string;
  onViewDetails?: (projectId: string) => void;
}

export default function ProjectImpactCard({
  projectId,
  projectTitle,
  projectDescription = '',
  projectCategory = 'General',
  donorContribution,
  donationCount,
  targetBudget,
  raisedAmount,
  progressPercentage,
  lastDonatedAt,
  onViewDetails,
}: ProjectImpactCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  // Handle safe progress bar calculation
  const safeProgress = Math.min(100, Math.max(0, progressPercentage || 0));

  // Determine progress color based on percentage
  const getProgressColor = () => {
    if (safeProgress >= 100) return 'bg-green-500';
    if (safeProgress >= 75) return 'bg-blue-500';
    if (safeProgress >= 50) return 'bg-amber-500';
    return 'bg-orange-500';
  };

  return (
    <div
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden cursor-pointer border border-gray-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onViewDetails?.(projectId)}
    >
      {/* Header with Project Title and Category Badge */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border-b border-gray-200">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 line-clamp-2">
              {projectTitle}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {projectCategory}
            </p>
          </div>
          <div className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium whitespace-nowrap">
            {donationCount} gift{donationCount !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Project Description */}
      {projectDescription && (
        <div className="px-4 py-2 border-b border-gray-100">
          <p className="text-sm text-gray-600 line-clamp-2">
            {projectDescription}
          </p>
        </div>
      )}

      {/* Main Content */}
      <div className="p-4 space-y-4">
        {/* Your Contribution */}
        <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
          <div className="flex items-center gap-2 mb-1">
            <Gift className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-semibold text-gray-600 uppercase">
              Your Contribution
            </span>
          </div>
          <div className="text-2xl font-bold text-purple-700">
            {formatCurrency(donorContribution)}
          </div>
        </div>

        {/* Project Progress Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-semibold text-gray-600 uppercase">
                Project Progress
              </span>
            </div>
            <span className="text-xs font-bold text-gray-700">
              {safeProgress.toFixed(0)}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full ${getProgressColor()} transition-all duration-500 ease-out`}
              style={{ width: `${safeProgress}%` }}
            />
          </div>

          {/* Budget Details */}
          <div className="flex justify-between text-xs text-gray-600 mt-2">
            <span>
              {formatCurrency(raisedAmount)} raised
            </span>
            <span>
              {formatCurrency(targetBudget || 0)} goal
            </span>
          </div>
        </div>

        {/* Last Donation Date */}
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-xs text-gray-500">
            Last donation: <span className="font-medium">{formatDate(lastDonatedAt)}</span>
          </span>
        </div>
      </div>

      {/* Footer - Click to View */}
      <div
        className={`px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between transition-colors ${
          isHovered ? 'bg-blue-50' : ''
        }`}
      >
        <span className={`text-sm font-medium transition-colors ${
          isHovered ? 'text-blue-600' : 'text-gray-600'
        }`}>
          View Project Details
        </span>
        <span className={`text-lg transition-transform ${
          isHovered ? 'translate-x-1' : ''
        }`}>
          →
        </span>
      </div>
    </div>
  );
}
