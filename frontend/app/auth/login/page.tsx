"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

/**
 * Login Page
 * 
 * Simple authentication form (Sprint 2 basic implementation)
 * Accepts email and password
 * Stores auth token in localStorage
 * 
 * @author Umaima (Frontend/Auth UI)
 */
export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    try {
      // Mock authentication - in production, call your authentication API
      if (formData.email === "admin@carebridge.org" && formData.password === "admin123") {
        // Store token and user info
        localStorage.setItem("authToken", "mock-jwt-token-" + Date.now());
        localStorage.setItem("userRole", "admin");
        localStorage.setItem("userName", "Admin User");
        router.push("/dashboard");
      } else if (formData.email && formData.password) {
        // Regular user login
        localStorage.setItem("authToken", "mock-jwt-token-" + Date.now());
        localStorage.setItem("userRole", "user");
        localStorage.setItem("userName", formData.email.split("@")[0]);
        router.push("/dashboard");
      } else {
        setError("Please fill in all fields");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed";
      setError(errorMessage);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-indigo-100">
      {/* Logo in top-left */}
      <div className="absolute top-8 left-8">
        <Link href="/" className="text-2xl font-bold text-indigo-600">
          🤝 CareBridge
        </Link>
      </div>

      {/* Login Card */}
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
        <p className="text-gray-600 mb-6">Sign in to your CareBridge account</p>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="you@example.com"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
            />
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="remember"
              className="h-4 w-4 border-gray-300 rounded cursor-pointer"
            />
            <label htmlFor="remember" className="ml-2 text-sm text-gray-600 cursor-pointer">
              Remember me
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
          <p className="text-sm font-semibold text-gray-900 mb-2">Demo Credentials:</p>
          <p className="text-sm text-gray-600">
            <strong>Admin:</strong> admin@carebridge.org / admin123
          </p>
          <p className="text-sm text-gray-600">
            <strong>User:</strong> Any email / any password
          </p>
        </div>

        {/* Forgot Password Link */}
        <div className="text-center mt-6">
          <a href="#" className="text-indigo-600 hover:underline text-sm">
            Forgot your password?
          </a>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-4">
          <Link href="/" className="text-gray-600 hover:text-indigo-600 text-sm">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
