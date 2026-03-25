"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";

/**
 * Sidebar Navigation Component
 * 
 * Provides navigation menu for:
 * - Dashboard
 * - Donations
 * - Projects
 * - Reports (admin-only)
 * 
 * @author Umaima (Frontend/Auth UI)
 */
export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");
    setIsAuthenticated(!!token);
    setIsAdmin(role === "admin");
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    router.push("/auth/login");
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: "📊" },
    { name: "Donations", href: "/donations", icon: "💰" },
    { name: "Projects", href: "/projects", icon: "📁" },
    ...(isAdmin ? [{ name: "Financial Reports", href: "/admin/reports", icon: "📈" }] : []),
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <div className="w-64 bg-indigo-900 text-white min-h-screen flex flex-col shadow-lg">
      {/* Logo */}
      <div className="p-6 border-b border-indigo-700">
        <h1 className="text-2xl font-bold">🤝 CareBridge</h1>
        <p className="text-indigo-300 text-sm mt-1">NGO Management</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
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
            <p className="font-semibold">{localStorage.getItem("userName") || "User"}</p>
            {isAdmin && <p className="text-indigo-400 text-xs mt-1">👑 Admin</p>}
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
