'use client';

/**
 * Donor Impact Dashboard Component
 * 
 * Main component for displaying a donor's impact across all projects
 * Shows:
 * - Summary stats (total contributed, projects supported, donations made)
 * - Grid of ProjectImpactCards for each project the donor has supported
 * - Loading and error states
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, TrendingUp, Gift, Zap } from 'lucide-react';
import ProjectImpactCard from './ProjectImpactCard';
import { getDonorImpactWithProjects } from '@/app/lib/actions/donations';

interface ImpactProject {
  projectId: string;
  totalContribution: number;
  donationCount: number;
  lastDonatedAt: string;
  project: {
    id: string;
    title: string;
    description: string;
    targetBudget: number;
    raisedAmount: number;
    category: string;
  };
  progressPercentage: number;
}

interface DonorImpactDashboardProps {
  userEmail?: string;
  onProjectClick?: (projectId: string) => void;
  showTitle?: boolean;
}

export default function DonorImpactDashboard({
  userEmail: propEmail,
  onProjectClick,
  showTitle = true,
}: DonorImpactDashboardProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<ImpactProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totals, setTotals] = useState({
    totalContributed: 0,
    projectsSupported: 0,
    totalDonations: 0,
  });

  useEffect(() => {
    const fetchImpactData = async () => {
      try {
        setLoading(true);
        setError('');

        // Get user email from prop or localStorage
        const userEmail = propEmail || localStorage.getItem('userEmail');

        if (!userEmail) {
          setError('User email not found. Please log in.');
          router.push('/auth/login');
          return;
        }

        // Fetch impact data grouped by project
        const impactData = await getDonorImpactWithProjects(userEmail);
        setProjects(impactData);

        // Calculate totals
        const totalContributed = impactData.reduce(
          (sum, p) => sum + p.totalContribution,
          0
        );
        const totalDonations = impactData.reduce(
          (sum, p) => sum + p.donationCount,
          0
        );

        setTotals({
          totalContributed,
          projectsSupported: impactData.length,
          totalDonations,
        });
      } catch (err) {
        console.error('Error fetching impact data:', err);
        setError('Failed to load your impact data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchImpactData();
  }, [propEmail, router]);

  const handleProjectClick = (projectId: string) => {
    if (onProjectClick) {
      onProjectClick(projectId);
    } else {
      // Default: navigate to project details page
      router.push(`/projects/${projectId}`);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      {showTitle && (
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Heart className="w-8 h-8 text-red-500" />
            Your Impact
          </h2>
          <p className="text-gray-600 mt-2">
            See the difference your donations are making across projects
          </p>
        </div>
      )}

      {/* Summary Stats */}
      {!loading && projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Contributed */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-5 h-5 text-purple-600" />
              <span className="text-xs font-semibold text-gray-600 uppercase">
                Total Contributed
              </span>
            </div>
            <div className="text-3xl font-bold text-purple-700">
              {formatCurrency(totals.totalContributed)}
            </div>
          </div>

          {/* Projects Supported */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-5 h-5 text-blue-600" />
              <span className="text-xs font-semibold text-gray-600 uppercase">
                Projects Supported
              </span>
            </div>
            <div className="text-3xl font-bold text-blue-700">
              {totals.projectsSupported}
            </div>
          </div>

          {/* Total Donations */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span className="text-xs font-semibold text-gray-600 uppercase">
                Total Gifts
              </span>
            </div>
            <div className="text-3xl font-bold text-green-700">
              {totals.totalDonations}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="space-y-4">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
            <p className="text-gray-600 text-center">Loading your impact data...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && projects.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <Zap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            No donations yet
          </h3>
          <p className="text-gray-600">
            Start making a difference by donating to a project today!
          </p>
        </div>
      )}

      {/* Projects Grid */}
      {!loading && projects.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Projects You've Supported
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((item) => (
              <ProjectImpactCard
                key={item.projectId}
                projectId={item.projectId}
                projectTitle={item.project.title}
                projectDescription={item.project.description}
                projectCategory={item.project.category}
                donorContribution={item.totalContribution}
                donationCount={item.donationCount}
                targetBudget={item.project.targetBudget}
                raisedAmount={item.project.raisedAmount}
                progressPercentage={item.progressPercentage}
                lastDonatedAt={item.lastDonatedAt}
                onViewDetails={handleProjectClick}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
