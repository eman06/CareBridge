'use server';

/**
 * Notification System Utilities
 *
 * Handles upcoming task reminders and deadline notifications
 * Integrates with Resend for real email delivery
 */

import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
  doc,
  getDoc,
} from 'firebase/firestore';
import { getFirestoreDb } from '@/app/lib/firebase';
import type { Task } from '@/app/lib/types/volunteer';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const NGO_NAME = 'CareBridge';
const NGO_EMAIL = process.env.NGO_EMAIL || 'noreply@carebridge.org';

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
 * Send a task deadline reminder email via Resend
 */
export async function sendTaskReminderEmail(
  taskTitle: string,
  volunteerEmail: string,
  daysUntilDeadline: number,
  taskId: string,
  volunteerName?: string
): Promise<{ success: boolean; message: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('⚠️ RESEND_API_KEY not configured. Task reminder email skipped.');
      return { success: true, message: 'Email skipped (no API key configured)' };
    }

    const urgencyLabel =
      daysUntilDeadline <= 0
        ? 'TODAY'
        : daysUntilDeadline === 1
        ? 'tomorrow'
        : `in ${daysUntilDeadline} days`;

    const urgencyColor = daysUntilDeadline <= 1 ? '#dc2626' : daysUntilDeadline <= 2 ? '#d97706' : '#4f46e5';

    const emailHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; background: #f9fafb; }
          .container { max-width: 600px; margin: 0 auto; background: #fff; padding: 40px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
          .header { border-bottom: 2px solid #4f46e5; padding-bottom: 16px; margin-bottom: 24px; }
          .header h1 { color: #4f46e5; margin: 0; font-size: 24px; }
          .urgency-badge { display: inline-block; background: ${urgencyColor}; color: white; padding: 6px 14px; border-radius: 20px; font-weight: 700; font-size: 14px; margin: 12px 0; }
          .task-card { background: #f0f9ff; border-left: 4px solid #4f46e5; padding: 16px; border-radius: 4px; margin: 20px 0; }
          .footer { margin-top: 30px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🤝 ${NGO_NAME}</h1>
            <p style="margin:6px 0 0 0;color:#6b7280;">Volunteer Task Reminder</p>
          </div>
          <p>Hi ${volunteerName || 'Volunteer'},</p>
          <p>This is a friendly reminder that one of your signed-up tasks is coming up soon.</p>
          <div class="task-card">
            <strong>📋 Task:</strong> ${taskTitle}<br/>
            <span class="urgency-badge">Due ${urgencyLabel}</span>
          </div>
          <p>Please make sure you're prepared and ready to contribute. If you have any questions or need to update your availability, visit your volunteer dashboard.</p>
          <p>Thank you for your commitment to making a difference!</p>
          <p>Warm regards,<br/>The ${NGO_NAME} Team</p>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} ${NGO_NAME}. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
    `;

    const response = await resend.emails.send({
      from: `${NGO_NAME} <${NGO_EMAIL}>`,
      to: volunteerEmail,
      subject: `⏰ Reminder: "${taskTitle}" is due ${urgencyLabel}`,
      html: emailHtml,
    });

    if (response.error) {
      console.error('[Notifications] Resend error:', response.error);
      return { success: false, message: response.error.message };
    }

    console.log(`[Notifications] Reminder sent to ${volunteerEmail} for task "${taskTitle}" (ID: ${response.data?.id})`);
    return { success: true, message: `Reminder sent to ${volunteerEmail}` };
  } catch (error) {
    console.error('Error sending task reminder email:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to send email reminder',
    };
  }
}

/**
 * Send bulk task reminder emails to all volunteers with upcoming deadlines
 * Intended to be called from the admin panel or a scheduled cron job
 */
export async function sendBulkTaskReminders(): Promise<{
  sent: number;
  failed: number;
  skipped: number;
  details: { email: string; task: string; status: string }[];
}> {
  const results = { sent: 0, failed: 0, skipped: 0, details: [] as { email: string; task: string; status: string }[] };

  try {
    const upcomingTasks = await checkUpcomingTasks();
    if (upcomingTasks.length === 0) {
      return results;
    }

    const db = getFirestoreDb();
    if (!db) {
      results.skipped = upcomingTasks.length;
      return results;
    }

    for (const task of upcomingTasks) {
      if (!task.endDate) continue;

      const now = new Date();
      const daysUntil = Math.round((task.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Fetch emails of all signed-up volunteers for this task
      for (const volunteerId of task.signedUpVolunteers || []) {
        try {
          const userRef = doc(db, 'users', volunteerId);
          const userSnap = await getDoc(userRef);

          if (!userSnap.exists()) {
            results.skipped++;
            continue;
          }

          const userData = userSnap.data();
          const email = userData.email || volunteerId; // volunteerId is often email
          const name = userData.firstName ? `${userData.firstName} ${userData.lastName || ''}`.trim() : undefined;

          const result = await sendTaskReminderEmail(task.title, email, daysUntil, task.id, name);

          if (result.success) {
            results.sent++;
            results.details.push({ email, task: task.title, status: 'sent' });
          } else {
            results.failed++;
            results.details.push({ email, task: task.title, status: `failed: ${result.message}` });
          }
        } catch (err) {
          results.failed++;
        }
      }
    }
  } catch (error) {
    console.error('Error in sendBulkTaskReminders:', error);
  }

  return results;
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
export async function markNotificationAsRead(
  notification: SystemNotification
): Promise<SystemNotification> {
  return {
    ...notification,
    read: true,
  };
}

/**
 * Clear all notifications (admin only)
 */
export async function clearAllNotifications(
  notifications: SystemNotification[]
): Promise<SystemNotification[]> {
  return notifications.map((n) => ({
    ...n,
    read: true,
  }));
}
