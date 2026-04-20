/**
 * Volunteer Dashboard Page (Legacy Route)
 * 
 * DEPRECATED: This route is maintained for backward compatibility only.
 * Users are redirected to the canonical route: /profile
 * 
 * Route: /volunteer/dashboard → Redirects to: /profile
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function VolunteerDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to canonical route
    router.replace('/profile');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-gray-600 mt-4">Redirecting...</p>
      </div>
    </div>
  );
}
