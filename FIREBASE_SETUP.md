# Firebase Setup Instructions

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `carebridge-project`
4. Choose whether to enable Google Analytics (optional)
5. Click "Create project"

## Step 2: Enable Firestore Database

1. In your Firebase project, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (you can change security rules later)
4. Select a location for your database (choose one close to your users)
5. Click "Done"

## Step 3: Generate Service Account Key

1. In Firebase Console, go to Project Settings (gear icon)
2. Go to "Service accounts" tab
3. Click "Generate new private key"
4. Download the JSON file
5. Rename it to `serviceAccountKey.json`
6. Place it in `backend/src/main/resources/serviceAccountKey.json`

## Step 4: Update Firebase Configuration (Optional)

If your Firebase project ID is different, update the database URL in `application.properties`:

```properties
firebase.database-url=https://YOUR-PROJECT-ID.firebaseio.com
```

## Step 5: Test the Backend

Once you have the service account key in place:

```bash
cd backend
mvn spring-boot:run
```

The backend should start successfully and connect to your real Firebase Firestore database.

## Security Note

- Never commit the `serviceAccountKey.json` file to version control
- Add it to your `.gitignore` file
- Keep the key secure and rotate it periodically</content>
<parameter name="filePath">c:\Users\USR\OneDrive\Desktop\CareBridge\FIREBASE_SETUP.md