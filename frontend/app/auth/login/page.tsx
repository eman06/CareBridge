"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import bcrypt from "bcryptjs";
import { doc, getDoc } from "firebase/firestore";
import { getFirestoreDb, isFirebaseReady } from "@/app/lib/firebase";
import { mockDatabase } from "@/app/lib/mockDatabase";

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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!formData.email.includes("@")) throw new Error("Please enter a valid email address");
      if (!formData.password) throw new Error("Please enter your password");

      const firebaseReady = isFirebaseReady();
      let userData: any;

      if (firebaseReady) {
        const db = getFirestoreDb();
        
        // FIX: The Null Guard for TypeScript
        if (!db) {
          throw new Error("Database connection failed. Please try again later.");
        }

        const userRef = doc(db, "users", formData.email);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          throw new Error("No account found with this email.");
        }
        userData = userSnap.data();
      } else {
        userData = await mockDatabase.getUserByEmail(formData.email);
        if (!userData) throw new Error("No account found in Demo Mode.");
        console.warn('📱 Demo Mode Active');
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(formData.password, userData.password);
      if (!passwordMatch) throw new Error("Incorrect password.");

      // Session Setup
      localStorage.setItem("authToken", `jwt-${Date.now()}`);
      localStorage.setItem("userId", userData.id);
      localStorage.setItem("userEmail", userData.email);
      localStorage.setItem("userName", `${userData.firstName} ${userData.lastName}`);
      localStorage.setItem("userRole", userData.role);

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-indigo-100">
      <div className="absolute top-8 left-8">
        <Link href="/" className="text-2xl font-bold text-indigo-600">🤝 CareBridge</Link>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
        <p className="text-gray-600 mb-6">Sign in to your CareBridge account</p>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Combined Demo/Info Box */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded text-sm">
          <p className="font-bold text-blue-800 mb-1">Demo Credentials:</p>
          <p className="text-gray-700"><strong>Admin:</strong> ei@cb.com / Admin123@</p>
          <p className="text-gray-700"><strong>donor:</strong> emannihsan@gmail.com / Donor123@</p>
        </div>

        <div className="text-center mt-6 space-y-3">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link href="/auth/signup" className="text-indigo-600 hover:underline font-semibold">Sign Up</Link>
          </p>
          <Link href="/" className="block text-gray-500 hover:text-indigo-600 text-sm">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}