# 🎯 CareBridge Volunteer Management Module - Complete Implementation Guide

## 📋 Implementation Status: ✅ COMPLETE

This document outlines the complete volunteer management lifecycle and how to test each component.

---

## 1️⃣ ARCHITECTURE OVERVIEW

### Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FIRESTORE DATABASE                          │
│ ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│ │volunteers│  │  tasks   │  │hourLogs  │  │projects  │            │
│ └──────────┘  └──────────┘  └──────────┘  └──────────┘            │
│       ▲            ▲              ▲              ▲                  │
└───────┼────────────┼──────────────┼──────────────┼──────────────────┘
        │            │              │              │
        │            │              │              │
   ┌────┴────────────┴──────────────┴──────────────┴─────────────────┐
   │         FRONTEND SERVER ACTIONS (volunteer.ts)                  │
   └───────────┬──────────────────────────────────────────────────────┘
               │
        ┌──────┴────────────────────────────────────────────────┐
        │                                                        │
   ┌────┴─────────────────┐                    ┌────────────────┴───┐
   │  VOLUNTEER ROUTES    │                    │   ADMIN ROUTES      │
   ├────────────────────────┤                   ├─────────────────────┤
   │ /projects             │                   │ /admin/verify       │
   │ /volunteer/tasks      │                   │                     │
   │ /volunteer/log-hours  │                   │                     │
   │ /profile              │                   │                     │
   │ /volunteer/dashboard  │                   │                     │
   └───────────────────────┘                   └─────────────────────┘
```

---

## 2️⃣ COMPONENTS & ROUTES

### ✅ Routes Implemented

| Route | Component | Purpose | User Role |
|-------|-----------|---------|-----------|
| `/projects` | TaskBrowser | Browse available volunteer tasks | Volunteer |
| `/volunteer/tasks` | TaskBrowser (legacy) | Browse available tasks | Volunteer |
| `/volunteer/log-hours` | LogHoursForm | Report hours worked | Volunteer |
| `/volunteer/dashboard` | VolunteerDashboard (legacy) | View profile & history | Volunteer |
| `/profile` | VolunteerDashboard | View personal impact dashboard | Volunteer |
| `/admin/verify` | VerifyHours | Review pending hour submissions | Admin |
| `/admin/verify-hours` | VerifyHours (legacy) | Review pending submissions | Admin |

### ✅ UI Components Implemented

| Component | File | Purpose |
|-----------|------|---------|
| `TaskBrowser` | `/app/components/volunteer/TaskBrowser.tsx` | Task marketplace with sign-up functionality |
| `LogHoursForm` | `/app/components/volunteer/LogHoursForm.tsx` | Form to log hours with date picker |
| `VolunteerDashboard` | `/app/components/volunteer/VolunteerDashboard.tsx` | Profile dashboard with impact metrics |
| `VerifyHours` | `/app/components/volunteer/VerifyHours.tsx` | Admin panel for hour verification |
| `Sidebar` | `/app/components/Sidebar.tsx` | Navigation menu (role-aware routing) |

### ✅ Server Actions (Firestore Operations)

| Function | File | Purpose |
|----------|------|---------|
| `getAllTasks()` | `/app/lib/actions/volunteer.ts` | Fetch all available tasks |
| `applyForTask()` | `/app/lib/actions/volunteer.ts` | Volunteer signs up for a task |
| `checkTaskSignUpExists()` | `/app/lib/actions/volunteer.ts` | Prevent duplicate applications |
| `logVolunteerHours()` | `/app/lib/actions/volunteer.ts` | Create hour log entry (status: pending) |
| `getVolunteerHourLogs()` | `/app/lib/actions/volunteer.ts` | Fetch volunteer's log history |
| `getPendingHourLogs()` | `/app/lib/actions/volunteer.ts` | Admin fetches pending logs |
| `approveHourLog()` | `/app/lib/actions/volunteer.ts` | Admin approves log (updates volunteer & project) |
| `rejectHourLog()` | `/app/lib/actions/volunteer.ts` | Admin rejects log with reason |
| `getVolunteerProfile()` | `/app/lib/actions/volunteer.ts` | Fetch volunteer details |
| `getVolunteerStats()` | `/app/lib/actions/volunteer.ts` | Get approval/pending hours & projects |
| `getVolunteerProjects()` | `/app/lib/actions/volunteer.ts` | Fetch projects volunteer joined |

### ✅ Data Types

| Type | File | Description |
|------|------|-------------|
| `Volunteer` | `/app/lib/types/volunteer.ts` | User profile with hours & tasks |
| `Task` | `/app/lib/types/volunteer.ts` | Volunteer opportunity in a project |
| `HourLog` | `/app/lib/types/volunteer.ts` | Time logged for a project (pending/approved/rejected) |
| `Project` | `/app/lib/types/volunteer.ts` | NGO project with total impact hours |
| `TaskApplication` | `/app/lib/types/volunteer.ts` | Volunteer application to a task |
| `VolunteerStats` | `/app/lib/types/volunteer.ts` | Dashboard metrics |

---

## 3️⃣ USER JOURNEYS

### 🟢 Journey 1: Volunteer Task Sign-Up

```
Volunteer Logs In
        ↓
Navigate to /projects (Sidebar → "Projects")
        ↓
TaskBrowser Component Loads
  - Fetches all tasks from Firestore (tasks collection)
  - Displays cards with task title, description, skills, status
        ↓
Volunteer Clicks "Sign Up Now" on a task
        ↓
applyForTask() server action executes:
  1. Checks if volunteer already signed up (prevents duplicates)
  2. Creates entry in taskApplications collection
  3. Updates task with volunteer ID
  4. Updates volunteer's appliedTasks array
  5. Shows success message
        ↓
Button Changes to "✓ Already Applied"
```

**Firestore Changes:**
- `tasks/{taskId}` → signedUpVolunteers array updated
- `volunteers/{volunteerId}` → appliedTasks array updated
- `taskApplications/{newId}` → new record created with status: "pending"

---

### 🟡 Journey 2: Volunteer Logs Hours

```
Volunteer Logs In
        ↓
Navigate to /volunteer/log-hours (Dashboard link or direct URL)
        ↓
LogHoursForm Component Loads
  - getVolunteerProjects() fetches projects they joined
  - Displays dropdown of assigned projects
        ↓
Volunteer Selects:
  - Project from dropdown
  - Date of work (date picker)
  - Hours spent (number input)
  - Work description (textarea)
        ↓
Volunteer Clicks "Submit Hours"
        ↓
logVolunteerHours() server action executes:
  1. Validates hours > 0
  2. Creates HourLog in hourLogs collection:
     {
       volunteerId, volunteerName, volunteerEmail,
       projectId, projectTitle,
       workDate, hoursWorked, description,
       status: "pending",
       loggedAt: serverTimestamp()
     }
  3. Updates volunteer.pendingHours += hoursWorked
  4. Shows success & redirects to /volunteer/dashboard
        ↓
Hour Log Shown as YELLOW "PENDING" Badge
```

**Firestore Changes:**
- `hourLogs/{newId}` → new record created
- `volunteers/{volunteerId}` → pendingHours incremented

---

### 🔵 Journey 3: Admin Verifies Hours

```
Admin Logs In
        ↓
Navigate to /admin/verify (Sidebar → "Verify Hours")
        ↓
VerifyHours Component Loads
  - getPendingHourLogs() fetches all pending submissions
  - Displays each pending log in a card with:
    * Volunteer name & email
    * Project name
    * Work date, hours, submission time
    * Work description
    * Two buttons: "✓ Approve" or "✕ Reject"
        ↓
Admin Reviews Each Log
        ↓
Option A: APPROVE
  - Clicks "✓ Approve"
  - approveHourLog() server action executes:
    1. Updates HourLog: status = "approved", approvedAt, approvedBy
    2. Updates volunteer:
       - approvedHours += hoursWorked
       - pendingHours -= hoursWorked
    3. Updates project: totalImpact += hoursWorked
  - Card refreshes with GREEN "APPROVED" badge
        ↓
Option B: REJECT
  - Clicks "✕ Reject"
  - Modal/form appears for rejection reason
  - Enters reason and confirms
  - rejectHourLog() server action executes:
    1. Updates HourLog: status = "rejected", rejectionReason, rejectedAt
    2. Updates volunteer: pendingHours -= hoursWorked
  - Card refreshes with RED "REJECTED" badge
```

**Firestore Changes (Approve):**
- `hourLogs/{logId}` → status, approvedAt, approvedBy updated
- `volunteers/{volunteerId}` → approvedHours +, pendingHours -
- `projects/{projectId}` → totalImpact incremented

**Firestore Changes (Reject):**
- `hourLogs/{logId}` → status, rejectionReason, rejectedAt updated
- `volunteers/{volunteerId}` → pendingHours decremented

---

### 🟣 Journey 4: Volunteer Views Impact Dashboard

```
Volunteer Logs In
        ↓
Navigate to /profile (Sidebar → "Profile")
        ↓
VolunteerDashboard Component Loads
  - getVolunteerProfile() fetches user data
  - getVolunteerStats() fetches metrics:
    * totalApprovedHours
    * totalPendingHours
    * projectsContributedTo
    * completedTasks
  - getVolunteerProjects() fetches project list
  - getVolunteerHourLogs() fetches log history
        ↓
Dashboard Displays:
  ✅ Four Stats Cards:
     - "APPROVED HOURS" (green, big number)
     - "PENDING HOURS" (yellow, big number)
     - "PROJECTS" (blue, count)
     - "COMPLETED TASKS" (purple, count)
  ✅ Action Buttons:
     - "Browse & Sign Up for Tasks" → /projects
     - "Log Your Volunteer Hours" → /volunteer/log-hours
  ✅ Projects Section:
     - List of all projects they contributed to
     - Project status, description, impact hours
  ✅ Current Tasks Section:
     - List of tasks they've signed up for
     - Status badges (PENDING, ACTIVE, etc.)
  ✅ Hour Log History Section:
     - Recent logs with APPROVED/PENDING/REJECTED badges
     - Work date, hours, project, description
```

---

## 4️⃣ COMPLETE UI TESTING CHECKLIST

### Pre-Test Setup

**Requirements:**
- ✅ Frontend running: `npm run dev` (should be on http://localhost:3000)
- ✅ Firebase Firestore configured with test data OR emulator running
- ✅ Two test users created:
  1. **Volunteer User**: `role: "volunteer"` in localStorage/Firebase
  2. **Admin User**: `role: "admin"` in localStorage/Firebase

**Test Data Needed in Firestore:**
```javascript
// tasks collection - 2-3 open tasks
{
  id: "task-001",
  projectId: "proj-001",
  title: "Community Cleanup",
  description: "Help clean local park",
  status: "open",
  priority: "high",
  skillsRequired: ["teamwork", "outdoors"],
  volunteerCount: 3,
  maxVolunteers: 10,
  hoursRequired: 4,
  startDate: new Date(),
  signedUpVolunteers: []
}

// projects collection - 1 project
{
  id: "proj-001",
  title: "Local Community Service",
  description: "Improving our neighborhood",
  status: "active",
  totalImpact: 0,
  startDate: new Date()
}

// volunteers collection - 1 volunteer (auto-created or seed)
{
  id: "vol-001",
  email: "volunteer@test.com",
  firstName: "Jane",
  lastName: "Doe",
  role: "volunteer",
  approvedHours: 0,
  pendingHours: 0,
  appliedTasks: []
}
```

---

### ✅ TEST 1: Volunteer Task Sign-Up Flow

**Scenario:** Volunteer browses tasks and signs up for one

**Steps:**
1. Log in as volunteer user (localStorage should have userId, userName, userRole="volunteer")
2. Click "Projects" in sidebar
3. **Verify:** TaskBrowser loads with available tasks
4. **Verify:** See task cards with:
   - Title, description
   - Priority badge (RED/YELLOW/GREEN)
   - Status indicator ("🟢 Open")
   - Volunteer count
   - "Sign Up Now" button

5. Click "Sign Up Now" on a task
6. **Verify:** Button changes to "✓ Already Applied" (disabled)
7. **Verify:** Success toast/message appears

**Checking Firestore (in Firebase Console):**
- Collection `taskApplications` → New document created with:
  - `volunteerId: "vol-001"`
  - `taskId: "task-001"`
  - `status: "pending"`
  - `appliedAt: <timestamp>`
- Collection `tasks` → Document `task-001`:
  - `volunteerCount` increased by 1
  - `signedUpVolunteers` array includes volunteer ID
- Collection `volunteers` → Document `vol-001`:
  - `appliedTasks` array includes task ID

**Pass Criteria:** ✅ All Firestore updates correct, button state changed

---

### ✅ TEST 2: Volunteer Logs Hours

**Scenario:** Volunteer logs hours spent on approved project

**Pre-requisite:** Volunteer must have signed up for at least one task
(Note: In a real system, task application must be approved first)

**Steps:**
1. As volunteer, click "Log Your Volunteer Hours" button on dashboard OR go to `/volunteer/log-hours`
2. **Verify:** Form loads with:
   - Project dropdown (populated if volunteer joined projects)
   - Date picker (defaults to today)
   - Hours input (step 0.5, min 0.5)
   - Description textarea
3. Fill form:
   - Select a project
   - Change date to 3 days ago
   - Enter 2.5 hours
   - Enter description: "Helped organize community event"
4. Click "Submit Hours"
5. **Verify:** Form shows "✓ Hours logged successfully! Redirecting to dashboard..."
6. **Verify:** Redirected to `/profile` or `/volunteer/dashboard`

**Checking Firestore:**
- Collection `hourLogs` → New document created with:
  - `volunteerId: "vol-001"`
  - `hoursWorked: 2.5`
  - `workDate: <3 days ago>`
  - `status: "pending"`
  - `description: "Helped organize community event"`
- Collection `volunteers` → Document `vol-001`:
  - `pendingHours: 2.5` (was 0)

**Pass Criteria:** ✅ HourLog created, volunteer.pendingHours updated

---

### ✅ TEST 3: Volunteer Profile Shows Impact

**Scenario:** Volunteer views their dashboard after logging hours

**Steps:**
1. As volunteer, navigate to `/profile`
2. **Verify:** VolunteerDashboard loads with:
   - Profile header (name, email, bio)
   - Four stat cards:
     - APPROVED HOURS: 0h (green)
     - PENDING HOURS: 2.5h (yellow) ← from test 2
     - PROJECTS: 1 (blue)
     - COMPLETED TASKS: 0 (purple)
   - Action buttons visible
   - "Projects Contributed To" section shows project
   - "Current Tasks" section lists signed-up tasks
   - "Hour Log History" section shows:
     - Recent entry with 2.5h
     - YELLOW "PENDING" badge
     - Work date, description, project name

3. **Verify:** Hour log entry shows:
   - Project name correct
   - Hours: 2.5h
   - Status badge: PENDING (yellow)
   - Description visible

**Pass Criteria:** ✅ All metrics loaded, hour log visible with correct status

---

### ✅ TEST 4: Admin Reviews & Approves Hours

**Scenario:** Admin approves volunteer's pending hour log

**Steps:**
1. Log in as admin user (localStorage: userRole="admin")
2. Click "Verify Hours" in sidebar
3. **Verify:** VerifyHours admin panel loads with:
   - "Verify Volunteer Hours" header
   - Filter section (by project, by volunteer)
   - Pending logs displayed as cards

4. **Verify:** Pending log card shows:
   - Volunteer name & email
   - Project name
   - Work Date: 3 days ago
   - Submitted On: today
   - Hours Logged: 2.5h
   - Task ID: (if applicable)
   - Description in blue box
   - TWO buttons: "✓ Approve" and "✕ Reject"

5. Click "✓ Approve"
6. **Verify:** Spinner appears briefly, then card updates:
   - Badge changes to GREEN "APPROVED"
   - Timestamp shows "Approved At: <today>"
   - Admin name shown

**Checking Firestore:**
- Collection `hourLogs` → Document updated:
  - `status: "approved"`
  - `approvedAt: <timestamp>`
  - `approvedBy: "admin-username"`
- Collection `volunteers` → Document `vol-001` updated:
  - `approvedHours: 2.5` (was 0)
  - `pendingHours: 0` (was 2.5)
- Collection `projects` → Document `proj-001` updated:
  - `totalImpact: 2.5` (was 0)

**Pass Criteria:** ✅ Hour log approved, volunteer hours updated, project impact incremented

---

### ✅ TEST 5: Volunteer Profile Shows Approved Hours

**Scenario:** Volunteer sees their approved hours in profile

**Steps:**
1. As volunteer, navigate to `/profile`
2. **Verify:** Stats updated:
   - APPROVED HOURS: 2.5h (green, was 0)
   - PENDING HOURS: 0h (yellow, was 2.5)
3. **Verify:** Hour log entry now shows:
   - GREEN "APPROVED" badge (was yellow)

**Pass Criteria:** ✅ Approved hours reflected in profile

---

### ✅ TEST 6: Admin Rejects Hours

**Scenario:** Admin rejects another volunteer's hour log with reason

**Pre-requisite:** Another hour log in pending status

**Steps:**
1. As admin, go to `/admin/verify`
2. Click "✕ Reject" on a pending log
3. **Verify:** Modal/form appears for rejection reason
4. Enter reason: "Hours exceed project requirement"
5. Click "Confirm Reject"
6. **Verify:** Spinner appears, then card updates:
   - Badge changes to RED "REJECTED"
   - Rejection reason displayed below

**Checking Firestore:**
- Collection `hourLogs` → Document updated:
  - `status: "rejected"`
  - `rejectionReason: "Hours exceed project requirement"`
  - `rejectedAt: <timestamp>`
- Collection `volunteers` → Affected volunteer's document:
  - `pendingHours` decremented back (removed from pending)

**Pass Criteria:** ✅ Log rejected, person's pendingHours reverses

---

### ✅ TEST 7: Admin Filters Pending Logs

**Scenario:** Admin narrows down reviews by project or volunteer

**Steps:**
1. As admin, go to `/admin/verify`
2. Click "Filter by Project" dropdown
3. **Verify:** Lists available projects from pending logs
4. Select one project
5. **Verify:** Showing only logs for that project
6. Click "Refresh" button
7. **Verify:** Logs reload, filters persist

**Pass Criteria:** ✅ Filtering works correctly

---

### ✅ TEST 8: Navigation Role-Based Access

**Scenario:** Verify sidebar shows correct links for each role

**Steps - Volunteer:**
1. Log in as volunteer
2. **Verify:** Sidebar shows:
   - Dashboard
   - Profile ✅
   - Donations
   - Projects ✅
   - NO "Verify Hours" or "Financial Reports"

**Steps - Admin:**
1. Log in as admin
2. **Verify:** Sidebar shows:
   - Dashboard
   - NO "Profile"
   - Donations
   - NO "Projects"
   - Verify Hours ✅
   - Financial Reports ✅

**Pass Criteria:** ✅ Role-appropriate links shown, restricted routes not visible

---

### ✅ TEST 9: End-to-End: Full Volunteer Lifecycle

**Scenario:** Complete journey from task sign-up to approval

**Steps:**
1. **Volunteer Signs Up:** Go to `/projects`, sign up for task
2. **Volunteer Logs Hours:** Go to `/volunteer/log-hours`, log 3.5 hours for work done yesterday
3. **Volunteer Checks Profile:** Navigate to `/profile`, verify PENDING HOURS = 3.5h
4. **Admin Reviews:** Log in as admin, go to `/admin/verify`, see pending log
5. **Admin Approves:** Click approve
6. **Verify Final State:**
   - Volunteer profile: APPROVED HOURS = 3.5h, PENDING HOURS = 0h
   - Project: totalImpact = 3.5h
   - Hour log: GREEN "APPROVED" badge
   - Admin panel: log disappears from pending (no longer shown)

**Pass Criteria:** ✅ Complete lifecycle works end-to-end

---

## 5️⃣ TROUBLESHOOTING

### Issue: Tasks not loading in `/projects`
**Check:**
- Are there documents in `tasks` collection? Use Firebase Console
- Are tasks marked as `status: "open"`?
- Check browser console for errors

### Issue: "No projects available" in log hours form
**Check:**
- Did volunteer sign up for any tasks? Check `volunteers/{id}.appliedTasks`
- Do signed-up tasks have an associated project? Check `projects` collection
- Are task applications in "approved" or "completed" status?

### Issue: Admin doesn't see pending logs
**Check:**
- Are there hour logs with `status: "pending"`? Check `hourLogs` collection
- Is user logged in as admin? Check localStorage `userRole = "admin"`
- Check browser console for Firestore errors

### Issue: After approval, volunteer still sees PENDING badge
**Check:**
- Hard refresh browser (Ctrl+F5)
- Check that `hourLogs` doc has `status: "approved"`
- Verify volunteer's `pendingHours` was decremented in Firestore

---

## 6️⃣ SUCCESS CHECKLIST

✅ Volunteer can browse tasks and sign up
✅ Volunteer can log hours (form validation works)
✅ Logged hours appear as "PENDING" in profile
✅ Admin can see pending hours in verification dashboard
✅ Admin can approve hours (updates volunteer & project)
✅ Admin can reject hours (reverses pending count)
✅ Approved hours appear in volunteer profile
✅ Project impact hours increment on approval
✅ Navigation is role-aware (volunteer/admin see correct links)
✅ End-to-end lifecycle works smoothly
✅ No console errors during workflows
✅ Firestore collections updated correctly

---

## 7️⃣ QUICK START TEST (5 MINUTES)

**If you want to verify everything in under 5 minutes:**

1. **Add test data to Firestore manually:**
   - Create one task in `tasks` collection (status: "open")
   - Create one project in `projects` collection
   - Create one volunteer doc in `volunteers` collection

2. **Run as volunteer:**
   - Go to `/projects` → Sign up for task
   - Go to `/volunteer/log-hours` → Log 1 hour
   - Go to `/profile` → See PENDING HOURS = 1h

3. **Run as admin:**
   - Go to `/admin/verify` → Approve the log
   - Verify in Firestore: volunteer.approvedHours = 1h

**If all 3 steps work → ✅ Module is complete and functional**

