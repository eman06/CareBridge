# CareBridge Architecture Documentation

## System Architecture Overview

CareBridge is a three-tier web application following the separation of concerns principle:

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│                    (Next.js Frontend)                            │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Next.js App (React 19, TypeScript, Tailwind CSS)        │   │
│  │ • Components (Sidebar, DonationForm, Dashboard)         │   │
│  │ • Pages (Dashboard, Donations, Projects, Reports)       │   │
│  │ • Middleware (Authentication Guard)                     │   │
│  │ • API Client (fetch-based utilities)                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                           │                                      │
│                    HTTP/REST (port 3000)                         │
│                           │                                      │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                           │
│              (Spring Boot REST API Backend)                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            Spring Boot Application                      │   │
│  │                 (Java 17)                               │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Controllers (Request/Response Handling)         │   │   │
│  │  │ • DonationController                            │   │   │
│  │  │ • FinancialReportController                     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                       │                                 │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Services (Business Logic)                       │   │   │
│  │  │ • DonationService                               │   │   │
│  │  │ • FinancialReportService                        │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                       │                                 │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Repositories (Data Access)                      │   │   │
│  │  │ • DonationRepository                            │   │   │
│  │  │ • ProjectRepository                             │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                       │                                 │   │
│  │                Configuration Layer                     │   │
│  │  • FirebaseConfig (SDK initialization)                 │   │
│  │  • CorsConfig (Cross-origin requests)                  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                           │                                      │
│                   REST API (port 8080)                           │
│                           │                                      │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                               │
│                  (Firebase Firestore)                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Cloud Firestore Database                               │   │
│  │ • Collections: donations, projects                      │   │
│  │ • Real-time synchronization                            │   │
│  │ • Authentication: Service Account Key                  │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Request/Response Flow Example

### Donation Creation Flow

```
1. USER ACTION (Frontend)
   User fills donation form → clicks "Donate Now"

2. CLIENT PROCESSING (Next.js)
   Form validation → Convert to payload → Call API client

3. NETWORK REQUEST
   POST http://localhost:8080/api/donations
   Headers: Content-Type: application/json
   Body: {
     projectId: "proj-123",
     donorName: "John",
     amount: 500,
     ...
   }

4. BACKEND PROCESSING (Spring Boot)
   a) Request reaches DonationController
   b) Controller calls DonationService.createDonation()
   c) Service calls DonationRepository.save()
   d) Repository sends to Firebase Firestore
   e) Firebase returns document ID
   f) Service returns saved Donation object
   g) Controller builds response JSON
   h) Response sent back to frontend

5. SUCCESS RESPONSE
   {
     "success": true,
     "message": "Donation created successfully",
     "data": {
       "id": "auto-generated-id",
       "donorName": "John",
       "amount": 500,
       "status": "PENDING",
       "createdAt": "2026-03-25T10:30:00"
     }
   }

6. FRONTEND HANDLING
   Component receives JSON
   State updated with new donation
   Success message displayed
   Form cleared
   localStorage updated if needed
   (Optional) onSuccess callback triggered

7. USER FEEDBACK
   Message: "✅ Thank you! Your donation has been recorded."
   Dashboard auto-refreshes
```

## Database Schema

### Donations Collection
```firestore
/donations/{id}
├── id (string) - Auto-generated by Firestore
├── projectId (string) - Reference to project
├── donorName (string) - Full name
├── donorEmail (string) - Email address
├── amount (number) - Donation amount
├── currency (string) - e.g., "USD"
├── paymentMethod (string) - "CREDIT_CARD", "BANK_TRANSFER", "CASH"
├── status (string) - "PENDING", "COMPLETED", "FAILED"
├── description (string) - Optional note
├── donatedAt (timestamp) - When donation was made
├── createdAt (timestamp) - When record created
└── updatedAt (timestamp) - Last update
```

### Projects Collection
```firestore
/projects/{id}
├── id (string) - Auto-generated
├── title (string) - Project name
├── description (string) - Details
├── targetAmount (number) - Fundraising goal
├── raisedAmount (number) - Amount collected
├── status (string) - "ACTIVE", "COMPLETED", "ON_HOLD"
├── category (string) - "HEALTH", "EDUCATION", "EMERGENCY"
├── startDate (timestamp)
├── endDate (timestamp)
├── createdAt (timestamp)
└── updatedAt (timestamp)
```

## API Contract

### POST /api/donations

**Request Body**:
```json
{
  "projectId": "proj-123",
  "donorName": "John Doe",
  "donorEmail": "john@example.com",
  "amount": 500.00,
  "currency": "USD",
  "paymentMethod": "CREDIT_CARD",
  "description": "Donation for education"
}
```

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Donation created successfully",
  "data": {
    "id": "auto-generated-id",
    "projectId": "proj-123",
    "donorName": "John Doe",
    "amount": 500.00,
    "status": "PENDING",
    "createdAt": "2026-03-25T10:30:00"
  }
}
```

**Error Response (500 Internal Server Error)**:
```json
{
  "success": false,
  "message": "Failed to create donation",
  "error": "Firestore connection error"
}
```

### GET /api/reports/financial

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Financial report generated successfully",
  "data": {
    "totalDonations": 5000.00,
    "totalDonationCount": 10,
    "averageDonation": 500.00,
    "highestDonation": 1000.00,
    "lowestDonation": 100.00,
    "reportGeneratedAt": "2026-03-25T10:35:00"
  }
}
```

## Authentication & Authorization

### Current Implementation (Sprint 1)
- ✅ Mock authentication with localStorage
- ✅ Role-based UI rendering (admin vs. user)
- ✅ Middleware template for route protection
- ✅ Demo credentials in login page

### Planned (Sprint 2)
- Firebase Authentication
- JWT token generation
- Server-side session validation
- Token refresh mechanism
- Password hashing with BCrypt
- Email verification

## CORS Configuration

```
Allowed Origins:
  - http://localhost:3000 (development)
  - http://127.0.0.1:3000 (alternative localhost)
  - http://localhost:3001 (testing)

Allowed Methods:
  - GET, POST, PUT, DELETE, PATCH, OPTIONS

Allowed Headers:
  - All (*) - in development
  - Specific in production

Max Age: 3600 seconds (1 hour)
Credentials: Allowed
```

## Deployment Architecture

### Development
```
Local Machine
├── Frontend: localhost:3000 (npm run dev)
├── Backend: localhost:8080 (mvn spring-boot:run)
└── Firebase: Cloud (production) or Emulator (local)
```

### Docker/Container
```
Docker Compose
├── carebridge-frontend (Next.js, port 3000)
├── carebridge-backend (Spring Boot, port 8080)
└── firestore-emulator (optional, port 8081)
```

### Production (Future)
```
Cloud Deployment (e.g., AWS, GCP)
├── Frontend: Next.js on Vercel or Cloud Run
├── Backend: Spring Boot on App Engine or Cloud Run
├── Database: Firebase Firestore
├── CDN: CloudFront or Cloud CDN
└── SSL/TLS: Automatic with cloud providers
```

## Performance Considerations

### Frontend Optimization
1. **Code Splitting**: Next.js automatic route splitting
2. **Image Optimization**: next/image component
3. **CSS**: Tailwind purges unused styles
4. **API Caching**: Can implement React Query for data caching

### Backend Optimization
1. **Database Indexing**: Set up Firestore composite indexes
2. **Response Caching**: Spring Cache abstraction
3. **Pagination**: Implement for large datasets
4. **Connection Pooling**: Managed by Firebase Admin SDK

### Network Optimization
1. **Compression**: gzip enabled by default
2. **HTTP/2**: Supported by modern servers
3. **Minimal Payloads**: JSON responses optimized

## Security Measures

### Implemented
- ✅ CORS validation
- ✅ Input validation on both tiers
- ✅ Error handling without leaking sensitive info
- ✅ Logging for audit trails
- ✅ Role-based menu visibility

### Planned
- Firebase Security Rules
- API rate limiting
- Request signing
- SQL injection prevention (N/A - using Firestore)
- CSRF protection
- Content Security Policy headers

## Error Handling Strategy

### Frontend
1. Try-catch blocks in async operations
2. User-friendly error messages
3. Automatic error logging
4. Retry mechanisms for failed requests
5. Fallback UI states

### Backend
1. Exception handling at controller level
2. Detailed logging with SLF4J
3. Consistent error response format
4. HTTP status codes (201, 500, 404, etc.)
5. No stack traces in production responses

## Monitoring & Logging

### Frontend
- Browser console errors
- Network tab analysis
- Error tracking (future: Sentry)

### Backend
- Spring Boot Actuator endpoints
- Application logs (INFO, WARN, ERROR)
- Firebase audit logs
- Request/response logging

## Technology Decision Rationale

| Component | Choice | Why |
|-----------|--------|-----|
| Frontend | Next.js | SSR support, built-in routing, Vercel integration |
| React | 19.x | Latest features, improved compiler, better performance |
| Styling | Tailwind | Utility-first, smaller bundle, rapid development |
| Backend | Spring Boot | Enterprise-grade, mature ecosystem, easy integration |
| Database | Firebase | Serverless, real-time, built-in security, scalability |
| ORM | Firebase Admin SDK | Native support, no translation layer needed |
| Language | Java 17 | Modern features (records, sealed classes), LTS support |

## Data Flow Diagram

```
User Input
    ↓
Form Component (DonationForm.tsx)
    ↓
Validation
    ↓
API Client (lib/api.ts)
    ↓
HTTP POST Request
    ↓
Spring Boot Controller
    ↓
Spring Boot Service
    ↓
Spring Boot Repository
    ↓
Firebase Firestore
    ↓
Response JSON ← Error or Success
    ↓
Frontend Handler
    ↓
State Update
    ↓
UI Re-render
    ↓
User Feedback
```

---
**Last Updated**: March 25, 2026
**Architect**: Senior Full-Stack Engineer
