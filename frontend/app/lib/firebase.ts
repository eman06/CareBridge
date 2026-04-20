/**
 * Firebase Configuration with Graceful Fallback
 * 
 * Initialize Firebase with Firestore for volunteer management
 * Falls back to mock/localStorage if Firebase credentials are missing
 */

import { initializeApp, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  connectFirestoreEmulator,
  Firestore,
} from 'firebase/firestore';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || '',
};

// Check if Firebase config is valid (has at least apiKey and projectId)
const isFirebaseConfigValid = () => {
  return (
    firebaseConfig.apiKey &&
    firebaseConfig.apiKey !== 'YOUR_API_KEY_HERE' &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId !== 'YOUR_PROJECT_ID_HERE'
  );
};

let db: Firestore | null = null;
let auth: Auth | null = null;
let app: FirebaseApp | null = null;
let firebaseInitialized = false;

export function initializeFirebase() {
  if (firebaseInitialized) {
    return { app, db, auth };
  }

  try {
    // Check if config is valid
    if (!isFirebaseConfigValid()) {
      console.warn(
        '⚠️ Firebase credentials are not configured. Using offline mode.\n' +
        'Data will be stored locally and won\'t sync to cloud.\n' +
        'To enable Firebase:\n' +
        '1. Create .env.local with Firebase credentials\n' +
        '2. Restart the development server\n' +
        'See FIREBASE_QUICK_FIX.md for instructions.'
      );
      firebaseInitialized = true;
      return { app: null, db: null, auth: null };
    }

    app = initializeApp(firebaseConfig);

    // Initialize Firestore
    db = getFirestore(app);

    // Initialize Auth
    auth = getAuth(app);

    // Enable emulator for local development (optional)
    // Uncomment if running Firebase emulator locally
    // if (process.env.NODE_ENV === 'development') {
    //   connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    //   connectFirestoreEmulator(db, 'localhost', 8080);
    // }

    firebaseInitialized = true;
    console.log('✅ Firebase initialized successfully');
    return { app, db, auth };
  } catch (error) {
    console.error('Firebase initialization error:', error);
    console.warn('⚠️ Firebase initialization failed. Using offline mode.');
    firebaseInitialized = true;
    return { app: null, db: null, auth: null };
  }
}

export function getFirestoreDb(): Firestore | null {
  if (!firebaseInitialized) {
    initializeFirebase();
  }
  return db;
}

export function getAuthInstance(): Auth | null {
  if (!firebaseInitialized) {
    initializeFirebase();
  }
  return auth;
}

export function isFirebaseReady(): boolean {
  if (!firebaseInitialized) {
    initializeFirebase();
  }
  return db !== null && auth !== null;
}

/**
 * Firestore Collections Schema
 * 
 * Collections:
 * - volunteers/
 *   - {volunteerId}
 *     - email, firstName, lastName, phoneNumber, profilePicture, bio, role
 *     - appliedTasks: [], approvedHours, pendingHours
 *     - createdAt, updatedAt
 * 
 * - tasks/
 *   - {taskId}
 *     - projectId, title, description, skillsRequired, status
 *     - volunteerCount, maxVolunteers, hoursRequired, priority
 *     - startDate, endDate, signedUpVolunteers: []
 *     - createdAt, updatedAt
 * 
 * - taskApplications/
 *   - {applicationId}
 *     - taskId, projectId, volunteerId, volunteerName, volunteerEmail
 *     - status (pending/approved/rejected/completed)
 *     - appliedAt, approvedAt, rejectionReason, completedAt, hoursContributed
 * 
 * - hourLogs/
 *   - {hourLogId}
 *     - volunteerId, volunteerName, volunteerEmail
 *     - projectId, projectTitle, taskId
 *     - hoursWorked, description, status (pending/approved/rejected)
 *     - loggedAt, approvedAt, approvedBy, rejectionReason, rejectedAt
 * 
 * - projects/
 *   - {projectId}
 *     - title, description, category, status
 *     - targetBudget, raisedAmount, totalImpact
 *     - startDate, endDate, createdAt, updatedAt
 */
