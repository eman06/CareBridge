'use client';

/**
 * Donations Page
 * 
 * Main donor interface for making donations and viewing donation history
 * - Donation form to submit new donations
 * - Recent donations list
 * - Donation statistics
 * 
 * @author Maaz & Umaima (CRUD/Export Logic & Auth UI)
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import { getDonationsByDonorEmail, getProjectNameById } from '@/app/lib/actions/donations';
import { Heart, TrendingUp, Award, ArrowRight } from 'lucide-react';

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

export default function DonationsPage() {
  const router = useRouter();
  const [recentDonations, setRecentDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalDonated, setTotalDonated] = useState(0);
  const [donationCount, setDonationCount] = useState(0);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Fetch recent donations
  const fetchRecentDonations = async (email: string) => {
    try {
      setLoading(true);
      setError('');

      console.log('Fetching donations for email:', email);
      const fetchedDonations = await getDonationsByDonorEmail(email);
      console.log('Fetched donations:', fetchedDonations);

      if (!fetchedDonations || fetchedDonations.length === 0) {
        console.log('No donations found for this email');
        setRecentDonations([]);
        setTotalDonated(0);
        setDonationCount(0);
        setLoading(false);
        return;
      }

      // Fetch project names for each donation (max 5)
      const donationsWithProjects = await Promise.all(
        fetchedDonations.slice(0, 5).map(async (donation: any) => {
          const projectName = await getProjectNameById(donation.projectId);
          // Handle both donatedAt and createdAt field names - backend may return timestamp or string
          const donationDate = donation.donatedAt || donation.createdAt || donation.date || new Date().toISOString();
          return {
            ...donation,
            projectName,
            donatedAt: new Date(donationDate),
            createdAt: new Date(donation.createdAt || donationDate),
          };
        })
      );

      console.log('Donations with projects:', donationsWithProjects);
      setRecentDonations(donationsWithProjects);

      // Calculate totals from ALL donations (not just recent 5)
      const total = fetchedDonations.reduce(
        (sum: number, d: any) => sum + (parseFloat(d.amount) || 0),
        0
      );
      console.log('Total donated:', total);
      setTotalDonated(total);
      setDonationCount(fetchedDonations.length);
    } catch (err) {
      console.error('Error fetching donations:', err);
      setError(
        err instanceof Error 
          ? err.message 
          : 'Failed to load donations. Make sure the backend is running at http://localhost:8081'
      );
      setRecentDonations([]);
      setTotalDonated(0);
      setDonationCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    if (!email) {
      router.push('/auth/login');
      return;
    }

    setUserEmail(email);
    fetchRecentDonations(email);
  }, [router]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
            <Heart className="w-10 h-10 text-red-500" />
            My Donations
          </h1>
          <p className="text-gray-600 mt-2">View your donation activity and make new contributions</p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => router.push('/donor/donate')}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              <Heart className="w-5 h-5" />
              Make a Donation
            </button>
            <button
              onClick={() => router.push('/donor/history')}
              className="inline-flex items-center gap-2 bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition"
            >
              <ArrowRight className="w-5 h-5" />
              View All Donations
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Stats */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stats Cards */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Donated</p>
                  <p className="text-3xl font-bold mt-1">${totalDonated.toFixed(2)}</p>
                </div>
                <TrendingUp className="w-10 h-10 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Donations Made</p>
                  <p className="text-3xl font-bold mt-1">{donationCount}</p>
                </div>
                <Award className="w-10 h-10 opacity-20" />
              </div>
            </div>
          </div>

          {/* Right Column: Recent Donations */}
          <div className="lg:col-span-3 bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Recent Donations
              </h2>
            </div>

            {error && (
              <div className="p-6 bg-red-50 border-b border-red-200">
                <p className="text-red-700 text-sm">
                  <strong>Error:</strong> {error}
                </p>
              </div>
            )}

            {loading ? (
              <div className="p-12 text-center">
                <div className="inline-block">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                </div>
                <p className="text-gray-600 mt-4 text-sm">Loading your donations...</p>
              </div>
            ) : recentDonations.length === 0 ? (
              <div className="p-12 text-center">
                <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 mb-6">
                  No donations yet. Start making a difference today!
                </p>
                <button
                  onClick={() => router.push('/donor/donate')}
                  className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
                >
                  <Heart className="w-5 h-5" />
                  Make Your First Donation
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {recentDonations.map((donation) => (
                  <div
                    key={donation.id}
                    className="p-6 hover:bg-gray-50 transition flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                          <Heart className="w-6 h-6 text-red-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            {donation.projectName || 'Unknown Project'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(donation.donatedAt).toLocaleDateString()} •{' '}
                            {donation.paymentMethod}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold text-lg text-green-600">
                        {donation.currency} {donation.amount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}

                {donationCount > 5 && (
                  <div className="p-6 bg-gray-50 text-center">
                    <button
                      onClick={() => router.push('/donor/history')}
                      className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition"
                    >
                      View all {donationCount} donations
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
