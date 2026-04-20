'use client';

/**
 * Admin Reports Page with PDF and Excel Generation
 * 
 * Features:
 * - Financial Summary
 * - Volunteer Impact Analysis
 * - Date Range Filtering
 * - PDF Download with branding
 * - Excel Export
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import { useAuth } from '@/app/lib/hooks/useAuth';
import { generatePDF, generateExcel, ReportData } from '@/app/lib/utils/reportGenerator';
import { getAllProjects } from '@/app/lib/actions/projects';
import { getAllVolunteers } from '@/app/lib/actions/volunteer';
import { getDonationsByDateRange } from '@/app/lib/actions/donations';
import { getFirestoreDb, isFirebaseReady } from '@/app/lib/firebase';
import { Download, FileText, FileSpreadsheet, Calendar } from 'lucide-react';

export default function AdminReportsPage() {
  const router = useRouter();
  const { userId, isLoading: authLoading } = useAuth('admin');
  
  const [startDate, setStartDate] = useState<string>(
    new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const [loading, setLoading] = useState(true);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [generatingExcel, setGeneratingExcel] = useState(false);
  const [error, setError] = useState('');

  // Report data state
  const [donations, setDonations] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalDonations: 0,
    donationCount: 0,
    avgDonation: 0,
    totalVolunteerHours: 0,
    activeVolunteers: 0,
  });

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role !== 'admin') {
      router.push('/auth/login');
    }
  }, [router]);

  // Fetch report data
  useEffect(() => {
    if (authLoading || !userId) return;

    const fetchReportData = async () => {
      try {
        setLoading(true);
        setError('');

        if (!isFirebaseReady()) {
          throw new Error('Firebase is not initialized');
        }

        const db = getFirestoreDb();
        if (!db) {
          throw new Error('Database connection failed');
        }

        // Fetch donations
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        const donationsData = await getDonationsByDateRange(start, end);

        // Fetch volunteers
        const volunteersData = await getAllVolunteers();

        // Fetch projects
        const projectsData = await getAllProjects();

        setDonations(donationsData);
        setVolunteers(volunteersData);
        setProjects(projectsData);

        // Calculate stats
        const totalDonations = donationsData.reduce((sum: number, d: any) => sum + (d.amount || 0), 0);
        const totalVolunteerHours = volunteersData.reduce((sum: number, v: any) => sum + (v.approvedHours || 0), 0);
        const activeVolunteers = volunteersData.filter((v: any) => v.approvedHours > 0).length;

        setStats({
          totalDonations,
          donationCount: donationsData.length,
          avgDonation: donationsData.length > 0 ? totalDonations / donationsData.length : 0,
          totalVolunteerHours,
          activeVolunteers,
        });
      } catch (err) {
        console.error('Error fetching report data:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch report data');
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [authLoading, userId, startDate, endDate]);

  const handleGeneratePDF = async () => {
    setGeneratingPDF(true);
    try {
      const reportData: ReportData = {
        donations,
        volunteers,
        projects,
        dateRange: {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        },
      };
      generatePDF(reportData);
    } catch (err) {
      console.error('Error generating PDF:', err);
      setError('Failed to generate PDF');
    } finally {
      setGeneratingPDF(false);
    }
  };

  const handleGenerateExcel = async () => {
    setGeneratingExcel(true);
    try {
      const reportData: ReportData = {
        donations,
        volunteers,
        projects,
        dateRange: {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        },
      };
      generateExcel(reportData);
    } catch (err) {
      console.error('Error generating Excel:', err);
      setError('Failed to generate Excel');
    } finally {
      setGeneratingExcel(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 overflow-auto flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="text-gray-600 mt-4">Loading report data...</p>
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
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900">📊 Report Generation</h1>
            <p className="text-gray-600 mt-2">Generate comprehensive reports on donations and volunteer impact</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              ⚠️ {error}
            </div>
          )}

          {/* Date Range Filter */}
          <div className="mb-8 bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar size={20} className="text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-900">Date Range Filter</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    const now = new Date();
                    setEndDate(now.toISOString().split('T')[0]);
                    setStartDate(new Date(now.setDate(now.getDate() - 30)).toISOString().split('T')[0]);
                  }}
                  className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition"
                >
                  Last 30 Days
                </button>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-600">
              <p className="text-gray-500 text-sm font-medium">Total Donations</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                ${stats.totalDonations.toFixed(2)}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
              <p className="text-gray-500 text-sm font-medium">Donation Count</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {stats.donationCount}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-600">
              <p className="text-gray-500 text-sm font-medium">Average Donation</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                ${stats.avgDonation.toFixed(2)}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-600">
              <p className="text-gray-500 text-sm font-medium">Total Volunteer Hours</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                {stats.totalVolunteerHours}h
              </p>
            </div>
          </div>

          {/* Download Buttons */}
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Export Reports</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={handleGeneratePDF}
                disabled={generatingPDF || loading}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {generatingPDF ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <FileText size={20} />
                    Download PDF Report
                  </>
                )}
              </button>

              <button
                onClick={handleGenerateExcel}
                disabled={generatingExcel || loading}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {generatingExcel ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Generating Excel...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet size={20} />
                    Export to Excel
                  </>
                )}
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-3">
              📥 Reports include financial summary, project budget utilization, volunteer impact analysis, and detailed donor/volunteer data.
            </p>
          </div>

          {/* Volunteer Impact Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Active Volunteers */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Volunteers</h3>
              <p className="text-4xl font-bold text-indigo-600">{stats.activeVolunteers}</p>
              <p className="text-sm text-gray-500 mt-2">Out of {volunteers.length} total volunteers</p>
            </div>

            {/* Top Projects */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Projects by Impact</h3>
              <div className="space-y-2">
                {projects
                  .sort((a, b) => b.totalImpact - a.totalImpact)
                  .slice(0, 3)
                  .map(p => (
                    <div key={p.id} className="flex justify-between items-center text-sm">
                      <span className="text-gray-700 font-medium">{p.title}</span>
                      <span className="text-indigo-600 font-semibold">{p.totalImpact}h</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
