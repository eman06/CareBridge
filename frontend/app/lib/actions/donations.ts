'use server';

/**
 * Donation Management Server Actions
 * 
 * Server-side operations for donation retrieval and reporting
 * Uses backend API (not Firestore) for all data
 */

/**
 * Get all donations within a date range (from backend API)
 */
export async function getDonationsByDateRange(
  startDate: Date,
  endDate: Date
): Promise<any[]> {
  try {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
    
    const response = await fetch(`${API_BASE_URL}/donations`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.warn('Failed to fetch donations from backend');
      return [];
    }

    const result = await response.json();
    const allDonations = result.data || result;

    // Filter by date range
    return allDonations.filter((donation: any) => {
      const donatedAt = new Date(donation.createdAt || donation.donatedAt);
      return donatedAt >= startDate && donatedAt <= endDate;
    }).sort((a: any, b: any) => {
      const dateA = new Date(b.createdAt || b.donatedAt);
      const dateB = new Date(a.createdAt || a.donatedAt);
      return dateA.getTime() - dateB.getTime();
    });
  } catch (error) {
    console.error('Error fetching donations by date range:', error);
    return [];
  }
}

/**
 * Get all donations (no filter) from backend API
 */
export async function getAllDonations(): Promise<any[]> {
  try {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
    
    console.log(`[Server Action] Fetching ALL donations from ${API_BASE_URL}/donations`);
    
    const response = await fetch(`${API_BASE_URL}/donations`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log(`[Server Action] Response status: ${response.status}`);

    if (!response.ok) {
      console.warn(`[Server Action] Failed to fetch donations: ${response.status} ${response.statusText}`);
      return [];
    }

    const result = await response.json();
    console.log('[Server Action] Response data type:', typeof result);
    console.log('[Server Action] Response data:', result);
    
    const donations = result.data || result || [];
    console.log(`[Server Action] Returning ${Array.isArray(donations) ? donations.length : 0} donations`);

    if (Array.isArray(donations)) {
      return donations.sort((a: any, b: any) => {
        const dateA = new Date(b.createdAt || b.donatedAt || 0);
        const dateB = new Date(a.createdAt || a.donatedAt || 0);
        return dateA.getTime() - dateB.getTime();
      });
    }
    
    return [];
  } catch (error) {
    console.error('[Server Action] Error fetching all donations:', error);
    return [];
  }
}

/**
 * Get donation statistics from backend data
 */
export async function getDonationStats() {
  try {
    const allDonations = await getAllDonations();

    const totalAmount = allDonations.reduce((sum: number, d: any) => sum + (d.amount || 0), 0);
    const totalCount = allDonations.length;
    const averageAmount = totalCount > 0 ? totalAmount / totalCount : 0;

    return {
      totalAmount,
      totalCount,
      averageAmount,
    };
  } catch (error) {
    console.error('Error fetching donation stats:', error);
    return {
      totalAmount: 0,
      totalCount: 0,
      averageAmount: 0,
    };
  }
}

/**
 * Get donations by donor email from backend API
 */
export async function getDonationsByDonorEmail(
  donorEmail: string
): Promise<any[]> {
  try {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
    
    console.log(`[Server Action] Fetching donations for ${donorEmail} from ${API_BASE_URL}`);
    
    // Try specific endpoint first
    try {
      const response = await fetch(
        `${API_BASE_URL}/donations/donor/${encodeURIComponent(donorEmail)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log(`[Server Action] Response status: ${response.status}`);
      
      if (response.ok) {
        const result = await response.json();
        console.log(`[Server Action] Received data from specific endpoint:`, result);
        return result.data || result || [];
      }
    } catch (err) {
      console.warn('[Server Action] Specific endpoint not available, using fallback');
    }

    // Fallback: get all donations and filter by email
    console.log('[Server Action] Using fallback: fetching all donations');
    const allDonations = await getAllDonations();
    console.log(`[Server Action] All donations: ${allDonations.length} total`);
    
    const filtered = allDonations.filter((d: any) => d.donorEmail === donorEmail);
    console.log(`[Server Action] Filtered to ${filtered.length} donations for ${donorEmail}`);
    
    return filtered;
  } catch (error) {
    console.error('[Server Action] Error fetching donations by donor email:', error);
    return [];
  }
}

/**
 * Get project name by ID - fetch from backend if available
 */
export async function getProjectNameById(projectId: string): Promise<string> {
  try {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
    
    const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const result = await response.json();
      const project = result.data || result;
      return project.title || project.name || 'Unknown Project';
    }

    return 'Unknown Project';
  } catch (error) {
    console.error('Error fetching project name:', error);
    return 'Unknown Project';
  }
}

/**
 * Interface for aggregated donor impact by project
 */
export interface DonorProjectImpact {
  projectId: string;
  totalContribution: number;
  donationCount: number;
  lastDonatedAt: string;
}

/**
 * Aggregate all donations by projectId for a specific donor
 * Returns a map of projectId -> {totalContribution, donationCount, lastDonatedAt}
 */
export async function getDonorImpactByProject(
  donorEmail: string
): Promise<Map<string, DonorProjectImpact>> {
  try {
    const donations = await getDonationsByDonorEmail(donorEmail);
    const impactMap = new Map<string, DonorProjectImpact>();

    donations.forEach((donation: any) => {
      const projectId = donation.projectId;
      
      if (!projectId) return;

      if (!impactMap.has(projectId)) {
        impactMap.set(projectId, {
          projectId,
          totalContribution: 0,
          donationCount: 0,
          lastDonatedAt: new Date().toISOString(),
        });
      }

      const impact = impactMap.get(projectId)!;
      impact.totalContribution += donation.amount || 0;
      impact.donationCount += 1;
      
      // Update lastDonatedAt if this donation is more recent
      const donationDate = new Date(donation.createdAt || donation.donatedAt).toISOString();
      if (donationDate > impact.lastDonatedAt) {
        impact.lastDonatedAt = donationDate;
      }
    });

    return impactMap;
  } catch (error) {
    console.error('Error aggregating donor impact by project:', error);
    return new Map();
  }
}

/**
 * Get donor impact details with full project information
 * Returns array of projects the donor has supported with their contribution details
 */
export async function getDonorImpactWithProjects(donorEmail: string): Promise<any[]> {
  try {
    const impactMap = await getDonorImpactByProject(donorEmail);
    const results = [];

    // For each project, fetch the project details
    for (const [projectId, impact] of impactMap.entries()) {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
        
        const response = await fetch(
          `${API_BASE_URL}/projects/${projectId}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        let projectData = {
          id: projectId,
          title: 'Unknown Project',
          description: '',
          targetBudget: 0,
          raisedAmount: 0,
          category: 'General',
        };

        if (response.ok) {
          const result = await response.json();
          projectData = result.data || result;
        }

        results.push({
          ...impact,
          project: projectData,
          progressPercentage: projectData.targetBudget 
            ? Math.min(100, (projectData.raisedAmount / projectData.targetBudget) * 100) 
            : 0,
        });
      } catch (err) {
        console.warn(`Failed to fetch project details for ${projectId}:`, err);
        results.push({
          ...impact,
          project: {
            id: projectId,
            title: 'Unknown Project',
            description: '',
            targetBudget: 0,
            raisedAmount: 0,
            category: 'General',
          },
          progressPercentage: 0,
        });
      }
    }

    // Sort by lastDonatedAt (most recent first)
    return results.sort((a, b) => {
      const dateA = new Date(a.lastDonatedAt).getTime();
      const dateB = new Date(b.lastDonatedAt).getTime();
      return dateB - dateA;
    });
  } catch (error) {
    console.error('Error fetching donor impact with projects:', error);
    return [];
  }
}
