'use server';

/**
 * Project Management Server Actions
 * 
 * CRUD operations for projects with admin controls
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { getFirestoreDb } from '@/app/lib/firebase';
import type { Project } from '@/app/lib/types/volunteer';

/**
 * Get all projects
 */
export async function getAllProjects(): Promise<Project[]> {
  try {
    const db = getFirestoreDb();
    const projectsRef = collection(db, 'projects');
    const q = query(projectsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      title: doc.data().title,
      description: doc.data().description,
      category: doc.data().category,
      status: doc.data().status,
      targetBudget: doc.data().targetBudget || 0,
      raisedAmount: doc.data().raisedAmount || 0,
      totalImpact: doc.data().totalImpact || 0,
      startDate: doc.data().startDate?.toDate() || new Date(),
      endDate: doc.data().endDate?.toDate(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    } as Project));
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw new Error('Failed to fetch projects');
  }
}

/**
 * Get single project by ID
 */
export async function getProjectById(projectId: string): Promise<Project | null> {
  try {
    const db = getFirestoreDb();
    const projectDoc = await getDoc(doc(db, 'projects', projectId));

    if (!projectDoc.exists()) {
      return null;
    }

    const data = projectDoc.data();
    return {
      id: projectDoc.id,
      title: data.title,
      description: data.description,
      category: data.category,
      status: data.status,
      targetBudget: data.targetBudget || 0,
      raisedAmount: data.raisedAmount || 0,
      totalImpact: data.totalImpact || 0,
      startDate: data.startDate?.toDate() || new Date(),
      endDate: data.endDate?.toDate(),
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as Project;
  } catch (error) {
    console.error('Error fetching project:', error);
    throw new Error('Failed to fetch project');
  }
}

/**
 * Create new project (Admin only)
 */
export async function createProject(projectData: {
  title: string;
  description: string;
  category?: string;
  targetBudget?: number;
  startDate: Date;
  endDate?: Date;
}): Promise<Project> {
  try {
    const db = getFirestoreDb();
    const projectsRef = collection(db, 'projects');

    const now = serverTimestamp();
    const newProjectRef = await addDoc(projectsRef, {
      title: projectData.title,
      description: projectData.description,
      category: projectData.category || 'General',
      status: 'active',
      targetBudget: projectData.targetBudget || 0,
      raisedAmount: 0,
      totalImpact: 0,
      startDate: projectData.startDate,
      endDate: projectData.endDate || null,
      createdAt: now,
      updatedAt: now,
    });

    const newProject = await getDoc(newProjectRef);
    const data = newProject.data();

    return {
      id: newProject.id,
      title: data?.title,
      description: data?.description,
      category: data?.category,
      status: data?.status,
      targetBudget: data?.targetBudget || 0,
      raisedAmount: data?.raisedAmount || 0,
      totalImpact: data?.totalImpact || 0,
      startDate: data?.startDate?.toDate() || new Date(),
      endDate: data?.endDate?.toDate(),
      createdAt: data?.createdAt?.toDate() || new Date(),
      updatedAt: data?.updatedAt?.toDate() || new Date(),
    } as Project;
  } catch (error) {
    console.error('Error creating project:', error);
    throw new Error('Failed to create project');
  }
}

/**
 * Update project (Admin only)
 */
export async function updateProject(
  projectId: string,
  updates: Partial<Project>
): Promise<Project> {
  try {
    const db = getFirestoreDb();
    const projectRef = doc(db, 'projects', projectId);

    const updateData = {
      ...updates,
      updatedAt: serverTimestamp(),
    };

    await updateDoc(projectRef, updateData);

    const updated = await getDoc(projectRef);
    const data = updated.data();

    return {
      id: updated.id,
      title: data?.title,
      description: data?.description,
      category: data?.category,
      status: data?.status,
      targetBudget: data?.targetBudget || 0,
      raisedAmount: data?.raisedAmount || 0,
      totalImpact: data?.totalImpact || 0,
      startDate: data?.startDate?.toDate() || new Date(),
      endDate: data?.endDate?.toDate(),
      createdAt: data?.createdAt?.toDate() || new Date(),
      updatedAt: data?.updatedAt?.toDate() || new Date(),
    } as Project;
  } catch (error) {
    console.error('Error updating project:', error);
    throw new Error('Failed to update project');
  }
}

/**
 * Delete project (Admin only)
 */
export async function deleteProject(projectId: string): Promise<void> {
  try {
    const db = getFirestoreDb();
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    console.error('Error deleting project:', error);
    throw new Error('Failed to delete project');
  }
}

/**
 * Get projects by status
 */
export async function getProjectsByStatus(status: string): Promise<Project[]> {
  try {
    const db = getFirestoreDb();
    const projectsRef = collection(db, 'projects');
    const q = query(
      projectsRef,
      where('status', '==', status)
    );
    const snapshot = await getDocs(q);

    const projects = snapshot.docs.map((doc) => ({
      id: doc.id,
      title: doc.data().title,
      description: doc.data().description,
      category: doc.data().category,
      status: doc.data().status,
      targetBudget: doc.data().targetBudget || 0,
      raisedAmount: doc.data().raisedAmount || 0,
      totalImpact: doc.data().totalImpact || 0,
      startDate: doc.data().startDate?.toDate() || new Date(),
      endDate: doc.data().endDate?.toDate(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    } as Project));

    // Sort on client side
    return projects.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error('Error fetching projects by status:', error);
    return []; // Return empty array on error instead of throwing
  }
}

/**
 * Get financial stats for dashboard
 */
export async function getFinancialStats(): Promise<{
  totalDonations: number;
  activeProjects: number;
  completedProjects: number;
  totalBudget: number;
  totalRaised: number;
}> {
  try {
    const db = getFirestoreDb();
    if (!db) {
      console.warn('Firebase not configured, returning default stats');
      return {
        totalDonations: 0,
        activeProjects: 0,
        completedProjects: 0,
        totalBudget: 0,
        totalRaised: 0,
      };
    }

    try {
      // Get all projects
      const projectsRef = collection(db, 'projects');
      const projectsSnapshot = await getDocs(projectsRef);
      const projects = projectsSnapshot.docs.map((d) => d.data());

      // Get all donations (with fallback)
      let donations: any[] = [];
      try {
        const donationsRef = collection(db, 'donations');
        const donationsSnapshot = await getDocs(donationsRef);
        donations = donationsSnapshot.docs.map((d) => d.data());
      } catch (donationError) {
        console.warn('Could not fetch donations:', donationError);
        donations = [];
      }

      const totalDonations = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
      const activeProjects = projects.filter((p) => p.status === 'active').length;
      const completedProjects = projects.filter((p) => p.status === 'completed').length;
      const totalBudget = projects.reduce((sum, p) => sum + (p.targetBudget || 0), 0);
      const totalRaised = projects.reduce((sum, p) => sum + (p.raisedAmount || 0), 0);

      return {
        totalDonations,
        activeProjects,
        completedProjects,
        totalBudget,
        totalRaised,
      };
    } catch (innerError) {
      console.error('Error aggregating financial stats:', innerError);
      return {
        totalDonations: 0,
        activeProjects: 0,
        completedProjects: 0,
        totalBudget: 0,
        totalRaised: 0,
      };
    }
  } catch (error) {
    console.error('Error fetching financial stats:', error);
    return {
      totalDonations: 0,
      activeProjects: 0,
      completedProjects: 0,
      totalBudget: 0,
      totalRaised: 0,
    };
  }
}
