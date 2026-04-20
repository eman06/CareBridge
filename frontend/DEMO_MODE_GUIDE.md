# 🎯 CareBridge Demo Mode Guide

## 📱 What is Demo Mode?

Demo Mode allows you to **test and develop the CareBridge app without Firebase credentials**. Your data is stored locally in your browser's storage and persists as long as you don't clear your browser cache.

### Perfect For:
- ✅ Development and testing without Firebase setup
- ✅ Demo presentations (no internet required)
- ✅ Testing authentication flows
- ✅ Learning the platform features
- ✅ Temporary data (will be lost on browser cache clear)

### Not Perfect For:
- ❌ Production deployment (data not persisted server-side)
- ❌ Team collaboration (each device has separate data)
- ❌ Real data storage (only browser cache)

---

## 🚀 Getting Started (Demo Mode)

### Demo Mode is Already Enabled!

When you start without proper Firebase credentials, the app automatically switches to **Demo Mode**:

1. **All pages work normally** ✅
2. **A yellow banner appears** at the top confirming Demo Mode
3. **Test accounts** are pre-populated and ready to use
4. **Data is saved locally** in browser localStorage

---

## 🧪 Test Accounts (Demo Mode)

### Admin Account
```
Email: admin@carebridge.org
Password: Any password (demo mode doesn't validate)
Role: admin
```

### Create New Accounts
In Demo Mode, you can create unlimited test accounts:

1. Go to `/auth/signup`
2. Fill in name, email, password
3. Select role (volunteer, admin, or donor)
4. Password Requirements (8+ chars with uppercase, lowercase, number, special char)
5. Click "Create Account"
6. New account is stored locally

### Login
1. Go to `/auth/login`
2. Enter email you used at signup
3. Enter password
4. Login succeeds (data stored locally)

---

## 🔐 Setting Up Real Firebase (Optional)

When you're ready to use real cloud persistence:

### Step 1: Get Firebase Credentials

1. Go to https://console.firebase.google.com
2. Create a new project or select existing
3. Go to **Project Settings** (gear icon)
4. Copy values for:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_FIREBASE_DATABASE_URL` (if using Realtime DB)

### Step 2: Update .env.local

Open `frontend/.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_ACTUAL_API_KEY_HERE
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=yourproject.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-bucket.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abc123def456
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your-project.firebasedatabase.app
```

Replace all `YOUR_*` values with real credentials from Firebase Console.

### Step 3: Restart Dev Server

```bash
# Stop current server (Ctrl+C)
# Restart:
cd frontend
npm run dev
```

The yellow Demo Mode banner should disappear, and you'll be connected to real Firebase!

---

## 📊 Demo Mode Data

### What Gets Stored Locally

When in Demo Mode, saved to browser **localStorage**:

```javascript
{
  __carebridge_mock_db: {
    users: {
      "email@example.com": {
        id: "user-1234567-abc123",
        email: "email@example.com",
        firstName: "John",
        lastName: "Doe",
        password: "$2a$10$hash...", // bcryptjs hash
        role: "volunteer",
        active: true,
        createdAt: 1234567890,
        updatedAt: 1234567890
      }
    },
    volunteers: { ... },
    tasks: { ... },
    hourLogs: { ... }
  }
}
```

### Clearing Demo Data

To start fresh in Demo Mode:

```javascript
// Run in browser DevTools console
localStorage.removeItem('__carebridge_mock_db');
location.reload();
```

---

## 🐛 Troubleshooting Demo Mode

### Issue: "Firebase: Error (auth/invalid-api-key)"

**Solution:** This is expected in Demo Mode. The app automatically falls back to localStorage.

If you see this error and want to use real Firebase:
→ Follow the Firebase setup steps above

### Issue: Demo Mode banner won't disappear after adding credentials

**Solution:** Restart the dev server:
```bash
# Stop (Ctrl+C)
npm run dev
```

### Issue: Data lost after browser restart

**Solution:** This is normal for Demo Mode. Data is stored in localStorage, which persists across browser restarts but is cleared when:
- You clear browser cache
- You use Private/Incognito mode
- Browser extensions clear data

To prevent data loss, switch to real Firebase (see setup steps above).

### Issue: Can't signup with specific email in Demo Mode

**Solution:** Email must be unique even in Demo Mode. Try:
```javascript
// Clear all data and start fresh
localStorage.removeItem('__carebridge_mock_db');
location.reload();
```

---

## 🔄 Migration: Demo Mode → Real Firebase

If you've been testing in Demo Mode and want to migrate to Firebase:

1. **Export Demo Data** (optional):
   ```javascript
   // In DevTools console
   console.log(JSON.stringify(JSON.parse(localStorage.getItem('__carebridge_mock_db')), null, 2));
   ```

2. **Follow Firebase Setup** (see section above)

3. **Restart Server** with new credentials

4. **Create test accounts** in Firebase:
   - Go to `/auth/signup` (will now use Firebase)
   - Create test users
   - Test authentication flow

5. **Clear Demo Data** (optional):
   ```javascript
   localStorage.removeItem('__carebridge_mock_db');
   ```

---

## ✅ Features That Work in Demo Mode

| Feature | Demo Mode | Real Firebase |
|---------|-----------|---------------|
| Signup | ✅ | ✅ |
| Login | ✅ | ✅ |
| Role Selection | ✅ | ✅ |
| Password Hashing | ✅ | ✅ |
| Email Uniqueness | ✅ | ✅ |
| Dashboard Navigation | ✅ | ✅ |
| Browse Tasks | ✅ | ✅ (needs backend) |
| Log Hours | ✅ | ✅ (pending) |
| Verify Hours (Admin) | ✅ | ✅ (pending) |
| Data Persistence | 🔄 Local Only | ✅ Cloud Storage |
| Multi-Device Access | ❌ | ✅ |
| Offline Mode | ✅ | ✅ With Emulator |

---

## 📝 Quick Reference

### Demo Mode Commands
```bash
# Start app (automatically in demo mode if .env missing)
cd frontend
npm run dev

# Clear demo data (DevTools console)
localStorage.removeItem('__carebridge_mock_db'); location.reload();
```

### Firebase Commands
```bash
# Check if Firebase is configured
# If demo banner shows → Demo Mode
# If demo banner is gone → Firebase Active

# View current configuration (DevTools console)
JSON.parse(localStorage.getItem('__carebridge_mock_db'));
```

---

## 🎓 Learning Resources

- [Firebase Setup Guide](./FIREBASE_QUICK_FIX.md)
- [Firebase Configuration Status](./FIREBASE_CONFIGURATION_STATUS.md)
- [Architecture Documentation](./ARCHITECTURE.md)
- [Volunteer Implementation](./VOLUNTEER_IMPLEMENTATION.md)

---

## 💡 Tips & Tricks

1. **Test Different Roles**
   - Create multiple test accounts with different roles
   - Test navigation and features for each role

2. **Test Password Validation**
   - Try invalid passwords to see real-time feedback
   - Confirm password requirements: 8+ chars, uppercase, lowercase, number, special char

3. **Test Error Messages**
   - Try duplicate email signup
   - Try wrong password login
   - Check specific error messages for each scenario

4. **Performance Testing**
   - Demo mode uses localStorage (very fast)
   - Good baseline for performance comparison with Firebase

---

**Need Help?** Check the troubleshooting section above or see [FIREBASE_QUICK_FIX.md](./FIREBASE_QUICK_FIX.md) for Firebase setup.
