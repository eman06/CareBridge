'use client';

/**
 * Regulatory Compliance Dashboard
 * 
 * Restricted access dashboard (Admin/Regulatory only) for system auditing
 * Displays financial integrity, volunteer compliance, and audit logs
 * All data is read-only for data integrity
 * 
 * Access: POST /regulatory/dashboard (admin or regulatory roles only)
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import {
  FileText,
  TrendingUp,
  Users,
  AlertCircle,
  Download,
  Lock,
  CheckCircle,
  Clock,
  DollarSign,
  BarChart3,
} from 'lucide-react';
import {
  getAuditLogDonations,
  getFinancialIntegritySummary,
  getVolunteerComplianceStats,
  type AuditLogEntry,
} from '@/app/lib/actions/regulatory';
import { generateAuditReportPDF } from '@/app/lib/utils/auditPdfExport';

interface FinancialSummary {
  totalDonations: number;
  totalProjects: number;
  totalBudget: number;
  averageDonation: number;
  totalDonationCount: number;
  auditDate: Date;
}

interface ComplianceSummary {
  totalVerifiedHours: number;
  totalPendingHours: number;
  totalApprovedLogs: number;
  totalPendingLogs: number;
  totalVolunteers: number;
  complianceRate: number;
}

export default function RegulatoryDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary | null>(null);
  const [complianceSummary, setComplianceSummary] = useState<ComplianceSummary | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        // Check user role from localStorage
        const userRole = localStorage.getItem('userRole');
        const userEmail = localStorage.getItem('userEmail');

        // Only allow admin and regulatory roles
        if (userRole !== 'admin' && userRole !== 'regulatory') {
          router.push('/dashboard');
          return;
        }

        if (!userEmail) {
          router.push('/auth/login');
          return;
        }

        setAuthorized(true);

        // Fetch all required data
        const [logs, financial, compliance] = await Promise.all([
          getAuditLogDonations(),
          getFinancialIntegritySummary(),
          getVolunteerComplianceStats(),
        ]);

        setAuditLogs(logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
        setFinancialSummary(financial);
        setComplianceSummary(compliance);
      } catch (error) {
        console.error('Error loading regulatory dashboard:', error);
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, [router]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleExportAudit = async () => {
    if (!financialSummary || !complianceSummary) return;

    try {
      setExporting(true);

      const auditData = {
        auditDate: new Date(),
        generatedBy: localStorage.getItem('userEmail') || 'System Admin',
        totalDonations: financialSummary.totalDonations,
        totalDonationCount: financialSummary.totalDonationCount,
        totalBudget: financialSummary.totalBudget,
        averageDonation: financialSummary.averageDonation,
        verifiedHours: complianceSummary.totalVerifiedHours,
        pendingHours: complianceSummary.totalPendingHours,
        volunteerCount: complianceSummary.totalVolunteers,
        complianceRate: complianceSummary.complianceRate,
        auditLogs: auditLogs.slice(0, 50).map((log) => ({
          date: log.timestamp.toLocaleDateString(),
          description: log.description,
          amount: log.amount ? `$${log.amount.toFixed(2)}` : 'N/A',
          status: log.type,
        })),
      };

      generateAuditReportPDF(auditData, 'CareBridge_Official_Audit_Report');
    } catch (error) {
      console.error('Error exporting audit report:', error);
      alert('Failed to export audit report. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  if (!authorized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="text-center">
          <Lock className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="text-gray-600 mt-2">
            You do not have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
            <BarChart3 className="w-10 h-10 text-blue-600" />
            Regulatory Compliance Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Official audit and compliance reporting for CareBridge
          </p>
        </div>

        {/* Access Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8 flex items-start gap-3">
          <Lock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-900">
              Restricted Access Dashboard
            </p>
            <p className="text-sm text-blue-700 mt-1">
              This dashboard is read-only. All data displayed is for audit and compliance purposes only.
              No modifications can be made from this view.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="space-y-4">
              <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
              <p className="text-gray-600 text-center">Loading compliance data...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Export Button */}
            <div className="flex justify-end">
              <button
                onClick={handleExportAudit}
                disabled={exporting}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors font-medium"
              >
                <Download className="w-5 h-5" />
                {exporting ? 'Generating PDF...' : 'Export Official Audit Report (PDF)'}
              </button>
            </div>

            {/* Financial Integrity Section */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-green-600" />
                Financial Integrity Summary
              </h2>

              {financialSummary && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                    <p className="text-sm font-medium text-gray-600">Total Donations Received</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">
                      {formatCurrency(financialSummary.totalDonations)}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {financialSummary.totalDonationCount} transactions
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                    <p className="text-sm font-medium text-gray-600">Total Project Budgets</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                      {formatCurrency(financialSummary.totalBudget)}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {financialSummary.totalProjects} active projects
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                    <p className="text-sm font-medium text-gray-600">Funding Coverage</p>
                    <p className="text-3xl font-bold text-amber-600 mt-2">
                      {financialSummary.totalBudget > 0
                        ? (
                            (financialSummary.totalDonations /
                              financialSummary.totalBudget) *
                            100
                          ).toFixed(1)
                        : 0}
                      %
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Avg: {formatCurrency(financialSummary.averageDonation)} per donation
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Volunteer Compliance Section */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-600" />
                Volunteer Compliance Summary
              </h2>

              {complianceSummary && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Verified Hours</p>
                        <p className="text-2xl font-bold text-green-600 mt-2">
                          {complianceSummary.totalVerifiedHours.toFixed(1)}
                        </p>
                      </div>
                      <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Pending Hours</p>
                        <p className="text-2xl font-bold text-amber-600 mt-2">
                          {complianceSummary.totalPendingHours.toFixed(1)}
                        </p>
                      </div>
                      <Clock className="w-8 h-8 text-amber-400" />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Active Volunteers</p>
                        <p className="text-2xl font-bold text-blue-600 mt-2">
                          {complianceSummary.totalVolunteers}
                        </p>
                      </div>
                      <Users className="w-8 h-8 text-blue-400" />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Compliance Rate</p>
                        <p className="text-2xl font-bold text-purple-600 mt-2">
                          {complianceSummary.complianceRate.toFixed(1)}%
                        </p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-purple-400" />
                    </div>
                  </div>
                </div>
              )}

              {/* Compliance Details Table */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Compliance Details</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left font-semibold text-gray-700">Metric</th>
                        <th className="px-6 py-3 text-right font-semibold text-gray-700">
                          Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-3 text-gray-700">Approved Hour Logs</td>
                        <td className="px-6 py-3 text-right font-medium text-green-600">
                          {complianceSummary?.totalApprovedLogs || 0}
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-3 text-gray-700">Pending Hour Logs</td>
                        <td className="px-6 py-3 text-right font-medium text-amber-600">
                          {complianceSummary?.totalPendingLogs || 0}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Audit Log Section */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-6 h-6 text-purple-600" />
                Audit Log (Read-Only)
              </h2>

              {auditLogs.length === 0 ? (
                <div className="bg-white rounded-lg p-8 border border-gray-200 text-center">
                  <p className="text-gray-600">No audit records found</p>
                </div>
              ) : (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-3 text-left font-semibold text-gray-700">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-700">
                            Description
                          </th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-700">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-700">
                            Type
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {auditLogs.slice(0, 50).map((log) => (
                          <tr key={log.id} className="hover:bg-gray-50">
                            <td className="px-6 py-3 text-gray-900">
                              {log.timestamp.toLocaleDateString()} {log.timestamp.toLocaleTimeString()}
                            </td>
                            <td className="px-6 py-3 text-gray-700 max-w-md truncate">
                              {log.description}
                            </td>
                            <td className="px-6 py-3 text-gray-900 font-medium">
                              {log.amount ? `$${log.amount.toFixed(2)}` : 'N/A'}
                            </td>
                            <td className="px-6 py-3">
                              <span
                                className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                                  log.type === 'donation'
                                    ? 'bg-green-100 text-green-800'
                                    : log.type === 'hour_log'
                                      ? 'bg-blue-100 text-blue-800'
                                      : 'bg-gray-100 text-gray-800'
                                }`}
                              >
                                {log.type}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {auditLogs.length > 50 && (
                    <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-center text-xs text-gray-600">
                      Showing 50 of {auditLogs.length} records (export PDF to see all)
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Data Integrity Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-yellow-900">
                  Data Integrity Certified
                </p>
                <p className="text-sm text-yellow-700 mt-1">
                  All data on this dashboard is read-only and certified for audit compliance.
                  Generated PDF exports include digital verification watermarks.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
