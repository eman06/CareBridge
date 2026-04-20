# Donation Fetching - Troubleshooting Guide

## Quick Fix Checklist

### 1. Backend Server Running?
```bash
# Make sure backend is running on port 8081
# Terminal 1: Start backend
cd backend
mvn spring-boot:run
# OR if using jar:
java -jar target/carebridge-backend-1.0.0.jar
```

**Check:** Open http://localhost:8081/api/donations in browser
- Should see JSON list of donations
- If error or blank, backend is not running

### 2. Environment Variable Set?
**Check:** Frontend `.env.local` has:
```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api
```

If missing, add it and restart frontend dev server:
```bash
cd frontend
npm run dev
```

### 3. Frontend Dev Server Restarted?
After changing `.env.local`, restart frontend:
```bash
# Kill: Ctrl+C in frontend terminal
# Restart:
npm run dev
```

---

## Full Debugging Steps

### Step 1: Verify Backend is Running and Responsive

**Terminal:**
```bash
# Test if backend is responding
curl http://localhost:8081/api/donations
```

**Expected:** JSON response (empty array `[]` or list of donations)

**If Error:** 
- Backend not running → Start it with `mvn spring-boot:run` or `java -jar`
- Wrong port → Check backend is on 8081, not 8080
- CORS issues → Check backend has CORS headers enabled

---

### Step 2: Check Network Tab for API Calls

1. Open browser Developer Tools (F12)
2. Go to **Network** tab
3. Navigate to `/donations` page
4. Look for requests to: `http://localhost:8081/api/donations/donor/...`

**Expected status:** 200 or 404 (404 is OK, will fallback to fetch all)

**If different:**
- **502/503:** Backend crashed or not running
- **Network error:** Check backend URL in `.env.local`
- **CORS error:** Backend needs CORS headers

---

### Step 3: Check Browser Console for Errors

1. F12 → **Console** tab
2. Look for red error messages
3. Copy full error message

**Common Errors:**

| Error | Solution |
|-------|----------|
| "Failed to fetch" | Backend not running or wrong URL |
| "Cannot read property 'length'" | Empty/invalid API response |
| "401 Unauthorized" | Authentication issue |
| "CORS error" | Backend CORS headers missing |

---

### Step 4: Verify Database Has Donations

**Option A: Check Backend Logs**
```
When you make a donation, you should see in backend console:
[INFO] ... Donation created with ID: ...
```

**Option B: Direct API Test**
```bash
# Get all donations
curl http://localhost:8081/api/donations

# Should return JSON array with your donations
```

**Option C: Database Direct Check**
- If using H2: http://localhost:8081/h2-console
- If using PostgreSQL: psql or pgAdmin
- Look for `donations` table

---

### Step 5: Test End-to-End Flow

1. **Make a test donation:**
   - Go to `/donations` page
   - Fill form with:
     - Project ID: `test-project-1`
     - Name: `Test Donor`
     - Email: `test@example.com`
     - Amount: `10.00`
   - Click "Donate Now"
   - **Expected:** Success message appears

2. **Check backend received it:**
   ```bash
   curl http://localhost:8081/api/donations
   # Should see your donation in the list
   ```

3. **Check frontend displays it:**
   - Look at `/donations` page right side panel
   - Should show recent donation in list
   - Check `/donor/history` page

---

## Common Issues & Solutions

### Issue: "Failed to fetch donations" Error

**Cause 1: Backend not running**
```bash
# Fix:
cd backend
mvn spring-boot:run
```

**Cause 2: Wrong API URL**
```bash
# Fix: Update frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8081/api
# Then restart: npm run dev
```

**Cause 3: Backend CORS issues**
```bash
# Check backend logs for CORS errors
# May need to add CORS configuration to backend
```

---

### Issue: Donation Created But Not Showing in History

**Check 1: Verify donation exists in backend**
```bash
curl http://localhost:8081/api/donations | grep -i "test@example.com"
```

**Check 2: Verify donor email matches**
- Check `/donations` form: What email did you use?
- Check localStorage: `console.log(localStorage.getItem('userEmail'))`
- These must match for history to show donations

**Check 3: Check browser console for errors**
- F12 → Console tab
- Make sure no red errors when loading `/donations`

---

### Issue: Browser Console Shows "Network Error"

**Likely Causes:**
1. Backend crashed
2. Wrong IP/port (localhost vs 127.0.0.1)
3. Backend CORS not configured
4. Firewall blocking port 8081

**Solutions:**
```bash
# Restart backend
cd backend
mvn spring-boot:run  # or java -jar

# Test backend is responding
curl http://localhost:8081/api/donations

# Check port is listening
netstat -an | grep 8081
```

---

## Database Configuration

### Donations Data Should Be In:

**Backend Database (NOT Firestore)**
- Table: `donations`
- Columns: `id`, `donor_email`, `donor_name`, `amount`, `project_id`, `created_at`, etc.
- Location: Backend's configured database (H2, PostgreSQL, etc.)

**Frontend localStorage (Only for session):**
- `userEmail` - Just for knowing who's logged in
- `authToken` - Session token
- NOT: Donation data

---

## Testing API Endpoints

```bash
# Get all donations
curl http://localhost:8081/api/donations

# Get donations by email (if endpoint exists)
curl "http://localhost:8081/api/donations/donor/test@example.com"

# Create a test donation (if POST works)
curl -X POST http://localhost:8081/api/donations \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "proj-123",
    "donorName": "Test Donor",
    "donorEmail": "test@example.com",
    "amount": 50.00,
    "currency": "USD",
    "paymentMethod": "CREDIT_CARD"
  }'
```

---

## Quick Test Script

Save as `test-donations.sh` and run:

```bash
#!/bin/bash

echo "Testing CareBridge Donation API..."
echo ""

# Test 1: Backend running?
echo "[1/3] Checking if backend is running..."
if curl -s http://localhost:8081/api/donations > /dev/null; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is NOT running. Start with: cd backend && mvn spring-boot:run"
    exit 1
fi

# Test 2: Has donations?
echo ""
echo "[2/3] Checking if any donations exist..."
DONATIONS=$(curl -s http://localhost:8081/api/donations)
if [ -z "$DONATIONS" ] || [ "$DONATIONS" = "[]" ]; then
    echo "ℹ️  No donations yet. Make one through the UI."
else
    echo "✅ Donations found:"
    echo "$DONATIONS" | head -c 200
    echo "..."
fi

# Test 3: Specific email?
echo ""
echo "[3/3] Checking for specific donor email..."
read -p "Enter donor email to search for: " EMAIL
RESULT=$(curl -s "http://localhost:8081/api/donations/donor/$EMAIL")
if echo "$RESULT" | grep -q "$EMAIL"; then
    echo "✅ Found donations for $EMAIL"
else
    echo "⚠️  No donations found for $EMAIL"
    echo "Try: curl http://localhost:8081/api/donations"
fi

echo ""
echo "Done!"
```

---

## Getting Help

If still stuck:

1. **Collect diagnostics:**
   ```bash
   # Run backend
   mvn spring-boot:run > backend.log 2>&1 &
   
   # Check API response
   curl http://localhost:8081/api/donations > api_response.json
   
   # Share these files for debugging
   ```

2. **Check logs:**
   - Backend: `backend.log` or console output
   - Frontend: F12 → Console → All messages
   - Network: F12 → Network → Failed requests

3. **Common fixes to try:**
   - Restart backend: `mvn spring-boot:run`
   - Restart frontend: `npm run dev`
   - Clear browser cache: Ctrl+Shift+Delete
   - Hard refresh: Ctrl+Shift+R

---

## Summary

| Component | Status | URL | Action |
|-----------|--------|-----|--------|
| Backend | Running? | http://localhost:8081 | `mvn spring-boot:run` |
| Frontend | Dev mode? | http://localhost:3000 | `npm run dev` |
| Database | Connected? | Check backend logs | - |
| Env vars | Set? | Check `.env.local` | Add `NEXT_PUBLIC_API_URL` |
| Donations | Displaying? | Check `/donations` page | Should show recent donations |

---

**Last Updated:** April 20, 2026
