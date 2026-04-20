"use client";

import { useEffect, useState } from "react";
import { isFirebaseReady } from "@/app/lib/firebase";

/**
 * Demo Mode Banner
 * Shows when Firebase is not configured (offline/demo mode)
 */
export default function DemoModeBanner() {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const firebaseReady = isFirebaseReady();
    setIsDemoMode(!firebaseReady);
  }, []);

  if (!isClient || !isDemoMode) return null;

  return (
    <div className="fixed top-0 left-0 right-0 bg-yellow-50 border-b border-yellow-200 px-4 py-3 shadow-sm z-50">
      <div className="max-w-7xl mx-auto flex items-start gap-3">
        <div className="flex-shrink-0 pt-0.5">
          <span className="text-xl">📱</span>
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-yellow-900">Demo Mode Active</h3>
          <p className="text-sm text-yellow-800 mt-1">
            Firebase is not configured. Your data is saved locally to your browser and will be lost if you clear your cache.
          </p>
          <div className="mt-2 space-y-1 text-xs text-yellow-800">
            <p>
              <strong>Test Account:</strong> admin@carebridge.org / any password
            </p>
            <p>
              <strong>To use real Firebase:</strong> Add your credentials to <code className="bg-yellow-100 px-1 rounded">.env.local</code> and restart the server
            </p>
            <p>
              See <a href="/FIREBASE_QUICK_FIX.md" target="_blank" className="underline hover:text-yellow-900">FIREBASE_QUICK_FIX.md</a> for setup instructions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
