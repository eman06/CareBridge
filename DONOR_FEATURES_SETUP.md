# Donor Features Setup Guide

This guide explains how to set up the new Donor features for CareBridge:
1. **Donation History** - Shows all donations made by logged-in users
2. **Automated Email Receipts** - Sends thank-you emails after donations

## Installation Steps

### Step 1: Install Resend Package
```bash
cd frontend
npm install resend
```

### Step 2: Set Up Environment Variables

Create or update `.env.local` in the `frontend/` directory with:

```env
# Resend Email Service
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
NGO_EMAIL=noreply@carebridge.org
NGO_WEBSITE=https://carebridge.org
```

**To get a Resend API Key:**
1. Go to https://resend.com
2. Sign up for a free account
3. Navigate to API Keys section
4. Create a new API key
5. Copy and paste it into `.env.local`

> **Note:** Resend offers free testing with limited sending. When you're ready for production, verify your domain in Resend to remove sending limits.

### Step 3: Optional - Test Email Sending

For development/testing without a real email service, emails will be logged to console. This is safe and won't block donations.

## Features Overview

### 1. Donation History Page (`/donor/history`)

**What it does:**
- Displays all donations made by the logged-in donor
- Shows donation date, amount, project name, payment method, and status
- Includes impact metrics: Total Donated, Number of Donations, Average Donation
- Provides "Download Receipt" button for each donation

**Access:**
- Donors can navigate via sidebar: "My Donations" (❤️)
- URL: `/donor/history`

**Database:** Queries Firestore `donations` collection filtered by `donorEmail`

### 2. Automated Email Receipts

**What it does:**
- Automatically sends a styled HTML email after each successful donation
- Email includes:
  - Donation ID and amount
  - Project name
  - Donation date
  - Tax-exempt information
  - Professional branding with CareBridge logo styling
- Non-blocking: if email fails, donation is still recorded

**Trigger:**
- Automatically triggered in `DonationForm.tsx` after Firestore save
- Uses `sendDonationReceipt()` server action from `@app/lib/actions/email.ts`

**Email Template:**
- Professional HTML layout with gradient headers
- Donation details in clear table format
- Tax deductibility notice
- Links to website and contact info

## File Structure

```
frontend/
├── app/
│   ├── donor/
│   │   └── history/
│   │       └── page.tsx          # Donation history page
│   ├── components/
│   │   └── DonationForm.tsx       # Updated with email trigger
│   ├── lib/
│   │   ├── actions/
│   │   │   ├── donations.ts       # Updated with getDonationsByDonorEmail()
│   │   │   └── email.ts           # NEW: Email service actions
│   │   └── firebase.ts            # Existing Firebase config
│   └── ...
└── ...
```

## API Reference

### Server Actions in `@app/lib/actions/donations.ts`

```typescript
// Fetch all donations by donor email
export async function getDonationsByDonorEmail(donorEmail: string): Promise<Donation[]>

// Get project name by ID (for displaying project names in history)
export async function getProjectNameById(projectId: string): Promise<string>
```

### Server Actions in `@app/lib/actions/email.ts`

```typescript
// Send donation receipt email
export async function sendDonationReceipt(data: {
  donationId: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  projectName: string;
  donatedAt: Date;
  paymentMethod: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }>

// Send volunteer hours verification email (for future use)
export async function sendVolunteerVerificationEmail(data: {...}): Promise<{ success: boolean; ... }>
```

## Testing Checklist

- [ ] Install Resend package: `npm install resend`
- [ ] Add `.env.local` with `RESEND_API_KEY`
- [ ] Make a test donation from `/donations` page
- [ ] Verify success message appears
- [ ] Check email was received (or logged if email not configured)
- [ ] Navigate to `/donor/history` and verify donation appears in table
- [ ] Test "Download Receipt" button
- [ ] Verify impact cards show correct totals
- [ ] Test with multiple donations to verify summation

## Troubleshooting

### Email not sending?
1. Check `.env.local` has valid `RESEND_API_KEY`
2. Check browser console for error messages
3. Check server logs for email errors (prefixed with "Error sending donation receipt:")
4. Without email configured, donations still work - emails just won't send

### Donation not appearing in history?
1. Verify you're logged in with correct email
2. Verify donation was created successfully (check success message)
3. Check Firestore console to ensure donation document exists
4. Ensure `donorEmail` in donation matches logged-in user's email

### Project name showing as "Unknown Project"?
1. Verify project ID exists in Firestore `projects` collection
2. Check project document has a `title` field
3. Look at browser console for fetch errors

## Configuration

### Update NGO Information

In `@app/lib/actions/email.ts`, update these constants:

```typescript
const NGO_NAME = 'CareBridge';                    // Your organization name
const NGO_EMAIL = 'noreply@carebridge.org';       // Your noreply email
const TAX_EXEMPT_ID = 'EIN: 12-3456789';          // Your tax ID
const NGO_WEBSITE = 'https://carebridge.org';     // Your website
```

### Resend Limitations

- **Free tier:** 100 emails/day (perfect for testing)
- **Production:** Verify domain to remove limits
- **Domains:** Can send from any email in your verified domain

## Future Enhancements

1. **Receipt PDF Download** - Generate PDF instead of text receipt
2. **Monthly Digest Emails** - Send monthly summaries of donations
3. **Donor Recognition** - List top donors (with consent)
4. **Donation Reminders** - Optional recurring donation setup
5. **Email Preferences** - Let donors control email frequency
6. **Multi-language Support** - Send receipts in donor's language

## Support

For issues with Resend:
- Documentation: https://resend.com/docs
- API Reference: https://resend.com/docs/api-reference

For CareBridge-specific questions:
- Check the main CareBridge documentation
- Review server action implementations for customization needs
