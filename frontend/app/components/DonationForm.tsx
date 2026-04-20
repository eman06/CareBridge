"use client";

import { FormEvent, useState } from "react";
import { createDonation } from "../lib/api";
import { sendDonationReceipt } from "@/app/lib/actions/email";
import { getProjectNameById } from "@/app/lib/actions/donations";

interface DonationFormProps {
  projectId?: string;
  onSuccess?: () => void;
}

/**
 * Donation Form Component
 * 
 * Form for creating donations with the following fields:
 * - Project ID
 * - Donor Name
 * - Donor Email
 * - Amount
 * - Payment Method
 * - Description
 * 
 * POSTs to: http://localhost:8081/api/donations (backend database)
 * Sends email receipt via Resend API
 * 
 * @author Umaima (Frontend/Auth UI)
 */
export default function DonationForm({ projectId = "", onSuccess }: DonationFormProps) {
  const [formData, setFormData] = useState({
    projectId: projectId,
    donorName: "",
    donorEmail: "",
    amount: "",
    currency: "USD",
    paymentMethod: "CREDIT_CARD",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
      };

      const createdDonation = await createDonation(payload);

      // Fetch project name for email
      let projectName = 'Unknown Project';
      try {
        projectName = await getProjectNameById(formData.projectId);
      } catch (err) {
        console.warn('Could not fetch project name:', err);
      }

      // Send donation receipt email (non-blocking)
      try {
        const emailResult = await sendDonationReceipt({
          donationId: createdDonation.id || 'N/A',
          donorName: formData.donorName,
          donorEmail: formData.donorEmail,
          amount: parseFloat(formData.amount),
          currency: formData.currency,
          projectName: projectName,
          donatedAt: new Date(),
          paymentMethod: formData.paymentMethod,
        });

        if (!emailResult.success) {
          console.warn('Email receipt failed to send, but donation was recorded:', emailResult.error);
        } else {
          console.log('Email receipt sent successfully');
        }
      } catch (emailErr) {
        console.warn('Email sending failed:', emailErr);
        // Don't fail the donation if email fails
      }

      setSuccess(true);
      setFormData({
        projectId: projectId,
        donorName: "",
        donorEmail: "",
        amount: "",
        currency: "USD",
        paymentMethod: "CREDIT_CARD",
        description: "",
      });

      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }

      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      console.error("Donation submission error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-md">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">💰 Make a Donation</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          ✅ Thank you! Your donation has been recorded.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Project ID */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Project ID
          </label>
          <input
            type="text"
            name="projectId"
            value={formData.projectId}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="proj-123"
          />
        </div>

        {/* Donor Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your Name
          </label>
          <input
            type="text"
            name="donorName"
            value={formData.donorName}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="John Doe"
          />
        </div>

        {/* Donor Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="donorEmail"
            value={formData.donorEmail}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="john@example.com"
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            required
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="500.00"
          />
        </div>

        {/* Currency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Currency
          </label>
          <select
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
          </select>
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Method
          </label>
          <select
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="CREDIT_CARD">Credit Card</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CASH">Cash</option>
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message (Optional)
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Your message or dedication..."
          ></textarea>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400"
        >
          {loading ? "Processing..." : "Donate Now"}
        </button>
      </form>
    </div>
  );
}
