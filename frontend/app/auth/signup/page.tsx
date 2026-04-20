"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import bcrypt from "bcryptjs";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { getFirestoreDb, isFirebaseReady } from "@/app/lib/firebase";
import { mockDatabase } from "@/app/lib/mockDatabase";

const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  if (password.length < 8) errors.push("At least 8 characters");
  if (!/[A-Z]/.test(password)) errors.push("One uppercase letter");
  if (!/[a-z]/.test(password)) errors.push("One lowercase letter");
  if (!/[0-9]/.test(password)) errors.push("One number");
  if (!/[!@#$%^&*]/.test(password)) errors.push("One special character (!@#$%^&*)");
  return { valid: errors.length === 0, errors };
};

export default function SignUp() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "volunteer",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "password") {
      const validation = validatePassword(value);
      setPasswordErrors(validation.errors);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // 1. Validation Logic
      const passwordValidation = validatePassword(formData.password);
      if (!passwordValidation.valid) {
        throw new Error(`Password missing: ${passwordValidation.errors.join(", ")}`);
      }
      if (formData.password !== formData.confirmPassword) {
        throw new Error("Passwords do not match");
      }

      // 2. Hashing (Note: Better done on server-side!)
      const hashedPassword = await bcrypt.hash(formData.password, 10);
      const userId = `user-${Date.now()}`;
      const fullName = `${formData.firstName} ${formData.lastName}`;

      // 3. Database Logic
      if (isFirebaseReady()) {
        const db = getFirestoreDb();
        if (!db) {
    throw new Error("Database initialization failed");
  }
        const userRef = doc(db, "users", formData.email);
        const existingUser = await getDoc(userRef);

        if (existingUser.exists()) throw new Error("Email already registered");

        await setDoc(userRef, {
          id: userId,
          ...formData,
          password: hashedPassword,
          active: true,
          createdAt: new Date(),
        });
      } else {
        // Mock DB Logic...
        await mockDatabase.createUser({ id: userId, ...formData, password: hashedPassword, active: true } as any);
      }

      // 4. Session Storage
      localStorage.setItem("userId", userId);
      localStorage.setItem("userName", fullName);
      localStorage.setItem("userRole", formData.role);

      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1500);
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
        
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">⚠️ {error}</div>}
        {success && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md text-sm">✅ Success! Redirecting...</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input name="firstName" placeholder="First Name" onChange={handleChange} required className="border p-2 rounded-lg" />
            <input name="lastName" placeholder="Last Name" onChange={handleChange} required className="border p-2 rounded-lg" />
          </div>

          <input name="email" type="email" placeholder="Email" onChange={handleChange} required className="w-full border p-2 rounded-lg" />

          <select name="role" value={formData.role} onChange={handleChange} className="w-full border p-2 rounded-lg bg-white">
            <option value="volunteer">Volunteer</option>
            <option value="donor">Donor</option>
            <option value="admin">Admin</option>
          </select>

          <div>
            <input name="password" type="password" placeholder="Password" onChange={handleChange} required className="w-full border p-2 rounded-lg" />
            <div className="mt-2 space-y-1">
              {["At least 8 characters", "One uppercase letter", "One lowercase letter", "One number", "One special character (!@#$%^&*)"].map((req) => (
                <p key={req} className={`text-xs ${passwordErrors.includes(req) ? "text-gray-400" : "text-green-600"}`}>
                  {passwordErrors.includes(req) ? "○" : "●"} {req}
                </p>
              ))}
            </div>
          </div>

          <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} required className="w-full border p-2 rounded-lg" />

          <button
            type="submit"
            disabled={loading || passwordErrors.length > 0}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>
      </div>
    </div>
  );
}