# Volunteer Management Module - Complete Setup Guide

## Overview

This document provides complete setup and implementation details for the CareBridge Volunteer Management Module. The module includes:

- **Apply for Task**: Volunteers browse and sign up for open tasks
- **Log Hours**: Volunteers submit hours worked on projects
- **Verify Hours (Admin)**: Admins review and approve/reject hour submissions
- **Volunteer Profile Dashboard**: Personal dashboard showing hours, projects, and stats

## Architecture

```
Frontend (Next.js 16)
├── Pages (Route: /volunteer/*, /admin/*)
├── Components (React with TypeScript + Tailwind CSS)
├── Server Actions ('use server' for Firestore operations)
└── Firebase SDK (Direct Firestore access)
    ↓
    Firestore Database (Collections & Documents)
    ├── volunteers/
    ├── tasks/
    ├── taskApplications/
    ├── hourLogs/
    └── projects/
```

---

## Setup Instructions

### 1. Install Firebase Dependencies

```bash
cd frontend
npm install firebase
```

### 2. Configure Firebase Environment Variables

Create/update `.env.local` in the `frontend/` directory:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
```

**To get these values:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your CareBridge project
3. Click Project Settings (⚙️ icon)
4. Copy the config values

### 3. Set Up Firestore Collections

Use the Firebase Console to create the following collections with the specified schema:

#### Collection: `volunteers`

**Document ID:** `{volunteerId}` (from Firebase Auth)

```json
{
  "email": "volunteer@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "profilePicture": "https://...",
  "bio": "Passionate volunteer",
  "role": "volunteer",
  "appliedTasks": ["task-id-1", "task-id-2"],
  "approvedHours": 24.5,
  "pendingHours": 5.0,
  "createdAt": firestore.Timestamp,
  "updatedAt": firestore.Timestamp
}
```

#### Collection: `tasks`

**Document ID:** Auto-generated

```json
{
  "projectId": "project-123",
  "title": "Beach Cleanup",
  "description": "Help clean up the local beach",
  "skillsRequired": ["teamwork", "outdoor-work"],
  "status": "open",
  "volunteerCount": 5,
  "maxVolunteers": 20,
  "hoursRequired": 4,
  "priority": "high",
  "startDate": firestore.Timestamp,
  "endDate": firestore.Timestamp,
  "signedUpVolunteers": ["vol-1", "vol-2"],
  "createdAt": firestore.Timestamp,
  "updatedAt": firestore.Timestamp
}
```

#### Collection: `taskApplications`

**Document ID:** Auto-generated

```json
{
  "taskId": "task-123",
  "projectId": "project-123",
  "volunteerId": "vol-456",
  "volunteerName": "John Doe",
  "volunteerEmail": "john@example.com",
  "status": "pending",
  "appliedAt": firestore.Timestamp,
  "approvedAt": firestore.Timestamp,
  "rejectionReason": "Skills not matching",
  "completedAt": firestore.Timestamp,
  "hoursContributed": 4.5
}
```

#### Collection: `hourLogs`

**Document ID:** Auto-generated

```json
{
  "volunteerId": "vol-456",
  "volunteerName": "John Doe",
  "volunteerEmail": "john@example.com",
  "projectId": "project-123",
  "projectTitle": "Beach Cleanup",
  "taskId": "task-123",
  "hoursWorked": 3.5,
  "description": "Cleaned 2 sections of beach, collected 15 bags of trash",
  "status": "pending",
  "loggedAt": firestore.Timestamp,
  "approvedAt": firestore.Timestamp,
  "approvedBy": "admin-123",
  "rejectionReason": null,
  "rejectedAt": null
}
```

#### Collection: `projects`

**Document ID:** `{projectId}` (existing from projects module)

```json
{
  "title": "Beach Cleanup Initiative",
  "description": "Monthly beach cleanup program",
  "category": "Environment",
  "status": "active",
  "targetBudget": 5000,
  "raisedAmount": 3500,
  "totalImpact": 156.5,
  "startDate": firestore.Timestamp,
  "endDate": firestore.Timestamp,
  "createdAt": firestore.Timestamp,
  "updatedAt": firestore.Timestamp
}
```

---

## File Structure

```
frontend/app/
├── lib/
│   ├── firebase.ts              # Firebase initialization
│   ├── types/
│   │   └── volunteer.ts         # TypeScript interfaces
│   └── actions/
│       └── volunteer.ts         # Server Actions for Firestore
├── components/volunteer/
│   ├── TaskBrowser.tsx          # Browse & sign up for tasks
│   ├── LogHoursForm.tsx         # Log hours form
│   ├── VerifyHours.tsx          # Admin verification dashboard
│   └── VolunteerDashboard.tsx   # Volunteer profile dashboard
└── volunteer/
    ├── tasks/page.tsx           # Route: /volunteer/tasks
    ├── log-hours/page.tsx       # Route: /volunteer/log-hours
    └── dashboard/page.tsx       # Route: /volunteer/dashboard
└── admin/
    └── verify-hours/page.tsx    # Route: /admin/verify-hours
```

---

## TypeScript Types

All types are defined in `app/lib/types/volunteer.ts`:

```typescript
interface Volunteer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  appliedTasks: string[];
  approvedHours: number;
  pendingHours: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Task {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  volunteerCount: number;
  priority: 'low' | 'medium' | 'high';
  // ... more fields
}

interface HourLog {
  id: string;
  volunteerId: string;
  projectId: string;
  hoursWorked: number;
  description: string;
  status: HourLogStatus;
  loggedAt: Date;
  approvedAt?: Date;
  approvedBy?: string;
}
```

See `app/lib/types/volunteer.ts` for complete type definitions.

---

## Server Actions Reference

All Server Actions are in `app/lib/actions/volunteer.ts` and use Firebase Firestore directly.

### Volunteer Operations

```typescript
// Get volunteer profile
getVolunteerProfile(volunteerId: string): Promise<Volunteer>

// Create/update volunteer profile
createVolunteerProfile(volunteerId: string, data: Partial<Volunteer>): Promise<Volunteer>

// Get volunteer statistics
getVolunteerStats(volunteerId: string): Promise<VolunteerStats>
```

### Task Operations

```typescript
// Get all tasks with optional filters
getAllTasks(filters?: { projectId?: string; status?: string }): Promise<Task[]>

// Get single task
getTaskById(taskId: string): Promise<Task | null>
```

### Task Application (Sign-ups)

```typescript
// Check if volunteer already signed up for task
checkTaskSignUpExists(volunteerId: string, taskId: string): Promise<boolean>

// Apply for a task
applyForTask(
  volunteerId: string,
  taskId: string,
  volunteerName: string,
  volunteerEmail: string
): Promise<TaskApplication>
```

### Hour Logs

```typescript
// Get projects assigned to volunteer
getVolunteerProjects(volunteerId: string): Promise<Project[]>

// Log volunteer hours
logVolunteerHours(
  volunteerId: string,
  volunteerName: string,
  volunteerEmail: string,
  projectId: string,
  projectTitle: string,
  hoursWorked: number,
  description: string,
  taskId?: string
): Promise<HourLog>
```

### Admin Operations

```typescript
// Get all pending hour logs
getPendingHourLogs(filters?: { projectId?: string; volunteerId?: string }): Promise<HourLog[]>

// Approve hour log
approveHourLog(hourLogId: string, approvedBy: string): Promise<HourLog>

// Reject hour log
rejectHourLog(hourLogId: string, rejectionReason: string): Promise<HourLog>
```

---

## Component Reference

### TaskBrowser Component

Displays open tasks and allows volunteers to sign up.

**Status Checks:**
- Prevents duplicate sign-ups
- Shows "Already Applied" if volunteer already signed up
- Disables button for closed tasks

**Props:**
```typescript
interface TaskBrowserProps {
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
}
```

### LogHoursForm Component

Form for volunteers to log hours worked.

**Features:**
- Auto-loads projects volunteer is assigned to
- Validates hours > 0
- Defaults status to "Pending"
- Shows error if no projects assigned

**Props:**
```typescript
interface LogHoursFormProps {
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
}
```

### VerifyHours Component

Admin dashboard to review and approve/reject hour submissions.

**Features:**
- Shows all pending submissions
- Filterable by project and volunteer
- Inline rejection reason form
- Batch approval/rejection
- Updates project impact on approval
- Moves hours from pending to approved

**Props:**
```typescript
interface VerifyHoursProps {
  adminName: string;
  adminId: string;
}
```

### VolunteerDashboard Component

Personal dashboard for volunteers.

**Displays:**
- Total approved and pending hours
- Projects contributed to
- Recent task applications
- Dashboard stats (cardsView)
- Quick action buttons

**Props:**
```typescript
interface VolunteerDashboardProps {
  volunteerId: string;
}
```

---

## RBAC Implementation

Role-based access control is handled at the page level:

```typescript
// In volunteer pages
if (!userId || userRole !== 'volunteer') {
  router.push('/auth/login');
}

// In admin pages
if (!userId || userRole !== 'admin') {
  router.push('/auth/login');
}
```

**User roles stored in localStorage:**
- `userId`: Unique identifier
- `userRole`: 'volunteer', 'admin', or 'donor'
- `userName`: Display name
- `userEmail`: Email address

> **Note:** For production, integrate with proper Firebase Authentication and Firestore security rules.

---

## Security Rules (Firestore)

Recommended security rules for production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Volunteers collection
    match /volunteers/{volunteerId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == volunteerId || isAdmin();
    }
    
    // Tasks collection (anyone can read, only admins write)
    match /tasks/{taskId} {
      allow read: if request.auth != null;
      allow write: if isAdmin();
    }
    
    // Task Applications
    match /taskApplications/{applicationId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.volunteerId == request.auth.uid;
      allow update, delete: if isAdmin();
    }
    
    // Hour Logs
    match /hourLogs/{logId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.volunteerId == request.auth.uid;
      allow update: if isAdmin();
      allow delete: if isAdmin();
    }
    
    // Projects
    match /projects/{projectId} {
      allow read: if request.auth != null;
      allow write: if isAdmin();
    }
    
    // Helper function
    function isAdmin() {
      return request.auth.token.role == 'admin';
    }
  }
}
```

---

## Testing the Module

### 1. Create Test Data

In Firebase Console, manually create:
- A test volunteer user
- A test project
- 2-3 test tasks

### 2. Test Flow

1. **Apply for Task:**
   - Login as volunteer
   - Navigate to `/volunteer/tasks`
   - Click "Sign Up Now" on a task
   - Verify "Already Applied" appears

2. **Log Hours:**
   - Navigate to `/volunteer/log-hours`
   - Select a project
   - Enter hours (e.g., 2.5)
   - Add description
   - Submit
   - Verify status is "Pending"

3. **Verify Hours:**
   - Login as admin
   - Navigate to `/admin/verify-hours`
   - See pending submissions
   - Click "Approve" to approve
   - Verify hours move from pending to approved

4. **Dashboard:**
   - Login as volunteer
   - Navigate to `/volunteer/dashboard`
   - Verify stats update after approval

---

## Common Issues & Solutions

### Issue: Firebase Initialization Error
**Solution:** Ensure `.env.local` has all Firebase config values. Verify values match your Firebase project.

### Issue: "You have already signed up for this task"
**Solution:** This is correct behavior - duplicate prevention is working. User must be approved first before signing up for another task.

### Issue: Hours don't appear in approved count
**Solution:** Admins must approve the hours. Navigate to `/admin/verify-hours` and click "Approve".

### Issue: Projects list empty on Log Hours page
**Solution:** Volunteer must be approved for at least one task first. Task applications start as "pending".

---

## Integration with Existing CareBridge

### Database Integration
The volunteer module uses the existing Firestore database. The `projects` collection already exists.

### Authentication
Update the authentication system to:
1. Store user roles in Firestore custom claims or localStorage
2. Include `volunteerId` when creating volunteer profiles
3. Sync user data with volunteer profiles on first login

### UI Integration
Add navigation to volunteer module in sidebar:

```tsx
// In Sidebar.tsx
{userRole === 'volunteer' && (
  <>
    <Link href="/volunteer/dashboard">Dashboard</Link>
    <Link href="/volunteer/tasks">Browse Tasks</Link>
    <Link href="/volunteer/log-hours">Log Hours</Link>
  </>
)}

{userRole === 'admin' && (
  <Link href="/admin/verify-hours">Verify Hours</Link>
)}
```

---

## Future Enhancements

- [ ] Email notifications for hour approvals/rejections
- [ ] Volunteer certificate generation
- [ ] Hours export to PDF
- [ ] Task templates for recurring volunteer opportunities
- [ ] Volunteer skills matching algorithm
- [ ] Leaderboard for top volunteers
- [ ] Calendar view of volunteer commitments
- [ ] Mobile app

---

## Support

For issues or questions, refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
