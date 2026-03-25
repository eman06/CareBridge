import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Authentication Middleware (Sprint 2)
 * 
 * Protects /admin routes to ensure only logged-in admin users can access them.
 * Redirects unauthenticated users to /auth/login
 * 
 * To use this:
 * 1. Rename this file to middleware.ts in the root of the app/ directory
 * 2. Configure matcher in matcher config below
 * 
 * 









 
 */

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check if accessing protected admin routes
  if (pathname.startsWith("/admin")) {
    // Get auth token from cookies or localStorage would require checking in client
    // For now, we'll implement basic checks
    // In production, use proper session/JWT validation

    // Since middleware runs on server, we need to check headers or cookies
    // For this POC, showing how it would work:
    const token = request.cookies.get("authToken");

    if (!token) {
      // Redirect to login page
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  return NextResponse.next();
}

// Configure which routes this middleware applies to
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
