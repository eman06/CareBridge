'use client';

/**
 * Donor Impact Tracking Page
 * 
 * Dedicated page for viewing detailed project impact
 * Shows aggregated donations by project with progress tracking
 */

import Sidebar from '@/app/components/Sidebar';
import DonorImpactDashboard from '@/app/components/donor/DonorImpactDashboard';

export default function DonorImpactPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        <DonorImpactDashboard showTitle={true} />
      </main>
    </div>
  );
}
