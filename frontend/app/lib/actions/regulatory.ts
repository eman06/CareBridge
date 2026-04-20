'use server';

/**
 * Regulatory Dashboard Data Fetchers
 * 
 * Server-side functions to fetch compliance, financial, and volunteer data
 * All data is read-only for auditing purposes
 */

import {
  collection,
  getDocs,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { getFirestoreDb } from '@/app/lib/firebase';

/**
 * Audit Log Entry for display
 */
export interface AuditLogEntry {
  id: string;
  type: 'donation' | 'hour_log' | 'project_update' | 'user_action';
  description: string;
  amount?: number;
  donorId?: string;
  projectId?: string;
  timestamp: Date;
  details: Record<string, any>;
}

/**
 * Fetch all donations for audit log
 */
export async function getAuditLogDonations(): Promise<AuditLogEntry[]> {
  try {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
    
    const response = await fetch(`${API_BASE_URL}/donations`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.warn('Failed to fetch donations from backend');
      return [];
    }

    const result = await response.json();
    const donations = result.data || result || [];

    return donations.map((d: any) => ({
      id: d.id,
      type: 'donation',
      description: `Donation of ${d.currency} ${d.amount} to project ${d.projectId}`,
      amount: d.amount,
      donorId: d.donorEmail,
      projectId: d.projectId,
      timestamp: new Date(d.createdAt || d.donatedAt || new Date()),
      details: {
        donorName: d.donorName,
        donorEmail: d.donorEmail,
        paymentMethod: d.paymentMethod,
        status: d.status,
      },
    }));
  } catch (error) {
    console.error('Error fetching audit log donations:', error);
    return [];
  }
}

/**
 * Fetch all hour logs for audit compliance
 */
export async function getAuditLogHourLogs(): Promise<AuditLogEntry[]> {
  try {
    const db = getFirestoreDb();
    if (!db) return [];

    const hoursRef = collection(db, 'hourLogs');
    const q = query(hoursRef, orderBy('loggedAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      type: 'hour_log',
      description: `${doc.data().volunteerName} logged ${doc.data().hoursWorked} hours for project ${doc.data().projectId}`,
      amount: doc.data().hoursWorked,
      donorId: doc.data().volunteerId,
      projectId: doc.data().projectId,
      timestamp: doc.data().loggedAt?.toDate() || new Date(),
      details: {
        volunteerEmail: doc.data().volunteerEmail,
        status: doc.data().status,
        workDate: doc.data().workDate?.toDate() || new Date(),
        approvedBy: doc.data().approvedBy || 'Pending',
      },
    }));
  } catch (error) {
    console.error('Error fetching hour logs for audit:', error);
    return [];
  }
}

/**
 * Get financial integrity summary
 */
export async function getFinancialIntegritySummary(): Promise<{
  totalDonations: number;
  totalProjects: number;
  totalBudget: number;
  averageDonation: number;
  totalDonationCount: number;
  auditDate: Date;
}> {
  try {
    const donations = await getAuditLogDonations();
    
    const totalDonations = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
    const totalDonationCount = donations.length;
    const averageDonation = totalDonationCount > 0 ? totalDonations / totalDonationCount : 0;

    // Fetch projects to get total budget
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
    
    let totalBudget = 0;
    let totalProjects = 0;
    
    try {
      const projectsResponse = await fetch(`${API_BASE_URL}/projects`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (projectsResponse.ok) {
        const projectsResult = await projectsResponse.json();
        const projects = projectsResult.data || projectsResult || [];
        totalProjects = projects.length;
        totalBudget = projects.reduce((sum: number, p: any) => sum + (p.targetBudget || 0), 0);
      }
    } catch (err) {
      console.warn('Could not fetch projects for financial summary:', err);
    }

    return {
      totalDonations,
      totalProjects,
      totalBudget,
      averageDonation,
      totalDonationCount,
      auditDate: new Date(),
    };
  } catch (error) {
    console.error('Error getting financial integrity summary:', error);
    return {
      totalDonations: 0,
      totalProjects: 0,
      totalBudget: 0,
      averageDonation: 0,
      totalDonationCount: 0,
      auditDate: new Date(),
    };
  }
}

/**
 * Get volunteer compliance statistics
 */
export async function getVolunteerComplianceStats(): Promise<{
  totalVerifiedHours: number;
  totalPendingHours: number;
  totalApprovedLogs: number;
  totalPendingLogs: number;
  totalVolunteers: number;
  complianceRate: number;
}> {
  try {
    const hourLogs = await getAuditLogHourLogs();

    const totalVerifiedHours = hourLogs
      .filter((log) => log.details.status === 'approved')
      .reduce((sum, log) => sum + (log.amount || 0), 0);

    const totalPendingHours = hourLogs
      .filter((log) => log.details.status === 'pending')
      .reduce((sum, log) => sum + (log.amount || 0), 0);

    const totalApprovedLogs = hourLogs.filter(
      (log) => log.details.status === 'approved'
    ).length;

    const totalPendingLogs = hourLogs.filter(
      (log) => log.details.status === 'pending'
    ).length;

    // Get unique volunteers
    const volunteersSet = new Set(hourLogs.map((log) => log.donorId));
    const totalVolunteers = volunteersSet.size;

    // Calculate compliance rate
    const totalLogs = hourLogs.length;
    const complianceRate =
      totalLogs > 0 ? (totalApprovedLogs / totalLogs) * 100 : 0;

    return {
      totalVerifiedHours,
      totalPendingHours,
      totalApprovedLogs,
      totalPendingLogs,
      totalVolunteers,
      complianceRate,
    };
  } catch (error) {
    console.error('Error getting volunteer compliance stats:', error);
    return {
      totalVerifiedHours: 0,
      totalPendingHours: 0,
      totalApprovedLogs: 0,
      totalPendingLogs: 0,
      totalVolunteers: 0,
      complianceRate: 0,
    };
  }
}
