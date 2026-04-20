/**
 * Volunteer Management Types and Interfaces
 * 
 * Central type definitions for the volunteer management module
 */

export type UserRole = 'admin' | 'volunteer' | 'donor';
export type TaskStatus = 'open' | 'in-progress' | 'completed' | 'cancelled';
export type HourLogStatus = 'pending' | 'approved' | 'rejected';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'completed';

/**
 * User/Volunteer Interface
 */
export interface Volunteer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  profilePicture?: string;
  bio?: string;
  role: UserRole;
  appliedTasks: string[]; // Array of task IDs
  approvedHours: number; // Total approved volunteer hours
  pendingHours: number; // Total pending volunteer hours
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Project Interface
 */
export interface Project {
  id: string;
  title: string;
  description: string;
  category?: string;
  status: 'active' | 'on_hold' | 'completed';
  targetBudget?: number;
  raisedAmount?: number;
  totalImpact: number; // Total volunteer hours contributed
  startDate: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Task Interface
 * Tasks are specific volunteer opportunities within a project
 */
export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  skillsRequired?: string[];
  status: TaskStatus;
  volunteerCount: number; // Current number of signed up volunteers
  maxVolunteers?: number;
  hoursRequired?: number;
  priority: 'low' | 'medium' | 'high';
  startDate: Date;
  endDate?: Date;
  signedUpVolunteers: string[]; // Array of volunteer IDs
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Task Application Interface
 * Tracks volunteer applications to tasks
 */
export interface TaskApplication {
  id: string;
  taskId: string;
  projectId: string;
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
  status: ApplicationStatus;
  appliedAt: Date;
  approvedAt?: Date;
  rejectionReason?: string;
  completedAt?: Date;
  hoursContributed?: number;
}

/**
 * Hour Log Interface
 * Tracks volunteer hours logged by volunteers
 */
export interface HourLog {
  id: string;
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
  projectId: string;
  projectTitle: string;
  taskId?: string;
  hoursWorked: number;
  description: string;
  workDate: Date;
  status: HourLogStatus;
  loggedAt: Date;
  approvedAt?: Date;
  approvedBy?: string;
  rejectionReason?: string;
  rejectedAt?: Date;
}

/**
 * Volunteer Dashboard Stats Interface
 */
export interface VolunteerStats {
  totalApprovedHours: number;
  totalPendingHours: number;
  projectsContributedTo: number;
  activeTaskApplications: number;
  completedTasks: number;
}

/**
 * Admin Verification Dashboard Interface
 */
export interface PendingHourLogsResponse {
  logs: HourLog[];
  totalCount: number;
  filters?: {
    projectId?: string;
    volunteerId?: string;
  };
}
