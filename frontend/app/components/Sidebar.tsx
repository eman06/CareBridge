"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import NotificationCenter from "./NotificationCenter";

/**
 * Sidebar Navigation Component
 * * Provides navigation menu for Dashboard, Donations, Projects, and Admin tools.
 */
export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    
    setIsAuthenticated(!!token);
    setUserRole(role);
    setUserName(name);
    setUserEmail(email);
  }, []);

  const handleLogout = () => {
    localStorage.clear(); // Cleans up all auth data at once
    router.push("/auth/login");
  };

  // Canonical routes
  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: "📊", roles: ["volunteer", "admin"] },
    { name: "My Profile", href: "/profile", icon: "👤", roles: ["volunteer"] },
    { name: "Browse Tasks", href: "/projects", icon: "📁", roles: ["volunteer"] },
    { name: "My Availability", href: "/volunteer/availability", icon: "⏰", roles: ["volunteer"] },
    { name: "Log Hours", href: "/volunteer/log-hours", icon: "⏱️", roles: ["volunteer"] },
    { name: "Make a Donation", href: "/donor/donate", icon: "💝", roles: ["donor"] },
    { name: "View Impact", href: "/donor/impact", icon: "🎯", roles: ["donor"] },
    { name: "Donations", href: "/donations", icon: "💰", roles: ["donor", "admin"] },
    { name: "My Donations", href: "/donor/history", icon: "❤️", roles: ["donor"] },
    { name: "Verify Hours", href: "/admin/verify", icon: "✅", roles: ["admin"] },
    { name: "Manage Projects", href: "/admin/projects", icon: "📋", roles: ["admin"] },
    { name: "Volunteer Roster", href: "/admin/volunteers", icon: "👫", roles: ["admin"] },
    { name: "Assign Tasks", href: "/admin/tasks", icon: "👥", roles: ["admin"] },
    { name: "Generate Reports", href: "/admin/reports-new", icon: "📈", roles: ["admin"] },
    { name: "Compliance Dashboard", href: "/regulatory/dashboard", icon: "⚖️", roles: ["admin", "regulatory"] },
  ];

  // Filter navigation items by role
  const visibleItems = navItems.filter(
    (item) => userRole && item.roles.includes(userRole)
  );

  const isActive = (href: string) => pathname === href;

  return (
    <div className="w-64 bg-indigo-900 text-white min-h-screen flex flex-col shadow-lg">
      {/* Logo */}
      <div className="p-6 border-b border-indigo-700">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">🤝 CareBridge</h1>
            <p className="text-indigo-300 text-sm mt-1">NGO Management</p>
          </div>
          <NotificationCenter userEmail={userEmail} userRole={userRole} />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {visibleItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              isActive(item.href)
                ? "bg-indigo-700 text-white"
                : "text-indigo-100 hover:bg-indigo-800"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* User Section */}
      {isAuthenticated && (
        <div className="border-t border-indigo-700 p-4">
          <div className="bg-indigo-800 rounded-lg p-4 mb-4">
            <p className="text-indigo-300 text-xs mb-1">Logged in as</p>
            <p className="font-semibold text-sm">{userName || "User"}</p>
            <p className="text-indigo-400 text-xs mt-2 capitalize">
              {userRole === "admin" && "👑 Administrator"}
              {userRole === "volunteer" && "🤝 Volunteer"}
              {userRole === "donor" && "💰 Donor"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium transition"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}