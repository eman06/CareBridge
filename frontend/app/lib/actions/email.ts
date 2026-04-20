'use server';

/**
 * Email Service Server Actions
 * 
 * Handles sending automated emails (receipts, notifications, etc.)
 * Uses Resend API for reliable email delivery
 * 
 * REQUIRES: RESEND_API_KEY environment variable
 */

import { Resend } from 'resend';

// Initialize Resend with API key
const resend = new Resend(process.env.RESEND_API_KEY);

const NGO_NAME = 'CareBridge';
const NGO_EMAIL = process.env.NGO_EMAIL || 'noreply@carebridge.org';
const TAX_EXEMPT_ID = 'EIN: 12-3456789'; // Update with your actual tax ID
const NGO_WEBSITE = process.env.NGO_WEBSITE || 'https://carebridge.org';

/**
 * Send donation receipt email
 */
export async function sendDonationReceipt(data: {
  donationId: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  projectName: string;
  donatedAt: Date;
  paymentMethod: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('⚠️ RESEND_API_KEY not configured. Donation receipt email skipped.');
      return { success: true }; // Don't fail if email not configured
    }

    const formattedDate = new Date(data.donatedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const emailHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f9fafb;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4f46e5;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #4f46e5;
            margin: 0;
            font-size: 28px;
          }
          .section {
            margin: 20px 0;
            padding: 15px;
            background-color: #f0f9ff;
            border-left: 4px solid #4f46e5;
            border-radius: 4px;
          }
          .receipt-details {
            margin: 20px 0;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .detail-label {
            font-weight: 600;
            color: #6b7280;
          }
          .detail-value {
            color: #1f2937;
            text-align: right;
          }
          .amount-highlight {
            font-size: 24px;
            font-weight: bold;
            color: #10b981;
            text-align: center;
            margin: 20px 0;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #6b7280;
            text-align: center;
          }
          .footer a {
            color: #4f46e5;
            text-decoration: none;
          }
          .tax-info {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💝 Donation Receipt</h1>
            <p style="margin: 10px 0 0 0; color: #6b7280;">Thank you for your generosity!</p>
          </div>

          <p>Dear ${data.donorName},</p>

          <p>We are incredibly grateful for your donation to ${NGO_NAME}. Your generosity will make a direct impact on the lives we serve.</p>

          <div class="section">
            <strong>Donation Summary</strong>
            <div class="receipt-details">
              <div class="detail-row">
                <span class="detail-label">Donation ID</span>
                <span class="detail-value">${data.donationId}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Date</span>
                <span class="detail-value">${formattedDate}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Project</span>
                <span class="detail-value">${data.projectName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Payment Method</span>
                <span class="detail-value">${data.paymentMethod}</span>
              </div>
            </div>
          </div>

          <div class="amount-highlight">
            ${data.currency} ${data.amount.toFixed(2)}
          </div>

          <div class="tax-info">
            <strong>Tax-Deductible Information:</strong><br>
            ${NGO_NAME} is a registered charitable organization (${TAX_EXEMPT_ID}). Your donation is tax-deductible to the extent permitted by law. No goods or services were provided in exchange for this contribution.
          </div>

          <p>With warm regards,<br>
          The ${NGO_NAME} Team</p>

          <div class="footer">
            <p><a href="${NGO_WEBSITE}">Visit our website</a> | <a href="mailto:${NGO_EMAIL}">Contact us</a></p>
            <p>&copy; ${new Date().getFullYear()} ${NGO_NAME}. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
    `;

    const response = await resend.emails.send({
      from: `${NGO_NAME} <${NGO_EMAIL}>`,
      to: data.donorEmail,
      subject: `Donation Receipt - ${NGO_NAME} (ID: ${data.donationId})`,
      html: emailHtml,
    });

    if (response.error) {
      console.error('Email sending error:', response.error);
      return {
        success: false,
        error: response.error.message,
      };
    }

    return {
      success: true,
      messageId: response.data?.id,
    };
  } catch (error) {
    console.error('Error sending donation receipt:', error);
    // Don't throw - email failure shouldn't block the donation
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send volunteer hours verification email (optional enhancement)
 */
export async function sendVolunteerVerificationEmail(data: {
  volunteerName: string;
  volunteerEmail: string;
  hoursLogged: number;
  taskName: string;
  verificationUrl: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('⚠️ RESEND_API_KEY not configured. Verification email skipped.');
      return { success: true };
    }

    const emailHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 40px;
            border-radius: 8px;
          }
          .button {
            display: inline-block;
            padding: 12px 24px;
            background-color: #4f46e5;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h2>Hours Logged for Verification</h2>
          <p>Hi ${data.volunteerName},</p>
          <p>You logged <strong>${data.hoursLogged} hours</strong> for the task: <strong>${data.taskName}</strong></p>
          <p>Your volunteer hours are pending verification by an administrator.</p>
          <a href="${data.verificationUrl}" class="button">View Status</a>
          <p>Thank you for your service!</p>
        </div>
      </body>
    </html>
    `;

    const response = await resend.emails.send({
      from: `${NGO_NAME} <${NGO_EMAIL}>`,
      to: data.volunteerEmail,
      subject: `Hours Verification - ${NGO_NAME}`,
      html: emailHtml,
    });

    if (response.error) {
      return {
        success: false,
        error: response.error.message,
      };
    }

    return {
      success: true,
      messageId: response.data?.id,
    };
  } catch (error) {
    console.error('Error sending verification email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
