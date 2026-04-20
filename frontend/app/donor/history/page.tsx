'use client';

/**
 * Donor Donation History Page
 * 
 * Displays all donations made by the logged-in user
 * Shows: Date, Amount, Project, Payment Method
 * Includes: Impact Dashboard, Total Impact card, download receipt button
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import DonorImpactDashboard from '@/app/components/donor/DonorImpactDashboard';
import { getDonationsByDonorEmail, getProjectNameById } from '@/app/lib/actions/donations';
import { Heart, Download, Calendar, DollarSign, Zap } from 'lucide-react';

interface Donation {
  id: string;
  projectId: string;
  projectName?: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  description?: string;
  donatedAt: Date;
  createdAt: Date;
}

export default function DonationHistoryPage() {
  const router = useRouter();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalAmount, setTotalAmount] = useState(0);
  const [donationCount, setDonationCount] = useState(0);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        setLoading(true);
        const userEmail = localStorage.getItem('userEmail');

        if (!userEmail) {
          router.push('/auth/login');
          return;
        }

        // Fetch donations by email
        const fetchedDonations = await getDonationsByDonorEmail(userEmail);

        if (!fetchedDonations || fetchedDonations.length === 0) {
          setDonations([]);
          setTotalAmount(0);
          setDonationCount(0);
          setLoading(false);
          return;
        }

        // Fetch project names for each donation
        const donationsWithProjects = await Promise.all(
          fetchedDonations.map(async (donation: any) => {
            const projectName = await getProjectNameById(donation.projectId);
            // Handle both donatedAt and createdAt field names
            const donationDate = donation.donatedAt || donation.createdAt || new Date().toISOString();
            return {
              ...donation,
              projectName,
              donatedAt: new Date(donationDate),
              createdAt: new Date(donation.createdAt || donationDate),
            };
          })
        );

        setDonations(donationsWithProjects);

        // Calculate totals
        const total = donationsWithProjects.reduce(
          (sum: number, d: Donation) => sum + (parseFloat(d.amount as any) || 0),
          0
        );
        setTotalAmount(total);
        setDonationCount(donationsWithProjects.length);
      } catch (err) {
        console.error('Error fetching donations:', err);
        setError(
          err instanceof Error 
            ? err.message 
            : 'Failed to load donations. Make sure the backend is running at http://localhost:8081'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, [router]);

  const downloadReceipt = (donation: Donation) => {
    // Generate a simple text receipt
    const receipt = `
DONATION RECEIPT
================

Donation ID: ${donation.id}
Date: ${new Date(donation.donatedAt).toLocaleDateString()}
Amount: ${donation.currency} ${donation.amount.toFixed(2)}
Project: ${donation.projectName || 'Unknown'}
Payment Method: ${donation.paymentMethod}
Donor Name: ${donation.donorName}
Donor Email: ${donation.donorEmail}

Thank you for your generosity!
CareBridge - Making a difference together
    `.trim();

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(receipt));
    element.setAttribute('download', `Receipt_${donation.id}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
            <Heart className="w-10 h-10 text-red-500" />
            My Donations
          </h1>
          <p className="text-gray-600 mt-2">View and manage your donation history</p>
        </div>

        {/* Impact Dashboard Section */}
        <div className="mb-12">
          <DonorImpactDashboard showTitle={true} />
        </div>

        {/* Divider */}
        <div className="my-12 border-t-2 border-gray-200" />

        {/* Donation History Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Donation History</h2>
          <p className="text-gray-600 mb-6">Complete list of all your donations</p>
        </div>

        {/* Total Impact Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm font-medium">Total Donated</p>
                <p className="text-4xl font-bold mt-2">${totalAmount.toFixed(2)}</p>
              </div>
              <DollarSign className="w-12 h-12 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Number of Donations</p>
                <p className="text-4xl font-bold mt-2">{donationCount}</p>
              </div>
              <Zap className="w-12 h-12 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Average Donation</p>
                <p className="text-4xl font-bold mt-2">
                  ${donationCount > 0 ? (totalAmount / donationCount).toFixed(2) : '0.00'}
                </p>
              </div>
              <Heart className="w-12 h-12 opacity-20" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
              </div>
              <p className="text-gray-600 mt-4">Loading your donations...</p>
            </div>
          ) : error ? (
            <div className="p-8">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">
                  <strong>Error:</strong> {error}
                </p>
              </div>
            </div>
          ) : donations.length === 0 ? (
            <div className="p-8 text-center">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No donations yet</h3>
              <p className="text-gray-600">
                Start making a difference by donating to a project today!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      <Calendar className="inline w-4 h-4 mr-2" />
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Project
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Payment Method
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {donations.map((donation) => (
                    <tr key={donation.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(donation.donatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div className="font-medium">{donation.projectName}</div>
                        <div className="text-xs text-gray-500">ID: {donation.projectId}</div>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-green-600">
                        {donation.currency} {donation.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {donation.paymentMethod}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                            donation.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800'
                              : donation.status === 'PENDING'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {donation.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => downloadReceipt(donation)}
                          className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition"
                        >
                          <Download className="w-4 h-4" />
                          Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Tax Information Footer */}
        {donations.length > 0 && (
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <p className="text-sm text-blue-900">
              <strong>💡 Tax Information:</strong> CareBridge is a registered charitable
              organization (EIN: 12-3456789). Your donations are tax-deductible to the extent
              permitted by law. Please keep your receipts for tax purposes.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
