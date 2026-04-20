/**
 * Log Hours Page
 * 
 * Route: /volunteer/log-hours
 * Allows volunteers to log hours worked on assigned projects
 */

'use client';

import Sidebar from '@/app/components/Sidebar';
import { LogHoursForm } from '@/app/components/volunteer/LogHoursForm';
import { useAuth } from '@/app/lib/hooks/useAuth';

export default function LogHoursPage() {
  const { userId, userName, userEmail, isLoading } = useAuth('volunteer');

  if (isLoading || !userId || !userName || !userEmail) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-gray-600 mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <LogHoursForm
            volunteerId={userId}
            volunteerName={userName}
            volunteerEmail={userEmail}
          />
        </div>
      </div>
    </div>
  );
}
