# Volunteer Management Module - Quick Reference

## Routes

| Route | Role | Purpose |
|-------|------|---------|
| `/volunteer/dashboard` | Volunteer | Personal dashboard with stats |
| `/volunteer/tasks` | Volunteer | Browse and sign up for tasks |
| `/volunteer/log-hours` | Volunteer | Log volunteer hours |
| `/admin/verify-hours` | Admin | Review and approve/reject hours |

## Key Features

### 1. Apply for Task ✅
```typescript
// User signs up for a task
applyForTask(volunteerId, taskId, name, email)
// Result: TaskApplication created with status "pending"

// Duplicate prevention:
checkTaskSignUpExists(volunteerId, taskId) // Returns boolean
```

### 2. Log Hours ⏰
```typescript
// Volunteer logs completed work
logVolunteerHours(
  volunteerId,
  name,
  email,
  projectId,
  projectTitle,
  hoursWorked,
  description
)
// Result: HourLog created with status "pending"
// Hours added to volunteer.pendingHours
```

### 3. Verify Hours (Admin) ✓
```typescript
// Admin reviews pending submissions
getPendingHourLogs() // Get all pending logs

// Admin approves:
approveHourLog(hourLogId, approvedBy)
// Result:
// - HourLog status → "approved"
// - Volunteer.pendingHours → -hoursWorked
// - Volunteer.approvedHours → +hoursWorked
// - Project.totalImpact → +hoursWorked

// Admin rejects:
rejectHourLog(hourLogId, rejectionReason)
// Result:
// - HourLog status → "rejected"
// - Volunteer.pendingHours → -hoursWorked
```

### 4. Volunteer Dashboard 📊
```typescript
// Displays
getVolunteerStats() // Get stats
getVolunteerProfile() // Get profile
getVolunteerProjects() // Get contributed projects

// Shows:
// - Total approved hours
// - Pending hours waiting approval
// - Number of projects contributed to
// - Completed tasks count
// - List of projects with impact
// - Task applications status
```

---

## TypeScript Types

```typescript
type UserRole = 'admin' | 'volunteer' | 'donor';
type TaskStatus = 'open' | 'in-progress' | 'completed' | 'cancelled';
type HourLogStatus = 'pending' | 'approved' | 'rejected';
type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'completed';

interface Volunteer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  appliedTasks: string[];      // Task IDs
  approvedHours: number;       // Sum of approved hours
  pendingHours: number;        // Sum of pending hours
  createdAt: Date;
  updatedAt: Date;
}

interface Task {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  volunteerCount: number;
  maxVolunteers?: number;
  priority: 'low' | 'medium' | 'high';
  signedUpVolunteers: string[];
  createdAt: Date;
  updatedAt: Date;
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
  rejectionReason?: string;
}
```

---

## Component Usage

### TaskBrowser
```tsx
import { TaskBrowser } from '@/app/components/volunteer/TaskBrowser';

<TaskBrowser
  volunteerId="vol-123"
  volunteerName="John Doe"
  volunteerEmail="john@example.com"
/>
```

### LogHoursForm
```tsx
import { LogHoursForm } from '@/app/components/volunteer/LogHoursForm';

<LogHoursForm
  volunteerId="vol-123"
  volunteerName="John Doe"
  volunteerEmail="john@example.com"
/>
```

### VerifyHours
```tsx
import { VerifyHours } from '@/app/components/volunteer/VerifyHours';

<VerifyHours
  adminName="Admin User"
  adminId="admin-123"
/>
```

### VolunteerDashboard
```tsx
import { VolunteerDashboard } from '@/app/components/volunteer/VolunteerDashboard';

<VolunteerDashboard volunteerId="vol-123" />
```

---

## Firestore Collections

### volunteers/
```json
{
  "email": "volunteer@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "volunteer",
  "appliedTasks": ["task-1", "task-2"],
  "approvedHours": 24.5,
  "pendingHours": 5.0,
  "createdAt": Timestamp,
  "updatedAt": Timestamp
}
```

### tasks/
```json
{
  "projectId": "proj-123",
  "title": "Beach Cleanup",
  "status": "open",
  "volunteerCount": 5,
  "priority": "high",
  "signedUpVolunteers": ["vol-1", "vol-2"],
  "createdAt": Timestamp
}
```

### taskApplications/
```json
{
  "taskId": "task-123",
  "projectId": "proj-123",
  "volunteerId": "vol-456",
  "volunteerName": "John Doe",
  "status": "pending",
  "appliedAt": Timestamp
}
```

### hourLogs/
```json
{
  "volunteerId": "vol-456",
  "projectId": "proj-123",
  "hoursWorked": 3.5,
  "description": "Cleaned beach area B",
  "status": "pending",
  "loggedAt": Timestamp,
  "approvedAt": Timestamp,
  "approvedBy": "admin-789"
}
```

---

## Error Handling

Common errors and handling:

```typescript
try {
  await applyForTask(volunteerId, taskId, name, email);
} catch (error) {
  if (error.message.includes('already signed up')) {
    // Show: Already applied for this task
  }
}

try {
  await logVolunteerHours(...);
} catch (error) {
  if (error.message.includes('Hours worked must')) {
    // Show: Hours must be > 0
  }
  if (error.message.includes('not assigned')) {
    // Show: Sign up for tasks first
  }
}
```

---

## Best Practices

### ✅ DO
- Check for duplicate sign-ups before applying
- Validate hours > 0 before logging
- Show loading states during async operations
- Provide clear error messages
- Use TypeScript for type safety
- Batch Firestore writes where possible
- Implement RBAC at page level

### ❌ DON'T
- Allow negative hours
- Submit duplicate applications
- Update hours without admin approval
- Expose admin operations in volunteer UI
- Store sensitive data in localStorage
- Make multiple Firestore calls in loops

---

## Testing Checklist

- [ ] Volunteer can sign up for task
- [ ] Duplicate sign-up prevented
- [ ] Volunteer can log hours
- [ ] Hours default to "pending"
- [ ] Admin can see pending logs
- [ ] Admin can approve hours
- [ ] Approved hours appear in dashboard
- [ ] Admin can reject with reason
- [ ] Project impact increases on approval
- [ ] Volunteer dashboard shows correct stats
- [ ] Filters work on admin dashboard
- [ ] RBAC redirects unauthorized users

---

## File Locations

```
frontend/
├── .env.local.example              ← Copy to .env.local
├── app/
│   ├── lib/
│   │   ├── firebase.ts             ← Firebase config
│   │   ├── types/volunteer.ts      ← TypeScript types
│   │   └── actions/volunteer.ts    ← Server Actions
│   ├── components/volunteer/
│   │   ├── TaskBrowser.tsx         ← Browse tasks
│   │   ├── LogHoursForm.tsx        ← Log hours
│   │   ├── VerifyHours.tsx         ← Admin verify
│   │   └── VolunteerDashboard.tsx  ← Dashboard
│   ├── volunteer/
│   │   ├── tasks/page.tsx
│   │   ├── log-hours/page.tsx
│   │   └── dashboard/page.tsx
│   └── admin/
│       └── verify-hours/page.tsx
└── VOLUNTEER_SETUP.md              ← Full guide
```

---

## Debugging Tips

### Enable server logs:
```typescript
console.log('Fetching tasks...', error);
// Check browser console and server logs in terminal
```

### Check Firestore directly:
1. Go to Firebase Console
2. Select Collections
3. Inspect documents to verify data

### Verify auth context:
```typescript
console.log('Current user:', localStorage.getItem('userId'));
console.log('User role:', localStorage.getItem('userRole'));
```

### Use React DevTools:
- Check component props
- Verify state updates
- Profile performance

---

## Next Steps

1. [✅] Install Firebase SDK
2. [✅] Create `.env.local` with Firebase config
3. [✅] Create Firestore collections
4. [✅] Update auth system to store roles
5. [✅] Add navigation links
6. [✅] Test the module
7. [✅] Deploy to production

See `VOLUNTEER_SETUP.md` for detailed setup.
