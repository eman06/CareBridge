'use client';

/**
 * Volunteer Availability Management
 * 
 * Features:
 * - 7-day schedule grid (Mon-Sun)
 * - Three shift options per day (Morning, Afternoon, Evening)
 * - Toggle availability for shifts
 * - Save to Firestore
 * - Recurring schedule option
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import { useAuth } from '@/app/lib/hooks/useAuth';
import { getFirestoreDb, isFirebaseReady } from '@/app/lib/firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface Shift {
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
}

interface Schedule {
  [key: string]: Shift;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function AvailabilityManagementPage() {
  const router = useRouter();
  const { userId, isLoading: authLoading } = useAuth('volunteer');

  const [schedule, setSchedule] = useState<Schedule>(
    DAYS.reduce((acc, day) => ({
      ...acc,
      [day]: { morning: false, afternoon: false, evening: false },
    }), {})
  );

  const [recurring, setRecurring] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role !== 'volunteer') {
      router.push('/auth/login');
    }
  }, [router]);

  // Fetch existing availability
  useEffect(() => {
    if (authLoading) return;

    const fetchAvailability = async () => {
      try {
        setLoading(true);

        if (!isFirebaseReady()) {
          throw new Error('Firebase is not initialized');
        }

        const db = getFirestoreDb();
        if (!db) {
          throw new Error('Database connection failed');
        }

        const userEmail = localStorage.getItem('userEmail');
        if (!userEmail) {
          throw new Error('User email not found');
        }

        const userRef = doc(db, 'users', userEmail);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists() && userSnap.data().availability) {
          const availability = userSnap.data().availability;
          setSchedule(availability.schedule || schedule);
          setRecurring(availability.recurring || false);
        }
      } catch (err) {
        console.error('Error fetching availability:', err);
        setError(err instanceof Error ? err.message : 'Failed to load availability');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [authLoading]);

  const handleToggleShift = (day: string, shift: 'morning' | 'afternoon' | 'evening') => {
    setSchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [shift]: !prev[day][shift],
      },
    }));
    setSuccess(''); // Clear success message when user makes changes
  };

  const handleSaveSchedule = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      if (!isFirebaseReady()) {
        throw new Error('Firebase is not initialized');
      }

      const db = getFirestoreDb();
      if (!db) {
        throw new Error('Database connection failed');
      }

      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) {
        throw new Error('User email not found');
      }

      const userRef = doc(db, 'users', userEmail);
      
      await updateDoc(userRef, {
        availability: {
          schedule,
          recurring,
          updatedAt: serverTimestamp(),
        },
      });

      setSuccess('✅ Availability schedule saved successfully!');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      console.error('Error saving availability:', err);
      setError(err instanceof Error ? err.message : 'Failed to save availability');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectAll = (shift: 'morning' | 'afternoon' | 'evening') => {
    setSchedule(prev => ({
      ...prev,
      ...DAYS.reduce((acc, day) => ({
        ...acc,
        [day]: {
          ...prev[day],
          [shift]: true,
        },
      }), {}),
    }));
  };

  const handleClearAll = () => {
    setSchedule(
      DAYS.reduce((acc, day) => ({
        ...acc,
        [day]: { morning: false, afternoon: false, evening: false },
      }), {})
    );
  };

  if (authLoading || loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 overflow-auto flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="text-gray-600 mt-4">Loading your availability...</p>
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
            <h1 className="text-4xl font-bold text-gray-900">⏰ Availability Management</h1>
            <p className="text-gray-600 mt-2">Set your weekly volunteer schedule and shift preferences</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center gap-2">
              <CheckCircle2 size={20} />
              {success}
            </div>
          )}

          {/* Controls */}
          <div className="mb-8 bg-white rounded-lg shadow p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recurring}
                    onChange={e => setRecurring(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-gray-700 font-medium">
                    This is my permanent weekly schedule
                  </span>
                </label>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleClearAll}
                  className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-medium transition"
                >
                  Clear All
                </button>
                <button
                  onClick={handleSelectAll.bind(null, 'morning')}
                  className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg font-medium transition"
                >
                  Select All Mornings
                </button>
              </div>
            </div>
          </div>

          {/* Schedule Grid */}
          <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* Header */}
                <thead className="bg-indigo-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Day</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Morning (8AM-12PM)</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Afternoon (12PM-4PM)</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Evening (4PM-8PM)</th>
                  </tr>
                </thead>

                {/* Body */}
                <tbody className="divide-y divide-gray-200">
                  {DAYS.map(day => (
                    <tr key={day} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium text-gray-900">{day}</td>

                      {/* Morning */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleToggleShift(day, 'morning')}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            schedule[day].morning
                              ? 'bg-green-600'
                              : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              schedule[day].morning ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Afternoon */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleToggleShift(day, 'afternoon')}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            schedule[day].afternoon
                              ? 'bg-blue-600'
                              : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              schedule[day].afternoon ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Evening */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleToggleShift(day, 'evening')}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            schedule[day].evening
                              ? 'bg-purple-600'
                              : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              schedule[day].evening ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-3 font-semibold">Legend:</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-600"></div>
                  <span className="text-sm text-gray-700">Morning Shift Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-600"></div>
                  <span className="text-sm text-gray-700">Afternoon Shift Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-purple-600"></div>
                  <span className="text-sm text-gray-700">Evening Shift Available</span>
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-600">
              <p className="text-gray-500 text-sm font-medium">Total Available Shifts</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {Object.values(schedule).reduce(
                  (sum, day) => sum + (day.morning ? 1 : 0) + (day.afternoon ? 1 : 0) + (day.evening ? 1 : 0),
                  0
                )}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
              <p className="text-gray-500 text-sm font-medium">Available Days</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {Object.values(schedule).filter(day => day.morning || day.afternoon || day.evening).length}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-600">
              <p className="text-gray-500 text-sm font-medium">Schedule Type</p>
              <p className="text-lg font-bold text-purple-600 mt-2">
                {recurring ? 'Recurring' : 'Flexible'}
              </p>
            </div>
          </div>

          {/* Save Button */}
          <div className="bg-white rounded-lg shadow p-6">
            <button
              onClick={handleSaveSchedule}
              disabled={saving}
              className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Clock size={20} />
                  Save Availability Schedule
                </>
              )}
            </button>
            <p className="text-sm text-gray-500 mt-4 text-center">
              💡 Your availability helps us match you with tasks that fit your schedule. Update this regularly to ensure accurate matching.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
