import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-indigo-600">🤝 CareBridge</div>
          <div className="space-x-4">
            <Link href="/auth/signup" className="text-gray-600 hover:text-indigo-600">
              Sign Up
            </Link>
            <Link href="/auth/login" className="text-gray-600 hover:text-indigo-600">
              Log In
            </Link>
            <Link href="/dashboard" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="text-center max-w-2xl">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Empower Your NGO with CareBridge
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Streamlined donation management, project tracking, and financial reporting for modern NGOs
          </p>
          
          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="text-3xl mb-2">💰</div>
              <h3 className="font-semibold text-gray-900 mb-2">Donation Management</h3>
              <p className="text-sm text-gray-600">Track donations with real-time statistics</p>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="text-3xl mb-2">📊</div>
              <h3 className="font-semibold text-gray-900 mb-2">Financial Reports</h3>
              <p className="text-sm text-gray-600">Comprehensive analytics and aggregated insights</p>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="text-3xl mb-2">📁</div>
              <h3 className="font-semibold text-gray-900 mb-2">Project Tracking</h3>
              <p className="text-sm text-gray-600">Organize and monitor all NGO initiatives</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center">
            <Link href="/auth/signup" className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-700 inline-block">
              Get Started (Sign Up)
            </Link>
            <Link href="/auth/login" className="bg-gray-300 text-gray-900 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-400 inline-block">
              Log In
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center py-4">
        <p>&copy; 2026 CareBridge. All rights reserved.</p>
      </footer>
    </div>
  );
}
