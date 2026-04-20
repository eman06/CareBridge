'use server';

/**
 * Notification System Utilities
 * 
 * Handles upcoming task reminders and deadline notifications
 * Simulates email triggers and provides client-side notifications
 */

import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
} from 'firebase/firestore';
import { getFirestoreDb } from '@/app/lib/firebase';
import type { Task } from '@/app/lib/types/volunteer';

/**
 * Notification interface for client consumption
 */
export interface SystemNotification {
  id: string;
  type: 'task_deadline' | 'hour_approval' | 'project_update' | 'system_alert';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  read: boolean;
  createdAt: Date;
  actionUrl?: string;
  data?: {
    taskId?: string;
    projectId?: string;
    volunteerId?: string;
  };
}

/**
 * Get upcoming tasks within 48 hours
 * Returns tasks with deadlines approaching
 */
export async function checkUpcomingTasks(): Promise<Task[]> {
  try {
    const db = getFirestoreDb();
    if (!db) {
      console.warn('Firestore not initialized - using mock data');
      return [];
    }

    const now = new Date();
    const fortyEightHoursLater = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    // Query tasks where endDate is within the next 48 hours
    const tasksRef = collection(db, 'tasks');
    const q = query(
      tasksRef,
      where('endDate', '>=', Timestamp.fromDate(now)),
      where('endDate', '<=', Timestamp.fromDate(fortyEightHoursLater)),
      where('status', '!=', 'completed')
    );

    const snapshot = await getDocs(q);

    const upcomingTasks = snapshot.docs.map((doc) => ({
      id: doc.id,
      projectId: doc.data().projectId,
      title: doc.data().title,
      description: doc.data().description,
      skillsRequired: doc.data().skillsRequired || [],
      status: doc.data().status,
      volunteerCount: doc.data().volunteerCount || 0,
      maxVolunteers: doc.data().maxVolunteers,
      hoursRequired: doc.data().hoursRequired,
      priority: doc.data().priority,
      startDate: doc.data().startDate?.toDate() || new Date(),
      endDate: doc.data().endDate?.toDate(),
      signedUpVolunteers: doc.data().signedUpVolunteers || [],
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    } as Task));

    // Log upcoming tasks for monitoring
    if (upcomingTasks.length > 0) {
      console.log(`[Notifications] Found ${upcomingTasks.length} upcoming tasks:`);
      upcomingTasks.forEach((task) => {
        const hoursUntilDeadline = task.endDate
          ? Math.round(
              (task.endDate.getTime() - now.getTime()) / (1000 * 60 * 60)
            )
          : 0;
        console.log(
          `  - [${hoursUntilDeadline}h] ${task.title} (${task.signedUpVolunteers.length} volunteers)`
        );
      });
    }

    return upcomingTasks;
  } catch (error) {
    console.error('Error checking upcoming tasks:', error);
    return [];
  }
}

/**
 * Generate notifications for upcoming tasks
 * Creates notification objects for display in the notification center
 */
export async function generateTaskReminders(): Promise<SystemNotification[]> {
  try {
    const upcomingTasks = await checkUpcomingTasks();
    const notifications: SystemNotification[] = [];

    upcomingTasks.forEach((task) => {
      if (!task.endDate) return;

      const now = new Date();
      const hoursUntil = Math.round(
        (task.endDate.getTime() - now.getTime()) / (1000 * 60 * 60)
      );
      const daysUntil = Math.round(hoursUntil / 24);

      // Determine severity based on time remaining
      const severity =
        hoursUntil < 12
          ? 'critical'
          : hoursUntil < 24
            ? 'warning'
            : 'info';

      notifications.push({
        id: `task-${task.id}-${Date.now()}`,
        type: 'task_deadline',
        title: `Reminder: ${task.title}`,
        message: `This task is due in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}!`,
        severity,
        read: false,
        createdAt: new Date(),
        actionUrl: `/projects/${task.projectId}`,
        data: {
          taskId: task.id,
          projectId: task.projectId,
        },
      });
    });

    return notifications;
  } catch (error) {
    console.error('Error generating task reminders:', error);
    return [];
  }
}

/**
 * Simulate email notification trigger
 * In production, this would integrate with email service (Resend, SendGrid, etc.)
 */
export async function sendTaskReminderEmail(
  taskTitle: string,
  volunteerEmail: string,
  daysUntilDeadline: number,
  taskId: string
): Promise<{ success: boolean; message: string }> {
  try {
    // Log the trigger (visible in server logs)
    console.log(`[Email Notification] Triggered:`);
    console.log(`  To: ${volunteerEmail}`);
    console.log(`  Subject: Reminder: ${taskTitle} is due in ${daysUntilDeadline} days`);
    console.log(`  Task ID: ${taskId}`);
    console.log(`  Timestamp: ${new Date().toISOString()}`);

    // In production, call Resend API:
    // await resend.emails.send({
    //   from: 'carebridge@notifications.com',
    //   to: volunteerEmail,
    //   subject: `Reminder: ${taskTitle} is due in ${daysUntilDeadline} days!`,
    //   html: `...`,
    // });

    return {
      success: true,
      message: `Email reminder sent to ${volunteerEmail}`,
    };
  } catch (error) {
    console.error('Error sending task reminder email:', error);
    return {
      success: false,
      message: 'Failed to send email reminder',
    };
  }
}

/**
 * Get all pending notifications for a user
 * Filters notifications by role and relevance
 */
export async function getUserNotifications(
  userEmail: string,
  userRole?: string
): Promise<SystemNotification[]> {
  try {
    const reminders = await generateTaskReminders();

    // Filter notifications based on user role
    if (userRole === 'admin' || userRole === 'regulatory') {
      // Admins see all notifications
      return reminders;
    }

    // Volunteers see only their task reminders
    // (In a full implementation, would filter by assigned tasks)
    return reminders.slice(0, 3); // Return first 3 for demo
  } catch (error) {
    console.error('Error fetching user notifications:', error);
    return [];
  }
}

/**
 * Mark notification as read
 */
export function markNotificationAsRead(
  notification: SystemNotification
): SystemNotification {
  return {
    ...notification,
    read: true,
  };
}

/**
 * Clear all notifications (admin only)
 */
export function clearAllNotifications(
  notifications: SystemNotification[]
): SystemNotification[] {
  return notifications.map((n) => ({
    ...n,
    read: true,
  }));
}
