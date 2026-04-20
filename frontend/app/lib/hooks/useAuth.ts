'use client';

/**
 * Auth Hook - useAuth()
 * 
 * Simplifies authentication and user context management
 * Usage in components:
 * 
 * const { userId, userName, userEmail, userRole, isAdmin, isVolunteer, isLoading } = useAuth();
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/app/lib/types/volunteer';

interface UseAuthReturn {
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  userRole: UserRole | null;
  isAdmin: boolean;
  isVolunteer: boolean;
  isDonor: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => void;
}

/**
 * useAuth Hook
 * Returns user information from localStorage
 * @param requiredRole - Optional: redirect if user doesn't have this role
 */
export function useAuth(requiredRole?: UserRole): UseAuthReturn {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get user data from localStorage
    const storedUserId = localStorage.getItem('userId');
    const storedUserName = localStorage.getItem('userName');
    const storedUserEmail = localStorage.getItem('userEmail');
    const storedUserRole = localStorage.getItem('userRole') as UserRole | null;

    setUserId(storedUserId);
    setUserName(storedUserName);
    setUserEmail(storedUserEmail);
    setUserRole(storedUserRole);

    // Check if user has required role
    if (requiredRole && requiredRole !== storedUserRole) {
      router.push(storedUserRole ? '/dashboard' : '/auth/login');
    }

    setIsLoading(false);
  }, [requiredRole, router]);

  const logout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('authToken');
    router.push('/auth/login');
  };

  return {
    userId,
    userName,
    userEmail,
    userRole,
    isAdmin: userRole === 'admin',
    isVolunteer: userRole === 'volunteer',
    isDonor: userRole === 'donor',
    isAuthenticated: !!userId && !!userRole,
    isLoading,
    logout,
  };
}

/**
 * Usage Examples:
 * 
 * // In a volunteer component
 * const { userId, userName, isVolunteer, logout } = useAuth('volunteer');
 * 
 * // In an admin component
 * const { isAdmin, userId } = useAuth('admin');
 * 
 * // In a public component
 * const { isAuthenticated, userRole } = useAuth();
 */
