'use server';

/**
 * Volunteer Management Server Actions
 * 
 * Server-side operations for volunteer management module
 * Direct Firestore operations with proper error handling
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
  arrayUnion,
  arrayRemove,
  increment,
  serverTimestamp,
  DocumentData,
  QueryConstraint,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { getFirestoreDb } from '@/app/lib/firebase';
import type {
  Volunteer,
  Task,
  HourLog,
  TaskApplication,
  VolunteerStats,
  Project,
} from '@/app/lib/types/volunteer';

/**
 * ===== VOLUNTEER OPERATIONS =====
 */

/**
 * Get volunteer profile with all details
 */
export async function getVolunteerProfile(volunteerId: string): Promise<Volunteer | null> {
  try {
    const db = getFirestoreDb();
    const volunteerDoc = await getDoc(doc(db, 'volunteers', volunteerId));
    
    if (!volunteerDoc.exists()) {
      return null;
    }

    const data = volunteerDoc.data();
    return {
      id: volunteerDoc.id,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      profilePicture: data.profilePicture,
      bio: data.bio,
      role: data.role,
      appliedTasks: data.appliedTasks || [],
      approvedHours: data.approvedHours || 0,
      pendingHours: data.pendingHours || 0,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    };
  } catch (error) {
    console.error('Error fetching volunteer profile:', error);
    throw new Error('Failed to fetch volunteer profile');
  }
}

/**
 * Create or update volunteer profile
 */
export async function createVolunteerProfile(
  volunteerId: string,
  volunteerData: Partial<Volunteer>
): Promise<Volunteer> {
  try {
    const db = getFirestoreDb();
    const volunteerRef = doc(db, 'volunteers', volunteerId);

    const now = serverTimestamp();
    const existingDoc = await getDoc(volunteerRef);

    if (existingDoc.exists()) {
      // Update existing
      await updateDoc(volunteerRef, {
        ...volunteerData,
        updatedAt: now,
      });
    } else {
      // Create new
      await updateDoc(volunteerRef, {
        ...volunteerData,
        approvedHours: 0,
        pendingHours: 0,
        appliedTasks: [],
        createdAt: now,
        updatedAt: now,
      });
    }

    return getVolunteerProfile(volunteerId) as Promise<Volunteer>;
  } catch (error) {
    console.error('Error creating/updating volunteer profile:', error);
    throw new Error('Failed to save volunteer profile');
  }
}

/**
 * Get volunteer dashboard statistics
 */
export async function getVolunteerStats(volunteerId: string): Promise<VolunteerStats> {
  try {
    const db = getFirestoreDb();

    const volunteer = await getVolunteerProfile(volunteerId);
    if (!volunteer) {
      throw new Error('Volunteer not found');
    }

    // Get unique projects from task applications
    const applicationsQuery = query(
      collection(db, 'taskApplications'),
      where('volunteerId', '==', volunteerId)
    );
    const applicationsSnap = await getDocs(applicationsQuery);
    const projectIds = new Set<string>();
    
    applicationsSnap.docs.forEach(doc => {
      const data = doc.data();
      if (data.projectId) {
        projectIds.add(data.projectId);
      }
    });

    return {
      totalApprovedHours: volunteer.approvedHours,
      totalPendingHours: volunteer.pendingHours,
      projectsContributedTo: projectIds.size,
      activeTaskApplications: applicationsSnap.docs.filter(
        doc => doc.data().status === 'approved'
      ).length,
      completedTasks: applicationsSnap.docs.filter(
        doc => doc.data().status === 'completed'
      ).length,
    };
  } catch (error) {
    console.error('Error fetching volunteer stats:', error);
    throw new Error('Failed to fetch volunteer statistics');
  }
}

/**
 * Get volunteer hour log history
 */
export async function getVolunteerHourLogs(volunteerId: string): Promise<HourLog[]> {
  try {
    const db = getFirestoreDb();
    const q = query(
      collection(db, 'hourLogs'),
      where('volunteerId', '==', volunteerId),
      orderBy('loggedAt', 'desc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        volunteerId: data.volunteerId,
        volunteerName: data.volunteerName,
        volunteerEmail: data.volunteerEmail,
        projectId: data.projectId,
        projectTitle: data.projectTitle,
        taskId: data.taskId,
        hoursWorked: data.hoursWorked,
        description: data.description,
        status: data.status,
        workDate: data.workDate?.toDate ? data.workDate.toDate() : data.workDate || new Date(),
        loggedAt: data.loggedAt?.toDate() || new Date(),
        approvedAt: data.approvedAt?.toDate(),
        approvedBy: data.approvedBy,
        rejectionReason: data.rejectionReason,
        rejectedAt: data.rejectedAt?.toDate(),
      };
    });
  } catch (error) {
    console.error('Error fetching volunteer hour logs:', error);
    throw new Error('Failed to fetch volunteer hour logs');
  }
}

/**
 * ===== TASK OPERATIONS =====
 */

/**
 * Get all open tasks
 */
export async function getAllTasks(filters?: {
  projectId?: string;
  status?: string;
}): Promise<Task[]> {
  try {
    const db = getFirestoreDb();

    let constraints: QueryConstraint[] = [];
    if (filters?.status) {
      constraints.push(where('status', '==', filters.status));
    }
    if (filters?.projectId) {
      constraints.push(where('projectId', '==', filters.projectId));
    }

    const q = query(collection(db, 'tasks'), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        skillsRequired: data.skillsRequired || [],
        status: data.status,
        volunteerCount: data.volunteerCount || 0,
        maxVolunteers: data.maxVolunteers,
        hoursRequired: data.hoursRequired,
        priority: data.priority,
        startDate: data.startDate?.toDate() || new Date(),
        endDate: data.endDate?.toDate(),
        signedUpVolunteers: data.signedUpVolunteers || [],
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    throw new Error('Failed to fetch tasks');
  }
}

/**
 * Get single task by ID
 */
export async function getTaskById(taskId: string): Promise<Task | null> {
  try {
    const db = getFirestoreDb();
    const taskDoc = await getDoc(doc(db, 'tasks', taskId));

    if (!taskDoc.exists()) {
      return null;
    }

    const data = taskDoc.data();
    return {
      id: taskDoc.id,
      projectId: data.projectId,
      title: data.title,
      description: data.description,
      skillsRequired: data.skillsRequired || [],
      status: data.status,
      volunteerCount: data.volunteerCount || 0,
      maxVolunteers: data.maxVolunteers,
      hoursRequired: data.hoursRequired,
      priority: data.priority,
      startDate: data.startDate?.toDate() || new Date(),
      endDate: data.endDate?.toDate(),
      signedUpVolunteers: data.signedUpVolunteers || [],
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    };
  } catch (error) {
    console.error('Error fetching task:', error);
    throw new Error('Failed to fetch task');
  }
}

/**
 * Get applied tasks for a volunteer
 */
export async function getVolunteerAppliedTasks(volunteerId: string): Promise<Task[]> {
  try {
    const db = getFirestoreDb();
    
    // Get volunteer profile to get applied task IDs
    const volunteerDoc = await getDoc(doc(db, 'volunteers', volunteerId));
    if (!volunteerDoc.exists()) {
      return [];
    }

    const appliedTaskIds = volunteerDoc.data().appliedTasks || [];
    
    // Fetch each task by ID
    const tasks: Task[] = [];
    for (const taskId of appliedTaskIds) {
      const task = await getTaskById(taskId);
      if (task) {
        tasks.push(task);
      }
    }

    return tasks;
  } catch (error) {
    console.error('Error fetching volunteer applied tasks:', error);
    throw new Error('Failed to fetch applied tasks');
  }
}

/**
 * ===== TASK APPLICATION (SIGN UP) =====
 */

/**
 * Check if volunteer already signed up for a task
 */
export async function checkTaskSignUpExists(
  volunteerId: string,
  taskId: string
): Promise<boolean> {
  try {
    const db = getFirestoreDb();
    const q = query(
      collection(db, 'taskApplications'),
      where('volunteerId', '==', volunteerId),
      where('taskId', '==', taskId)
    );

    const snapshot = await getDocs(q);
    return snapshot.size > 0;
  } catch (error) {
    console.error('Error checking task sign-up:', error);
    return false;
  }
}

/**
 * Apply for a task (volunteer sign-up)
 * Prevents duplicate applications
 */
export async function applyForTask(
  volunteerId: string,
  taskId: string,
  volunteerName: string,
  volunteerEmail: string
): Promise<TaskApplication> {
  try {
    const db = getFirestoreDb();

    // Check for existing application
    const existingApp = await checkTaskSignUpExists(volunteerId, taskId);
    if (existingApp) {
      throw new Error('You have already signed up for this task');
    }

    // Get task details for project ID
    const task = await getTaskById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    // Create application
    const applicationRef = await addDoc(collection(db, 'taskApplications'), {
      taskId,
      projectId: task.projectId,
      volunteerId,
      volunteerName,
      volunteerEmail,
      status: 'pending',
      appliedAt: serverTimestamp(),
    });

    // Update task with new volunteer
    await updateDoc(doc(db, 'tasks', taskId), {
      signedUpVolunteers: arrayUnion(volunteerId),
      volunteerCount: increment(1),
      updatedAt: serverTimestamp(),
    });

    // Update volunteer's applied tasks
    await updateDoc(doc(db, 'volunteers', volunteerId), {
      appliedTasks: arrayUnion(taskId),
      updatedAt: serverTimestamp(),
    });

    return {
      id: applicationRef.id,
      taskId,
      projectId: task.projectId,
      volunteerId,
      volunteerName,
      volunteerEmail,
      status: 'pending',
      appliedAt: new Date(),
    };
  } catch (error) {
    console.error('Error applying for task:', error);
    throw new Error(
      error instanceof Error ? error.message : 'Failed to apply for task'
    );
  }
}

/**
 * ===== HOUR LOGS =====
 */

/**
 * Get projects assigned to volunteer (for hour logging)
 */
export async function getVolunteerProjects(volunteerId: string): Promise<Project[]> {
  try {
    const db = getFirestoreDb();

    // Get unique projects from task applications where volunteer is approved/completed
    const applicationsQuery = query(
      collection(db, 'taskApplications'),
      where('volunteerId', '==', volunteerId),
      where('status', 'in', ['approved', 'completed'])
    );

    const applicationsSnap = await getDocs(applicationsQuery);
    const projectIds = new Set<string>();

    applicationsSnap.docs.forEach(doc => {
      const data = doc.data();
      if (data.projectId) {
        projectIds.add(data.projectId);
      }
    });

    // Fetch project details
    const projects: Project[] = [];
    for (const projectId of projectIds) {
      const projectDoc = await getDoc(doc(db, 'projects', projectId));
      if (projectDoc.exists()) {
        const data = projectDoc.data();
        projects.push({
          id: projectDoc.id,
          title: data.title,
          description: data.description,
          category: data.category,
          status: data.status,
          targetBudget: data.targetBudget,
          raisedAmount: data.raisedAmount,
          totalImpact: data.totalImpact || 0,
          startDate: data.startDate?.toDate() || new Date(),
          endDate: data.endDate?.toDate(),
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        });
      }
    }

    return projects;
  } catch (error) {
    console.error('Error fetching volunteer projects:', error);
    throw new Error('Failed to fetch projects');
  }
}

/**
 * Log volunteer hours
 */
export async function logVolunteerHours(
  volunteerId: string,
  volunteerName: string,
  volunteerEmail: string,
  projectId: string,
  projectTitle: string,
  workDate: Date,
  hoursWorked: number,
  description: string,
  taskId?: string
): Promise<HourLog> {
  try {
    const db = getFirestoreDb();

    if (hoursWorked <= 0) {
      throw new Error('Hours worked must be greater than 0');
    }

    // Create hour log
    const hourLogRef = await addDoc(collection(db, 'hourLogs'), {
      volunteerId,
      volunteerName,
      volunteerEmail,
      projectId,
      projectTitle,
      taskId: taskId || null,
      hoursWorked,
      description,
      workDate,
      status: 'pending',
      loggedAt: serverTimestamp(),
    });

    // Update volunteer's pending hours
    await updateDoc(doc(db, 'volunteers', volunteerId), {
      pendingHours: increment(hoursWorked),
      updatedAt: serverTimestamp(),
    });

    return {
      id: hourLogRef.id,
      volunteerId,
      volunteerName,
      volunteerEmail,
      projectId,
      projectTitle,
      taskId,
      hoursWorked,
      description,
      status: 'pending',
      workDate,
      loggedAt: new Date(),
    };
  } catch (error) {
    console.error('Error logging hours:', error);
    throw new Error(
      error instanceof Error ? error.message : 'Failed to log hours'
    );
  }
}

/**
 * ===== ADMIN OPERATIONS =====
 */

/**
 * Get all pending hour logs (admin view)
 */
export async function getPendingHourLogs(filters?: {
  projectId?: string;
  volunteerId?: string;
}): Promise<HourLog[]> {
  try {
    const db = getFirestoreDb();

    let constraints: QueryConstraint[] = [where('status', '==', 'pending')];
    if (filters?.projectId) {
      constraints.push(where('projectId', '==', filters.projectId));
    }
    if (filters?.volunteerId) {
      constraints.push(where('volunteerId', '==', filters.volunteerId));
    }

    const q = query(collection(db, 'hourLogs'), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        volunteerId: data.volunteerId,
        volunteerName: data.volunteerName,
        volunteerEmail: data.volunteerEmail,
        projectId: data.projectId,
        projectTitle: data.projectTitle,
        taskId: data.taskId,
        hoursWorked: data.hoursWorked,
        description: data.description,
        status: data.status,
        loggedAt: data.loggedAt?.toDate() || new Date(),
        approvedAt: data.approvedAt?.toDate(),
        approvedBy: data.approvedBy,
        rejectionReason: data.rejectionReason,
        rejectedAt: data.rejectedAt?.toDate(),
      };
    });
  } catch (error) {
    console.error('Error fetching pending hour logs:', error);
    throw new Error('Failed to fetch hour logs');
  }
}

/**
 * Approve hour log (admin)
 * Updates status, adds hours to volunteer's approved hours, updates project impact
 */
export async function approveHourLog(
  hourLogId: string,
  approvedBy: string
): Promise<HourLog> {
  try {
    const db = getFirestoreDb();
    const batch = writeBatch(db);

    // Get hour log
    const hourLogDoc = await getDoc(doc(db, 'hourLogs', hourLogId));
    if (!hourLogDoc.exists()) {
      throw new Error('Hour log not found');
    }

    const hourLog = hourLogDoc.data();
    const hoursWorked = hourLog.hoursWorked;

    // Update hour log status
    batch.update(doc(db, 'hourLogs', hourLogId), {
      status: 'approved',
      approvedAt: serverTimestamp(),
      approvedBy,
    });

    // Update volunteer: move from pending to approved
    batch.update(doc(db, 'volunteers', hourLog.volunteerId), {
      approvedHours: increment(hoursWorked),
      pendingHours: increment(-hoursWorked),
      updatedAt: serverTimestamp(),
    });

    // Update project total impact
    batch.update(doc(db, 'projects', hourLog.projectId), {
      totalImpact: increment(hoursWorked),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    const updatedDoc = await getDoc(doc(db, 'hourLogs', hourLogId));
    const data = updatedDoc.data();

    return {
      id: updatedDoc.id,
      volunteerId: data?.volunteerId,
      volunteerName: data?.volunteerName,
      volunteerEmail: data?.volunteerEmail,
      projectId: data?.projectId,
      projectTitle: data?.projectTitle,
      taskId: data?.taskId,
      hoursWorked: data?.hoursWorked,
      description: data?.description,
      status: 'approved',
      loggedAt: data?.loggedAt?.toDate() || new Date(),
      approvedAt: new Date(),
      approvedBy,
    };
  } catch (error) {
    console.error('Error approving hour log:', error);
    throw new Error(
      error instanceof Error ? error.message : 'Failed to approve hour log'
    );
  }
}

/**
 * Reject hour log (admin)
 * Updates status and moves hours from pending back
 */
export async function rejectHourLog(
  hourLogId: string,
  rejectionReason: string
): Promise<HourLog> {
  try {
    const db = getFirestoreDb();
    const batch = writeBatch(db);

    // Get hour log
    const hourLogDoc = await getDoc(doc(db, 'hourLogs', hourLogId));
    if (!hourLogDoc.exists()) {
      throw new Error('Hour log not found');
    }

    const hourLog = hourLogDoc.data();

    // Update hour log status
    batch.update(doc(db, 'hourLogs', hourLogId), {
      status: 'rejected',
      rejectionReason,
      rejectedAt: serverTimestamp(),
    });

    // Update volunteer: remove from pending hours
    batch.update(doc(db, 'volunteers', hourLog.volunteerId), {
      pendingHours: increment(-hourLog.hoursWorked),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    const updatedDoc = await getDoc(doc(db, 'hourLogs', hourLogId));
    const data = updatedDoc.data();

    return {
      id: updatedDoc.id,
      volunteerId: data?.volunteerId,
      volunteerName: data?.volunteerName,
      volunteerEmail: data?.volunteerEmail,
      projectId: data?.projectId,
      projectTitle: data?.projectTitle,
      taskId: data?.taskId,
      hoursWorked: data?.hoursWorked,
      description: data?.description,
      status: 'rejected',
      loggedAt: data?.loggedAt?.toDate() || new Date(),
      rejectedAt: new Date(),
      rejectionReason,
    };
  } catch (error) {
    console.error('Error rejecting hour log:', error);
    throw new Error(
      error instanceof Error ? error.message : 'Failed to reject hour log'
    );
  }
}

/**
 * Get all volunteers for admin roster view
 * Used in the admin volunteers management page
 */
export async function getAllVolunteers(): Promise<Volunteer[]> {
  try {
    const db = getFirestoreDb();
    
    if (!db) {
      // Fallback to mock data if Firebase not available
      console.warn('Firebase not initialized, returning empty volunteer list');
      return [];
    }

    const q = query(
      collection(db, 'volunteers'),
      orderBy('lastName', 'asc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        profilePicture: data.profilePicture,
        bio: data.bio,
        role: data.role || 'volunteer',
        appliedTasks: data.appliedTasks || [],
        approvedHours: data.approvedHours || 0,
        pendingHours: data.pendingHours || 0,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Volunteer;
    });
  } catch (error) {
    console.error('Error fetching all volunteers:', error);
    throw new Error('Failed to fetch volunteer roster');
  }
}
