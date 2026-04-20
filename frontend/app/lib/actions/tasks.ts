'use server';

/**
 * Task Management Server Actions
 * 
 * CRUD operations for tasks with admin controls and assignment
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
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { getFirestoreDb } from '@/app/lib/firebase';
import type { Task } from '@/app/lib/types/volunteer';

/**
 * Get all tasks
 */
export async function getAllTasks(): Promise<Task[]> {
  try {
    const db = getFirestoreDb();
    const tasksRef = collection(db, 'tasks');
    const q = query(tasksRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      projectId: doc.data().projectId,
      title: doc.data().title,
      description: doc.data().description,
      category: doc.data().category,
      status: doc.data().status,
      requiredSkills: doc.data().requiredSkills || [],
      maxVolunteers: doc.data().maxVolunteers,
      assignedVolunteers: doc.data().assignedVolunteers || [],
      startDate: doc.data().startDate?.toDate() || new Date(),
      endDate: doc.data().endDate?.toDate(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    } as Task));
  } catch (error) {
    console.error('Error fetching tasks:', error);
    throw new Error('Failed to fetch tasks');
  }
}

/**
 * Get tasks by project ID
 */
export async function getTasksByProjectId(projectId: string): Promise<Task[]> {
  try {
    const db = getFirestoreDb();
    const tasksRef = collection(db, 'tasks');
    const q = query(
      tasksRef,
      where('projectId', '==', projectId)
    );
    const snapshot = await getDocs(q);

    // Sort on client side
    const tasks = snapshot.docs.map((doc) => ({
      id: doc.id,
      projectId: doc.data().projectId,
      title: doc.data().title,
      description: doc.data().description,
      category: doc.data().category,
      status: doc.data().status,
      requiredSkills: doc.data().requiredSkills || [],
      maxVolunteers: doc.data().maxVolunteers,
      assignedVolunteers: doc.data().assignedVolunteers || [],
      startDate: doc.data().startDate?.toDate() || new Date(),
      endDate: doc.data().endDate?.toDate(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    } as Task));

    return tasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error('Error fetching tasks by project:', error);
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
      category: data.category,
      status: data.status,
      requiredSkills: data.requiredSkills || [],
      maxVolunteers: data.maxVolunteers,
      assignedVolunteers: data.assignedVolunteers || [],
      startDate: data.startDate?.toDate() || new Date(),
      endDate: data.endDate?.toDate(),
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as Task;
  } catch (error) {
    console.error('Error fetching task:', error);
    throw new Error('Failed to fetch task');
  }
}

/**
 * Create new task (Admin only)
 */
export async function createTask(taskData: {
  projectId: string;
  title: string;
  description: string;
  category?: string;
  requiredSkills?: string[];
  maxVolunteers?: number;
  startDate: Date;
  endDate?: Date;
}): Promise<Task> {
  try {
    const db = getFirestoreDb();
    const tasksRef = collection(db, 'tasks');

    const now = serverTimestamp();
    const newTaskRef = await addDoc(tasksRef, {
      projectId: taskData.projectId,
      title: taskData.title,
      description: taskData.description,
      category: taskData.category || 'General',
      status: 'open',
      requiredSkills: taskData.requiredSkills || [],
      maxVolunteers: taskData.maxVolunteers || 999,
      assignedVolunteers: [],
      startDate: taskData.startDate,
      endDate: taskData.endDate || null,
      createdAt: now,
      updatedAt: now,
    });

    const newTask = await getDoc(newTaskRef);
    const data = newTask.data();

    return {
      id: newTask.id,
      projectId: data?.projectId,
      title: data?.title,
      description: data?.description,
      category: data?.category,
      status: data?.status,
      requiredSkills: data?.requiredSkills || [],
      maxVolunteers: data?.maxVolunteers,
      assignedVolunteers: data?.assignedVolunteers || [],
      startDate: data?.startDate?.toDate() || new Date(),
      endDate: data?.endDate?.toDate(),
      createdAt: data?.createdAt?.toDate() || new Date(),
      updatedAt: data?.updatedAt?.toDate() || new Date(),
    } as Task;
  } catch (error) {
    console.error('Error creating task:', error);
    throw new Error('Failed to create task');
  }
}

/**
 * Update task (Admin only)
 */
export async function updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
  try {
    const db = getFirestoreDb();
    const taskRef = doc(db, 'tasks', taskId);

    const updateData = {
      ...updates,
      updatedAt: serverTimestamp(),
    };

    await updateDoc(taskRef, updateData);

    const updated = await getDoc(taskRef);
    const data = updated.data();

    return {
      id: updated.id,
      projectId: data?.projectId,
      title: data?.title,
      description: data?.description,
      category: data?.category,
      status: data?.status,
      requiredSkills: data?.requiredSkills || [],
      maxVolunteers: data?.maxVolunteers,
      assignedVolunteers: data?.assignedVolunteers || [],
      startDate: data?.startDate?.toDate() || new Date(),
      endDate: data?.endDate?.toDate(),
      createdAt: data?.createdAt?.toDate() || new Date(),
      updatedAt: data?.updatedAt?.toDate() || new Date(),
    } as Task;
  } catch (error) {
    console.error('Error updating task:', error);
    throw new Error('Failed to update task');
  }
}

/**
 * Delete task (Admin only)
 */
export async function deleteTask(taskId: string): Promise<void> {
  try {
    const db = getFirestoreDb();
    await deleteDoc(doc(db, 'tasks', taskId));
  } catch (error) {
    console.error('Error deleting task:', error);
    throw new Error('Failed to delete task');
  }
}

/**
 * Assign volunteer to task (Admin only)
 */
export async function assignVolunteerToTask(
  taskId: string,
  volunteerId: string
): Promise<void> {
  try {
    const db = getFirestoreDb();
    const taskRef = doc(db, 'tasks', taskId);

    await updateDoc(taskRef, {
      assignedVolunteers: arrayUnion(volunteerId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error assigning volunteer to task:', error);
    throw new Error('Failed to assign volunteer to task');
  }
}

/**
 * Remove volunteer from task (Admin only)
 */
export async function removeVolunteerFromTask(
  taskId: string,
  volunteerId: string
): Promise<void> {
  try {
    const db = getFirestoreDb();
    const taskRef = doc(db, 'tasks', taskId);

    await updateDoc(taskRef, {
      assignedVolunteers: arrayRemove(volunteerId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error removing volunteer from task:', error);
    throw new Error('Failed to remove volunteer from task');
  }
}

/**
 * Get volunteer-assigned count for a task
 */
export async function getTaskAssignmentCount(taskId: string): Promise<number> {
  try {
    const task = await getTaskById(taskId);
    return task?.assignedVolunteers?.length || 0;
  } catch (error) {
    console.error('Error getting assignment count:', error);
    return 0;
  }
}
