'use client';

/**
 * Make a Donation Page
 * 
 * Full page for donors to submit donations
 * Includes sidebar navigation and donation form
 */

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Sidebar from '@/app/components/Sidebar';
import DonationForm from '@/app/components/DonationForm';
import { Heart } from 'lucide-react';

export default function MakeDonationPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('authToken');
    if (!token) {
      router.push('/auth/login');
      return;
    }
    setIsAuthenticated(true);
  }, [router]);

  if (!isAuthenticated) {
    return null;
  }

  const handleDonationSuccess = () => {
    // Redirect to donations page after successful donation
    setTimeout(() => {
      router.push('/donations');
    }, 2000);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
            <Heart className="w-10 h-10 text-red-500" />
            Make a Donation
          </h1>
          <p className="text-gray-600 mt-2">
            Your generous contribution helps us make a real difference in the community
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Donation Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <DonationForm onSuccess={handleDonationSuccess} />
            </div>
          </div>

          {/* Right Column: Information Cards */}
          <div className="lg:col-span-2 space-y-6">
            {/* How It Works */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">🎯</span>
                How Your Donation Works
              </h2>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Fill Out the Form</h3>
                    <p className="text-gray-600 text-sm mt-1">
                      Provide your details and choose the project you want to support
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Submit Your Donation</h3>
                    <p className="text-gray-600 text-sm mt-1">
                      Click "Donate Now" to process your contribution
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Receive Confirmation</h3>
                    <p className="text-gray-600 text-sm mt-1">
                      Get a receipt email and see your donation in your history
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Impact Information */}
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">💪</span>
                Your Impact
              </h2>
              <ul className="space-y-3 text-indigo-900">
                <li className="flex items-start gap-3">
                  <span className="text-lg">✓</span>
                  <span>
                    <strong>Tax Deductible:</strong> CareBridge is a registered charitable
                    organization. Your donations are tax-deductible.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-lg">✓</span>
                  <span>
                    <strong>Direct Support:</strong> 100% of donations go directly to our
                    projects and the communities we serve.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-lg">✓</span>
                  <span>
                    <strong>Transparency:</strong> View your donation history and impact
                    anytime in "My Donations" section.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-lg">✓</span>
                  <span>
                    <strong>Email Receipt:</strong> Automatic receipt for your records and
                    tax filing.
                  </span>
                </li>
              </ul>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">💳</span>
                Supported Payment Methods
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-3xl mb-2">🎫</span>
                  <p className="font-semibold text-gray-900 text-center">Credit Card</p>
                  <p className="text-xs text-gray-600 text-center mt-1">
                    Visa, Mastercard, Amex
                  </p>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-3xl mb-2">🏦</span>
                  <p className="font-semibold text-gray-900 text-center">Bank Transfer</p>
                  <p className="text-xs text-gray-600 text-center mt-1">
                    Direct to our account
                  </p>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-3xl mb-2">💵</span>
                  <p className="font-semibold text-gray-900 text-center">Cash</p>
                  <p className="text-xs text-gray-600 text-center mt-1">
                    In-person donation
                  </p>
                </div>
              </div>
            </div>

            {/* FAQ */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">❓</span>
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                <details className="group">
                  <summary className="font-semibold text-gray-900 cursor-pointer hover:text-indigo-600">
                    Is my donation secure?
                  </summary>
                  <p className="text-gray-600 text-sm mt-2">
                    Yes, we use industry-standard encryption to protect your payment information.
                    All transactions are processed securely.
                  </p>
                </details>
                <details className="group">
                  <summary className="font-semibold text-gray-900 cursor-pointer hover:text-indigo-600">
                    Can I get a tax receipt?
                  </summary>
                  <p className="text-gray-600 text-sm mt-2">
                    Absolutely! You'll receive an email receipt immediately after your donation.
                    Keep it for your tax records.
                  </p>
                </details>
                <details className="group">
                  <summary className="font-semibold text-gray-900 cursor-pointer hover:text-indigo-600">
                    Can I donate anonymously?
                  </summary>
                  <p className="text-gray-600 text-sm mt-2">
                    You can use any name you'd like in the donation form. Your privacy is important
                    to us.
                  </p>
                </details>
                <details className="group">
                  <summary className="font-semibold text-gray-900 cursor-pointer hover:text-indigo-600">
                    How do I track my donations?
                  </summary>
                  <p className="text-gray-600 text-sm mt-2">
                    Visit "My Donations" in the sidebar to see all your donations, dates, amounts,
                    and which projects they supported.
                  </p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
