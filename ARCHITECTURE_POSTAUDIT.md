# CareBridge - System Architecture (Post-Audit)

## Authentication Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CareBridge Auth System                   │
└─────────────────────────────────────────────────────────────┘

┌──────────────────────────────┐
│   SIGNUP FLOW (IMPROVED)     │
├──────────────────────────────┤
│ 1. User fills signup form    │
│    - name, email, password   │
│    - role selection          │
│                              │
│ 2. Frontend validates        │
│    - Email format            │
│    - Password (8+ chars)     │
│    - Uppercase, lowercase    │
│    - Number, special char    │
│                              │
│ 3. Firebase check            │
│    - Email already exists?   │
│    - Prevent duplicates      │
│                              │
│ 4. Password hashing          │
│    - bcryptjs (10 rounds)    │
│    - Plain never exposed     │
│                              │
│ 5. Firestore creation        │
│    - Create "users" doc      │
│    - Create role-specific    │
│      profile if needed       │
│    - NEW: Immediate profile  │
│                              │
│ 6. Session setup             │
│    - Generate token          │
│    - localStorage (safe)     │
│    - Redirect /dashboard     │
└──────────────────────────────┘

                  ↓

┌──────────────────────────────┐
│    LOGIN FLOW (SECURED)      │
├──────────────────────────────┤
│ 1. User enters credentials   │
│    - email, password         │
│                              │
│ 2. Query Firestore           │
│    - Look up user by email   │
│    - NEW: Database verified  │
│                              │
│ 3. Check existence           │
│    - Email not found?        │
│    - Error: "Sign up first"  │
│                              │
│ 4. Check status              │
│    - Account active?         │
│    - NEW: Status verified    │
│                              │
│ 5. Password verification     │
│    - bcryptjs.compare()      │
│    - NEW: Secure comparison  │
│    - Wrong? Error: specific  │
│                              │
│ 6. Session setup             │
│    - Generate token          │
│    - Store role info         │
│    - Redirect /dashboard     │
└──────────────────────────────┘

                  ↓

┌──────────────────────────────┐
│  PROTECTED ROUTE FLOW        │
├──────────────────────────────┤
│ 1. User visits /profile      │
│                              │
│ 2. Check authentication      │
│    - localStorage.authToken? │
│    - Session valid?          │
│                              │
│ 3. Check authorization       │
│    - Required role?          │
│    - /profile needs volunteer│
│    - Has correct role?       │
│                              │
│ 4. Grant/Deny access        │
│    - Pass: Show page         │
│    - Fail: /auth/login       │
└──────────────────────────────┘
```

---

## Database Schema (Post-Audit)

```
┌─────────────────────────────────────────────────────────────┐
│                FIRESTORE COLLECTIONS                        │
└─────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ users (AUTHORITATIVE AUTH RECORDS)              │
├──────────────────────────────────────────────────┤
│ Document ID: email (unique key)                  │
│                                                  │
│ Fields:                                          │
│ ├─ id: "user-1234567-abc123"                    │
│ ├─ email: "john@example.com" (primary key)      │
│ ├─ firstName: "John"                            │
│ ├─ lastName: "Doe"                              │
│ ├─ password: "$2a$10$...bcryptjs_hash...$"      │
│ ├─ role: "volunteer" | "admin" | "donor"       │
│ ├─ active: true | false                         │
│ ├─ createdAt: Timestamp                         │
│ └─ updatedAt: Timestamp                         │
│                                                  │
│ ✅ NEW: All passwords hashed                    │
│ ✅ NEW: Account status tracked                  │
└──────────────────────────────────────────────────┘
                        ↓
                   [ONE-TO-MANY]
                        ↓
┌────────────────────────────────────────┐
│ volunteers (ROLE-SPECIFIC)             │
├────────────────────────────────────────┤
│ Document ID: userId                    │
│ (Only created if role = "volunteer")   │
│                                        │
│ Fields:                                │
│ ├─ id: "user-1234567-abc123"          │
│ ├─ email: "john@example.com"          │
│ ├─ firstName: "John"                  │
│ ├─ lastName: "Doe"                    │
│ ├─ role: "volunteer"                  │
│ ├─ appliedTasks: ["task-1", "task-2"] │
│ ├─ approvedHours: 24                  │
│ ├─ pendingHours: 8                    │
│ ├─ createdAt: Timestamp               │
│ └─ updatedAt: Timestamp               │
│                                        │
│ ✅ NEW: Created on signup              │
└────────────────────────────────────────┘
                        ↓
                   [ONE-TO-MANY]
                        ↓
┌────────────────────────────────────────┐
│ hourLogs (TRACKED WORK)                │
├────────────────────────────────────────┤
│ Document ID: auto-assigned             │
│                                        │
│ Fields:                                │
│ ├─ volunteerId: "user-1234567-abc123" │
│ ├─ volunteerEmail: "john@example.com" │
│ ├─ volunteerName: "John Doe"          │
│ ├─ projectId: "proj-123"              │
│ ├─ projectTitle: "Community Garden"   │
│ ├─ taskId: "task-1"                   │
│ ├─ workDate: Date (when done)         │
│ ├─ hoursWorked: 4                     │
│ ├─ description: "Planted vegetables"  │
│ ├─ status: "pending"|"approved"|...   │
│ ├─ loggedAt: Timestamp                │
│ ├─ approvedAt: Timestamp (if approved)│
│ └─ approvedBy: "admin-id"             │
│                                        │
│ ✅ Tracks volunteer contributions     │
└────────────────────────────────────────┘
```

---

## Navigation & Routes (Consolidated)

```
┌────────────────────────────────────────────────────┐
│           CANONICAL ROUTES (SINGLE)                │
└────────────────────────────────────────────────────┘

ALL USERS:
├─ /                          (Public landing page)
├─ /auth/login                (Login page)
├─ /auth/signup               (Sign up page)
└─ /dashboard                 (Role-specific dashboard)

VOLUNTEERS ONLY:
├─ /profile                   (Profile & stats) ✅ CANONICAL
├─ /projects                  (Browse tasks)
└─ /volunteer/log-hours       (Log hours)

ADMINS ONLY:
├─ /admin/verify              (Verify hours) ✅ CANONICAL
└─ /admin/reports             (Financial reports)

DONORS ONLY:
└─ /donations                 (Make donations)

┌────────────────────────────────────────────────────┐
│       DEPRECATED ROUTES (REDIRECT)                 │
└────────────────────────────────────────────────────┘

/volunteer/dashboard    → REDIRECTS TO → /profile
/admin/verify-hours     → REDIRECTS TO → /admin/verify

✅ Prevents broken links
✅ Maintains backward compatibility
✅ Reduces confusion
```

---

## Role-Based Navigation (Sidebar)

```
┌─────────────────────────────────────────────────────┐
│              ROLE-BASED SIDEBAR                     │
└─────────────────────────────────────────────────────┘

👤 VOLUNTEER LOGIN
├─ 📊 Dashboard
├─ 👤 My Profile            [VOLUNTEER ONLY]
├─ 📁 Browse Tasks          [VOLUNTEER ONLY]
├─ ⏱️  Log Hours             [VOLUNTEER ONLY]
└─ [LOGOUT]

👑 ADMIN LOGIN
├─ 📊 Dashboard
├─ ✅ Verify Hours          [ADMIN ONLY]
├─ 📈 Financial Reports     [ADMIN ONLY]
└─ [LOGOUT]

💰 DONOR LOGIN
├─ 📊 Dashboard
├─ 💰 Donations             [DONOR ONLY]
└─ [LOGOUT]

✅ Each role sees ONLY their links
✅ No confusion about available features
✅ Consistent with /admin/* route protection
```

---

## Password Validation (Real-Time)

```
┌──────────────────────────────────┐
│  PASSWORD REQUIREMENTS           │
└──────────────────────────────────┘

AS USER TYPES PASSWORD:

❌ "password"        → Red indicators
   ✗ Length: 8 chars needed
   ✗ Uppercase: Need A-Z
   ✗ Number: Need 0-9
   ✗ Special: Need !@#$%^&*

⚠️ "MyPass12"        → Mostly red
   ✓ Length: 8 chars ✓
   ✓ Uppercase: M ✓
   ✓ Lowercase: yass ✓
   ✓ Number: 12 ✓
   ✗ Special: !@#$%^&* needed

✅ "MyPass123!"      → All green
   ✓ Length: 9 chars ✓
   ✓ Uppercase: M ✓
   ✓ Lowercase: yass ✓
   ✓ Number: 123 ✓
   ✓ Special: ! ✓

[Sign Up Button: ENABLED - User can submit]
```

---

## Security Comparison

```
┌─────────────────────────────────────────────────────────┐
│              BEFORE vs AFTER                           │
└─────────────────────────────────────────────────────────┘

SIGNUP PAGE:
┌─────────────────────┬──────────────────────┐
│ BEFORE              │ AFTER                │
├─────────────────────┼──────────────────────┤
│ ❌ No hashing      │ ✅ bcryptjs hashing  │
│ ❌ 6 char min      │ ✅ 8 char minimum    │
│ ❌ No complexity   │ ✅ Upper+lower+num+  │
│ ❌ No Firestore    │    special           │
│    creation        │ ✅ Creates profile   │
│ ❌ No uniqueness   │ ✅ Email checked     │
│    check           │ ✅ Prevents dups     │
└─────────────────────┴──────────────────────┘

LOGIN PAGE:
┌────────────────────┬──────────────────────┐
│ BEFORE             │ AFTER                │
├────────────────────┼──────────────────────┤
│ ❌ Hardcoded      │ ✅ Database lookup   │
│    credentials     │ ✅ Email verified    │
│ ❌ Any password   │ ✅ Password hashed   │
│    works          │ ✅ Bcrypt compare    │
│ ❌ No account     │ ✅ Status checked    │
│    status check    │ ✅ Helpful errors    │
└────────────────────┴──────────────────────┘

NAVIGATION:
┌────────────────────┬──────────────────────┐
│ BEFORE             │ AFTER                │
├────────────────────┼──────────────────────┤
│ ❌ Mixed role     │ ✅ Pure role filter  │
│    checks         │ ✅ Always correct    │
│ ❌ Some links     │ ✅ Only visible to   │
│    always show     │    authorized roles  │
│ ❌ Confusion      │ ✅ Clear UX          │
│    about paths     │ ✅ Single path each  │
└────────────────────┴──────────────────────┘

DATABASE:
┌────────────────────┬──────────────────────┐
│ BEFORE             │ AFTER                │
├────────────────────┼──────────────────────┤
│ ❌ No "users"     │ ✅ "users" master    │
│    collection      │    collection        │
│ ❌ Multiple email │ ✅ Email uniqueness  │
│    accounts        │    enforced          │
│ ❌ Profiles lazy  │ ✅ Profiles created  │
│    created on      │    immediately       │
│    demand          │ ✅ No gaps           │
│ ❌ Password plain │ ✅ Password hashed   │
│    text            │    in Firestore      │
└────────────────────┴──────────────────────┘
```

---

## Implementation Summary

```
✅ COMPLETED FIXES:

1. Security
   ✓ Password hashing (bcryptjs)
   ✓ Strong password validation (8+ chars + complexity)
   ✓ Removed hardcoded credentials
   ✓ Email uniqueness checking
   ✓ Account status verification

2. Authentication
   ✓ Signup creates Firestore profile
   ✓ Login verifies against database
   ✓ Session token generation improved
   ✓ Error messages specific and helpful
   ✓ Logout clears all session data

3. Database
   ✓ Created "users" collection
   ✓ Volunteer profiles created on signup
   ✓ Consistent data model
   ✓ All references properly linked
   ✓ Clear schema documentation

4. Navigation & Routing
   ✓ Canonical routes established
   ✓ Duplicate routes redirect
   ✓ Role-based sidebar filtering
   ✓ Clear navigation structure
   ✓ Backward compatibility maintained

5. Code Quality
   ✓ No TypeScript errors
   ✓ Consistent code style
   ✓ Clear comments and documentation
   ✓ Reusable password utilities
   ✓ All files compiling successfully

🚀 READY FOR TESTING
```

---

## Next Steps for Testing

```
1. SIGNUP FLOW TEST
   [ ] Go to /auth/signup
   [ ] Try weak password → See requirements
   [ ] Try strong password → Account created
   [ ] Check Firestore → user + volunteer docs
   [ ] Check password is hashed (not plain)

2. LOGIN FLOW TEST
   [ ] Go to /auth/login
   [ ] Try new account credentials
   [ ] Verify login successful
   [ ] Check localStorage has token & role
   [ ] Logout → localStorage cleared

3. NAVIGATION TEST
   [ ] Login as volunteer → See volunteer links
   [ ] Login as admin → See admin links
   [ ] Click links → Correct pages load
   [ ] No broken navigation

4. DUPLICATE ROUTE TEST
   [ ] Visit /volunteer/dashboard
   [ ] Should redirect to /profile
   [ ] Visit /admin/verify-hours
   [ ] Should redirect to /admin/verify

5. SECURITY TEST
   [ ] Try same email signup twice
   [ ] Should reject "email exists"
   [ ] Try wrong password login
   [ ] Should show "incorrect password"
   [ ] Try logging in as deactivated account
   [ ] Should be prevented
```

---

**Architecture Status**: ✅ COMPLETE AND ALIGNED  
**Security**: ✅ HARDENED  
**Testing**: ⏳ READY FOR QA
