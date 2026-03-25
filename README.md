# 🤝 CareBridge - NGO Management Platform

A modern, web-based NGO management system built with **Next.js** (Frontend), **Java Spring Boot** (Backend), and **Firebase** (Database).

Migrating from a Java Swing desktop application to a full-stack web solution with real-time donation tracking, project management, and comprehensive financial reporting.

## 📋 Project Overview

**CareBridge** is an NGO management platform designed to streamline operations for non-governmental organizations. It provides:

- 💰 **Donation Management**: Track donations in real-time with donor information
- 📊 **Financial Reports**: Generate comprehensive financial analytics (Total = ∑ all donations)
- 📁 **Project Tracking**: Organize and monitor NGO initiatives
- 🔐 **Authentication**: Secure access with role-based access control
- 📈 **Dashboard**: Real-time statistics and KPIs

## 🏗️ Architecture

### Monorepo Structure
```
CareBridge/
├── frontend/                    # Next.js 16 + React 19 + Tailwind CSS
│   ├── app/
│   │   ├── components/         # Reusable UI components
│   │   ├── lib/                # API utilities and helpers
│   │   ├── auth/               # Authentication pages
│   │   ├── dashboard/          # Dashboard page
│   │   ├── admin/              # Admin-only pages
│   │   └── middleware.ts       # Next.js authentication middleware
│   └── package.json
│
├── backend/                     # Java Spring Boot + Firebase
│   ├── src/main/java/com/carebridge/
│   │   ├── config/             # Firebase & CORS configuration
│   │   ├── model/              # Domain models (Donation, Project)
│   │   ├── controller/         # REST endpoints
│   │   ├── service/            # Business logic
│   │   └── repository/         # Data access layer
│   └── pom.xml                 # Maven dependencies
│
├── docker-compose.yml          # Multi-container orchestration
├── setup.sh / setup.ps1        # Automated setup scripts
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- npm 9+
- Firebase account (optional for production)

### Automated Setup

#### macOS/Linux:
```bash
chmod +x setup.sh
./setup.sh
```

#### Windows PowerShell:
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
.\setup.ps1
```

### Manual Setup

**1. Backend Setup**
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
Backend runs on: `http://localhost:8080`

**2. Frontend Setup (in another terminal)**
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:3000`

### Using Docker Compose
```bash
docker-compose up -d
```
- Frontend: http://localhost:3000
- Backend: http://localhost:8080
- Firestore Emulator: http://localhost:8081

## 📚 Documentation

- **[Backend Documentation](./backend/README.md)** - Java Spring Boot setup, API endpoints, Firebase configuration
- **[Frontend Documentation](./frontend/README.md)** - Next.js setup, components, authentication

## 🔑 Demo Credentials

**Admin User**
```
Email: admin@carebridge.org
Password: admin123
```

**Regular User**
```
Email: any@example.com
Password: any
```

## 📡 API Endpoints

### Donations API
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/donations` | Create a new donation |
| GET | `/api/donations` | Get all donations |
| GET | `/api/donations/{id}` | Get donation by ID |
| GET | `/api/donations/project/{projectId}` | Get donations by project |

### Financial Reports API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/financial` | Get overall financial report |
| GET | `/api/reports/project/{projectId}` | Get project donation total |

## 🧮 Financial Report Formula

The financial report calculates total donations using:

$$\text{Total Donations} = \sum_{\text{status}=\text{COMPLETED}} \text{Donation Amount}$$

**Example Response**:
```json
{
  "totalDonations": 5000.00,
  "totalDonationCount": 10,
  "averageDonation": 500.00,
  "highestDonation": 1000.00,
  "lowestDonation": 100.00,
  "reportGeneratedAt": "2026-03-25T10:35:00"
}
```

## 👥 Team Responsibilities

| Team Member | Role | Responsibilities |
|-------------|------|------------------|
| **Umaima** | Frontend/Auth UI | Layout, Navigation, Login, Dashboard, Auth components |
| **Eman** | Backend/DB Logic | Firebase Config, Models, Repositories, Financial Reports |
| **Maaz** | CRUD/Export Logic | Controllers, Services, API utilities, Error handling |

## 🔐 Security Features

- ✅ CORS configuration for frontend-backend communication
- ✅ Authentication middleware for protected routes
- ✅ Role-based access control (admin/user)
- ✅ Input validation on frontend and backend
- ✅ Error handling and logging

## 🔄 Task 1: Project Initialization

### ✅ Completed
- [x] Monorepo structure with `/frontend` and `/backend` folders
- [x] `docker-compose.yml` for simultaneous execution
- [x] Automated setup scripts (`setup.sh` and `setup.ps1`)

## 🛠️ Task 2: Backend (Java Spring Boot)

### ✅ Completed
- [x] Spring Boot 3.2.0, Spring Web, Lombok
- [x] Firebase Admin SDK integration
- [x] `FirebaseConfig.java` for Firebase initialization
- [x] `Donation` and `Project` POJOs
- [x] `DonationController` with POST endpoint (`/api/donations`)
- [x] `FinancialReportService` with formula: Total = ∑(Donations)
- [x] `FinancialReportController` endpoints
- [x] CORS configuration enabled

## 🎨 Task 3: Frontend (Next.js + Tailwind CSS)

### ✅ Completed
- [x] Layout with sidebar navigation (Dashboard, Donations, Projects, Reports)
- [x] `Sidebar.tsx` component with role-based menus
- [x] `DonationForm.tsx` component POSTing to `/api/donations`
- [x] `Dashboard.tsx` with real-time stats
- [x] API utilities (`lib/api.ts`) for backend communication
- [x] Home landing page
- [x] Tailwind CSS styling

## 🔐 Task 4: Authentication (Sprint 2)

### ✅ Completed
- [x] Basic login page (`/auth/login`)
- [x] Authentication middleware template
- [x] Protected `/admin/reports` route
- [x] Role-based UI elements (admin-only menu items)
- [x] localStorage-based token storage

### 🔜 To be Completed (Sprint 2)
- [ ] Firebase Authentication integration
- [ ] JWT token generation
- [ ] Proper session management
- [ ] Password reset functionality
- [ ] Email verification

## 🚦 CORS Configuration

The backend is configured to accept requests from:
```
http://localhost:3000
http://127.0.0.1:3000
http://localhost:3001
```

Frontend communicates with backend at: `http://localhost:8080/api`

## 📦 Technology Stack

### Frontend
- **Framework**: Next.js 16.2.1
- **UI Library**: React 19.2.4
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript 5
- **HTTP Client**: Native Fetch API

### Backend
- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **Database**: Firebase Firestore
- **ORM**: Firebase Admin SDK
- **Build Tool**: Maven
- **Utilities**: Lombok

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **CI/CD**: Configured for multiple platforms

## 🛠️ Build & Deployment

### Development
```bash
# Terminal 1: Backend
cd backend && mvn spring-boot:run

# Terminal 2: Frontend
cd frontend && npm run dev
```

### Production Build
```bash
# Backend
mvn clean package
java -jar target/carebridge-backend-1.0.0.jar

# Frontend
npm run build
npm start
```

### Docker Deployment
```bash
docker-compose up -d --build
```

## 📊 Project Status

| Task | Status | Owner |
|------|--------|-------|
| Project Structure | ✅ Complete | Team |
| Backend Setup | ✅ Complete | Eman |
| Frontend Setup | ✅ Complete | Umaima |
| Authentication | 🟡 In Progress | Umaima |
| Donation CRUD | ✅ Complete | Maaz |
| Financial Reports | ✅ Complete | Eman |
| Export Features | 🔜 Planned | Maaz |
| Testing | 🔜 Planned | Team |

## 🐛 Troubleshooting

### Backend Issues

**Problem**: Firebase connection refused
```
Solution: Ensure serviceAccountKey.json is in backend/src/main/resources/
```

**Problem**: Port 8080 already in use
```
Solution: Change server.port in application.properties or use: lsof -i :8080
```

### Frontend Issues

**Problem**: Cannot connect to backend
```
Solution: Verify backend is running on port 8080 and CORS is enabled
```

**Problem**: Tailwind styles not loading
```
Solution: Run npm install and ensure globals.css is imported in layout.tsx
```

## 📚 Additional Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Spring Boot Docs](https://spring.io/projects/spring-boot)
- [Firebase Admin SDK](https://firebase.google.com/docs/database/admin/start)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)

## 📝 License

This project is proprietary to CareBridge NGO Management.

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review individual README files
3. Check backend and frontend logs
4. Contact the development team

---

**Last Updated**: March 25, 2026
**Version**: 1.0.0-alpha
**Status**: Active Development


### 🎯 Next Sprint Goals

- [ ] Implement Firebase Authentication (Umaima)
- [ ] Add JWT token generation and validation (Eman)
- [ ] Create export functionality for reports (Maaz)
- [ ] Add unit and integration tests
- [ ] Set up CI/CD pipeline
- [ ] Performance optimization
- [ ] Security audit
