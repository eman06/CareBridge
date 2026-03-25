# Frontend - CareBridge NGO Management Platform

## Overview
Next.js 16 + React 19 + Tailwind CSS frontend for CareBridge. Provides a modern, responsive UI for donation management, project tracking, and financial reporting.

## Tech Stack
- **Framework**: Next.js 16.2.1
- **React Version**: 19.2.4
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript 5
- **Build Tool**: Node.js/npm

## Project Structure

```
frontend/
├── package.json                           # NPM dependencies
├── next.config.ts                         # Next.js configuration
├── tsconfig.json                          # TypeScript configuration
├── tailwind.config.mjs                    # Tailwind CSS config
├── postcss.config.mjs                     # PostCSS configuration
├── eslint.config.mjs                      # ESLint configuration
├── app/
│   ├── page.tsx                          # Home/Landing page
│   ├── layout.tsx                        # Root layout with metadata
│   ├── globals.css                       # Global Tailwind styles
│   ├── middleware.ts                     # Auth middleware (Sprint 2)
│   ├── components/
│   │   ├── Sidebar.tsx                   # Navigation sidebar (Umaima)
│   │   └── DonationForm.tsx              # Donation form component (Umaima)
│   ├── lib/
│   │   └── api.ts                        # API client utilities (Maaz)
│   ├── dashboard/
│   │   └── page.tsx                      # Dashboard with stats (Umaima)
│   ├── auth/
│   │   └── login/
│   │       └── page.tsx                  # Login page (Umaima)
│   ├── admin/ (Protected)
│   │   └── reports/
│   │       └── page.tsx                  # Financial reports (Eman)
│   ├── donations/
│   │   └── page.tsx                      # Donations list (Maaz)
│   └── projects/
│       └── page.tsx                      # Projects management (Maaz)
├── public/
│   └── (static assets)
└── .next/ (build output)
```

## Setup & Installation

### Prerequisites
- Node.js 18+ 
- npm 9+
- Running Java backend on http://localhost:8080

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

Frontend will be available at **http://localhost:3000**

### 3. Build for Production
```bash
npm run build
npm start
```

### Using Docker
```bash
docker build -t carebridge-frontend .
docker run -p 3000:3000 carebridge-frontend
```

## Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build production-optimized bundle
npm run build

# Run production build
npm start

# Run ESLint on codebase
npm run lint
```

## Key Features

✅ Modern UI with Tailwind CSS 4
✅ Responsive design (mobile, tablet, desktop)
✅ Real-time form validation
✅ Error handling and user feedback
✅ Sidebar navigation with role-based menu
✅ Dashboard with financial statistics
✅ Donation form integrated into dashboard
✅ Admin-only protected pages
✅ Basic authentication system
✅ API integration with Java backend

## Work Division (Team Responsibilities)

| Team Member | Role | Components |
|-------------|------|------------|
| **Umaima** | Frontend/Auth UI | Sidebar, DonationForm, Dashboard, Login page |
| **Eman** | Backend/DB Logic | Reports page (admin), API integration |
| **Maaz** | CRUD/Export Logic | Donations page, Projects page, API utilities |

## Authentication

### Demo Credentials
```
Admin User:
  Email: admin@carebridge.org
  Password: admin123

Regular User:
  Email: any@email.com
  Password: any
```

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---
**Last Updated**: March 25, 2026
