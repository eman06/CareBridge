# Firebase Error Fix - Quick Reference

## 🔴 Your Error
```
Firebase: Error (auth/invalid-api-key)
Failed to get document because the client is offline
```

## ⚡ Quick Fix (3 Steps)

### Step 1: Create `.env.local` file
File: `CareBridge/frontend/.env.local`

```env
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_VALUE_HERE
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_VALUE_HERE  
NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_VALUE_HERE
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_VALUE_HERE
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_VALUE_HERE
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_VALUE_HERE
NEXT_PUBLIC_FIREBASE_DATABASE_URL=YOUR_VALUE_HERE
```

### Step 2: Get Values from Firebase Console
1. Go to **https://console.firebase.google.com/**
2. Select your project (or create one: `carebridge-project`)
3. Click **Settings gear** (top-left)
4. Click **"Project Settings"**
5. Go to **"General"** tab
6. Scroll to **"Your apps"** section
7. Copy the values from the web app config

### Step 3: Restart Dev Server
```bash
cd frontend
# Press Ctrl+C to stop
npm run dev  # Restart
```

---

## 📋 Mapping: Firebase Console → .env.local

| .env.local Variable | Firebase Console Location | Example Format |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | apiKey field | `AIzaSyDL5s9h8...` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | authDomain | `myproject.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | projectId | `myproject` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | storageBucket | `myproject.appspot.com` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | messagingSenderId | `123456789012` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | appId | `1:123456789012:web:abc...` |
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | Firestore Database URL | `https://myproject.firebaseio.com` |

---

## ✅ Verify It Works

1. Open `http://localhost:3000/auth/signup`
2. Fill form and click "Sign Up"
3. You should be redirected to dashboard
4. Open **Firebase Console > Firestore Database**
5. Look for new `users` collection with your user
6. ✅ If you see it → Success!

---

## 🆘 Still Not Working?

**Check 1**: Verify `.env.local` exists
```bash
ls frontend/.env.local  # Should show the file
```

**Check 2**: Values copied exactly (no extra spaces)
- Character by character compare with Firebase Console
- No typos

**Check 3**: Dev server restarted
- Stop: Ctrl+C
- Restart: `npm run dev`
- Wait for "ready - started server on"

**Check 4**: Browser cache cleared
- Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)
- Clear "All time"
- Refresh page

---

## 📚 Full Setup Guide

See `FIREBASE_FRONTEND_SETUP.md` for detailed step-by-step instructions

---

**Status**: 🔴 Needs Setup → 🟡 In Progress → 🟢 Working

You're currently at: 🔴 Needs Setup

Follow the 3 steps above to move to 🟢 Working
