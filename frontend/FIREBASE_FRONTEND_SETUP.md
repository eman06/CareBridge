# Firebase Frontend Setup Guide - CareBridge

**Status**: 🔴 Your Firebase frontend configuration is missing - **Required steps below**

---

## 🚨 Current Error

```
Firebase: Error (auth/invalid-api-key)
Failed to get document because the client is offline
```

**Cause**: Your Firebase credentials are not configured in `.env.local`

---

## ✅ Step 1: Create Firebase Project (if you haven't already)

1. Go to **[Firebase Console](https://console.firebase.google.com/)**
2. Click **"Create a project"**
3. Enter project name: `carebridge-project`
4. Click **"Create project"**
5. Wait for initialization (1-2 minutes)

---

## ✅ Step 2: Get Your Firebase Credentials

Once your project is created:

1. Click the **Settings gear icon** (top-left)
2. Click **"Project Settings"**
3. Go to the **"General"** tab
4. Scroll down to find your **"Your apps"** section
5. Click **"</>  Web"** (or create a new web app if this doesn't get)
6. You'll see a code block with your credentials - **COPY these values**:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "your-project.firebaseapp.com",
  projectId: "carebridge-project",
  storageBucket: "carebridge-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdefgh"
};
```

---

## ✅ Step 3: Fill in .env.local

Open `frontend/.env.local` and replace the placeholder values:

```bash
# Example (replace with YOUR actual values):

NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDL5s9h8dk... (copy from step 2)
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=carebridge-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=carebridge-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=carebridge-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdefgh
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://carebridge-project.firebaseio.com
```

**Where to find each value:**
- `apiKey`: Your API Key (starts with `AIza...`)
- `authDomain`: Format: `projectname.firebaseapp.com`
- `projectId`: Your project ID (usually `carebridge-project`)
- `storageBucket`: Format: `projectname.appspot.com`
- `messagingSenderId`: Numeric ID
- `appId`: Format: `1:123456789:web:abcdefgh`
- `databaseURL`: Usually `https://projectname.firebaseio.com`

---

## ✅ Step 4: Enable Firestore (if not done)

1. In Firebase Console, go to **"Firestore Database"**
2. Click **"Create Database"**
3. Choose **"Start in test mode"** (for development)
4. Select a location close to your users
5. Click **"Done"**

---

## ✅ Step 5: Restart Development Server

After updating `.env.local`, restart your Next.js dev server:

```bash
cd frontend

# Stop the running server (Ctrl+C)

# Restart
npm run dev
```

The environment variables are loaded when Next.js starts, so you must restart!

---

## ✅ Step 6: Verify Connection Works

1. Go to `http://localhost:3000/auth/signup`
2. Fill out the signup form
3. Click "Sign Up"
4. If it works:
   - ✅ You should be redirected to `/dashboard`
   - ✅ Check **Firebase Console > Firestore** and you should see a new `users` collection

---

## 🔒 Security Notes

- ✅ The values in `.env.local` are **PUBLIC** - that's normal for Firebase
- ✅ They will be visible in the browser bundle
- ✅ These are NOT secrets - they're just configuration
- ⚠️ **NEVER** commit `.env.local` to git (it's in `.gitignore`)
- ⚠️ **NEVER** commit private keys or service account JSON files

---

## 🆘 Troubleshooting

### Error: "invalid-api-key"
**Cause**: Missing or wrong `NEXT_PUBLIC_FIREBASE_API_KEY`
**Fix**: Copy the correct API key from Firebase Console > Project Settings

### Error: "Failed to get document because the client is offline"
**Cause**: Firebase can't connect to Firestore
**Fix**: 
1. Check your internet connection
2. Verify all `.env.local` values are correct
3. Restart the dev server

### Error: "Project not found"
**Cause**: Wrong `projectId` in `.env.local`
**Fix**: Make sure it matches your Firebase project ID exactly

### Still not working?
1. Verify each value in `.env.local` matches Firebase Console exactly
2. Restart dev server (`npm run dev`)
3. Clear browser cache (Ctrl+Shift+Delete)
4. Try in an incognito window

---

## 📝 Example .env.local (Real Format)

```env
# Real example - replace with YOUR values:

NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDL5s9h8dkPvF_8K9nL2mO_pQrSTuVwXyZ
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=carebridge-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=carebridge-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=carebridge-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://carebridge-project.firebaseio.com
```

---

## ✅ Verification Checklist

- [ ] Created Firebase project at firebase.google.com
- [ ] Enabled Firestore Database
- [ ] Copied credentials from Firebase Console
- [ ] Filled in all values in `frontend/.env.local`
- [ ] Restarted `npm run dev`
- [ ] Tried signup at `/auth/signup`
- [ ] Checked Firestore console for new documents

---

## 📚 Next Steps After Setup

Once Firebase is connected:

1. **Sign up and test**: Go to `/auth/signup` and create an account
2. **Check Firestore**: Verify documents are being created
3. **Test login**: Go to `/auth/login` and sign in
4. **Test volunteer features**: Browse tasks (`/projects`), log hours (`/volunteer/log-hours`)

---

**Need Help?**
- Check [Firebase Official Docs](https://firebase.google.com/docs)
- Check console for JavaScript errors (F12 → Console tab)
- Verify all `.env.local` values character-by-character with Firebase Console

**Status After Setup**: Once all values are filled in and dev server restarted, the error should disappear! ✅
