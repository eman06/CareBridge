/**
 * API Utility Functions
 * 
 * Centralized API calls to the Java backend (http://localhost:8081)
 * 
 * @author Maaz (CRUD/Export Logic)
 */

const API_BASE_URL = "http://localhost:8081/api";

// Types
export interface Donation {
  id?: string;
  projectId: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FinancialReport {
  totalDonations: number;
  totalDonationCount: number;
  averageDonation: number;
  highestDonation: number;
  lowestDonation: number;
  reportGeneratedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Donations API
export async function createDonation(donation: Donation): Promise<Donation> {
  const response = await fetch(`${API_BASE_URL}/donations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(donation),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create donation");
  }

  const result: ApiResponse<Donation> = await response.json();
  if (!result.success || !result.data) {
    throw new Error("Invalid response from server");
  }

  return result.data;
}

export async function getAllDonations(): Promise<Donation[]> {
  const response = await fetch(`${API_BASE_URL}/donations`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch donations");
  }

  const result: ApiResponse<Donation[]> = await response.json();
  return result.data || [];
}

export async function getDonationById(id: string): Promise<Donation> {
  const response = await fetch(`${API_BASE_URL}/donations/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch donation");
  }

  const result: ApiResponse<Donation> = await response.json();
  if (!result.data) {
    throw new Error("Donation not found");
  }

  return result.data;
}

/**
 * Get donations by donor email from backend
 */
export async function getDonationsByDonorEmail(donorEmail: string): Promise<Donation[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/donations/donor/${encodeURIComponent(donorEmail)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      // If endpoint doesn't exist, fall back to getting all donations and filtering
      if (response.status === 404) {
        const allDonations = await getAllDonations();
        return allDonations.filter((d) => d.donorEmail === donorEmail);
      }
      throw new Error("Failed to fetch donations");
    }

    const result: ApiResponse<Donation[]> = await response.json();
    return result.data || [];
  } catch (error) {
    console.error("Error fetching donations by email:", error);
    // Fallback: get all donations and filter locally
    try {
      const allDonations = await getAllDonations();
      return allDonations.filter((d) => d.donorEmail === donorEmail);
    } catch {
      return [];
    }
  }
}

export async function getDonationsByProject(projectId: string): Promise<Donation[]> {
  const response = await fetch(`${API_BASE_URL}/donations/project/${projectId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch project donations");
  }

  const result: ApiResponse<Donation[]> = await response.json();
  return result.data || [];
}

// Financial Reports API
export async function getFinancialReport(): Promise<FinancialReport> {
  const response = await fetch(`${API_BASE_URL}/reports/financial`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch financial report");
  }

  const result: ApiResponse<FinancialReport> = await response.json();
  if (!result.data) {
    throw new Error("No report data available");
  }

  return result.data;
}

export async function getProjectDonationTotal(projectId: string): Promise<number> {
  const response = await fetch(`${API_BASE_URL}/reports/project/${projectId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch project total");
  }

  const result: ApiResponse<{ totalDonations: number }> = await response.json();
  return result.data?.totalDonations || 0;
}
