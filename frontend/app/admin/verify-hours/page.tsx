/**
 * Admin Verify Hours Page (Legacy Route)
 * 
 * DEPRECATED: This route is maintained for backward compatibility only.
 * Users are redirected to the canonical route: /admin/verify
 * 
 * Route: /admin/verify-hours → Redirects to: /admin/verify
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminVerifyHoursPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to canonical route
    router.replace('/admin/verify');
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
