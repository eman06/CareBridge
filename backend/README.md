# Backend - CareBridge NGO Management Platform

## Overview
Java Spring Boot backend for CareBridge, an NGO management platform. Provides REST APIs for donations, projects, and financial reporting. Uses Firebase Firestore for data persistence.

## Tech Stack
- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **Database**: Firebase Firestore
- **Build Tool**: Maven
- **ORM**: Firebase Admin SDK

## Project Structure

```
backend/
├── pom.xml                                 # Maven dependencies and build config
├── src/
│   ├── main/
│   │   ├── java/com/carebridge/
│   │   │   ├── CareBridgeApplication.java  # Spring Boot entry point
│   │   │   ├── config/
│   │   │   │   ├── FirebaseConfig.java     # Firebase initialization (Eman)
│   │   │   │   └── CorsConfig.java         # CORS configuration (Maaz)
│   │   │   ├── model/
│   │   │   │   ├── Donation.java           # Donation POJO (Eman)
│   │   │   │   ├── Project.java            # Project POJO (Eman)
│   │   │   │   └── FinancialReport.java    # Report DTO (Maaz)
│   │   │   ├── controller/
│   │   │   │   ├── DonationController.java         # Donation APIs (Maaz)
│   │   │   │   └── FinancialReportController.java  # Report APIs (Eman)
│   │   │   ├── service/
│   │   │   │   ├── DonationService.java           # Donation logic (Maaz)
│   │   │   │   └── FinancialReportService.java    # Report calculation (Eman)
│   │   │   └── repository/
│   │   │       ├── DonationRepository.java        # Donation DB access (Eman)
│   │   │       └── ProjectRepository.java         # Project DB access (Eman)
│   │   └── resources/
│   │       ├── application.properties             # Spring config
│   │       └── serviceAccountKey.json             # Firebase credentials
│   └── test/
│       └── java/com/carebridge/                   # Unit tests (To be added)
```

## Setup & Installation

### Prerequisites
- Java 17 or higher
- Maven 3.8+
- Firebase account with Firestore database
- Firebase service account key

### 1. Firebase Service Account Key
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a project named "carebridge-project" or update the name in `application.properties`
3. Navigate to **Settings → Service Accounts**
4. Click **Generate New Private Key**
5. Replace `src/main/resources/serviceAccountKey.json` with your downloaded key

### 2. Build Backend
```bash
cd backend
mvn clean install
```

### 3. Run Backend
```bash
# Development
mvn spring-boot:run

# Or using JAR
mvn clean package
java -jar target/carebridge-backend-1.0.0.jar
```

The backend will start on `http://localhost:8080`

## API Endpoints

### Donations API
- **POST** `/api/donations` - Create a new donation
- **GET** `/api/donations` - Get all donations
- **GET** `/api/donations/{id}` - Get donation by ID
- **GET** `/api/donations/project/{projectId}` - Get donations by project

### Financial Reports API
- **GET** `/api/reports/financial` - Get overall financial report (Total = ∑ all donations)
- **GET** `/api/reports/project/{projectId}` - Get total donations for a project

## Request/Response Examples

### Create Donation
**Request:**
```json
POST /api/donations
Content-Type: application/json

{
  "projectId": "proj-123",
  "donorName": "John Doe",
  "donorEmail": "john@example.com",
  "amount": 500.00,
  "currency": "USD",
  "paymentMethod": "CREDIT_CARD",
  "description": "Donation for education project"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Donation created successfully",
  "data": {
    "id": "doc-auto-generated-id",
    "projectId": "proj-123",
    "donorName": "John Doe",
    "donorEmail": "john@example.com",
    "amount": 500.00,
    "currency": "USD",
    "paymentMethod": "CREDIT_CARD",
    "status": "PENDING",
    "description": "Donation for education project",
    "createdAt": "2026-03-25T10:30:00",
    "updatedAt": "2026-03-25T10:30:00"
  }
}
```

### Get Financial Report
**Request:**
```
GET /api/reports/financial
```

**Response:**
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

## CORS Configuration
The backend is configured to accept requests from:
- `http://localhost:3000` (Next.js frontend)
- `http://127.0.0.1:3000`
- `http://localhost:3001`

## Work Division (Team Responsibilities)

| Team Member | Role | Responsibilities |
|-------------|------|------------------|
| **Eman** | Backend/DB Logic | FirebaseConfig, Models (Donation, Project), Repositories, FinancialReportService |
| **Maaz** | CRUD/Export Logic | CorsConfig, Services (DonationService), Controllers, Error Handling |
| **Umaima** | Frontend/Auth UI | Next.js components, Authentication, Layout, Login page |

## Financial Report Formula
$$Total = \sum_{i=1}^{n} Donation_i \text{ where } Status = \text{COMPLETED}$$

## Key Features

✅ Firebase Firestore integration with Admin SDK
✅ Clean layered architecture (Controller → Service → Repository)
✅ CORS enabled for frontend communication
✅ Comprehensive error handling and logging
✅ Financial aggregation and reporting
✅ Project-specific donation tracking
✅ Status-based filtering (PENDING, COMPLETED, FAILED)

## Development Notes

### Logging
All components use SLF4J for logging. Check console output for debugging:
```
INFO com.carebridge.service.FinancialReportService - Financial report generated - Total: $5000.0, Count: 10
```

### Exception Handling
- All endpoints return consistent JSON responses with `success` boolean
- Detailed error messages provided for debugging
- 500 Internal Server Error for backend failures
- 404 Not Found for missing resources
- 201 Created for successful POST requests

### Testing
Unit tests can be added in `src/test/java/com/carebridge/`

## Helpful Commands

```bash
# Build without running tests
mvn clean install -DskipTests

# Run specific test class
mvn test -Dtest=DonationRepositoryTest

# Check for dependency issues
mvn dependency:tree

# Clean build artifacts
mvn clean
```

## Troubleshooting

### Issue: "serviceAccountKey.json not found"
**Solution**: Ensure the file exists at `src/main/resources/serviceAccountKey.json` and contains valid Firebase credentials.

### Issue: "Connection refused to Firestore"
**Solution**: Check Firebase project ID in `application.properties` and ensure service account has Firestore permissions.

### Issue: CORS errors from frontend
**Solution**: Verify frontend is running on `localhost:3000` and backend CORS config includes this URL.

## Next Steps (Sprint 2)
- [ ] Authentication & JWT implementation
- [ ] Route protection and authorization
- [ ] Export functionality (PDF/CSV reports)
- [ ] Email notifications
- [ ] Unit & integration tests

## Resources
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Firebase Admin SDK](https://firebase.google.com/docs/database/admin/start)
- [REST API Best Practices](https://restfulapi.net/)

---
**Last Updated**: March 25, 2026
