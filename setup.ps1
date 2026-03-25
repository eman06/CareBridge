# CareBridge Setup Script - Local Development
# Windows PowerShell Version
# Usage: .\setup.ps1

Write-Host "🤝 CareBridge Setup Script" -ForegroundColor Cyan
Write-Host "==========================================`n" -ForegroundColor Cyan

# Check Java installation
Write-Host "Checking prerequisites..." -ForegroundColor Blue

try {
    $javaVersion = java -version 2>&1 | Where-Object { $_ -match "version" } | Select-Object -First 1
    if ($javaVersion) {
        Write-Host "✓ Java found: $javaVersion" -ForegroundColor Green
    } else {
        Write-Host "✗ Java is not installed. Please install Java 17 or higher." -ForegroundColor Red
        exit 1
    }
}
catch {
    Write-Host "✗ Java is not installed. Please install Java 17 or higher." -ForegroundColor Red
    exit 1
}

# Check Maven
try {
    $mvnVersion = mvn -version 2>&1 | Select-Object -First 1
    if ($mvnVersion) {
        Write-Host "✓ Maven found" -ForegroundColor Green
    }
}
catch {
    Write-Host "✗ Maven is not installed. Please install Maven 3.8+" -ForegroundColor Red
    exit 1
}

# Check Node.js
try {
    $nodeVersion = node -v
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
}
catch {
    Write-Host "✗ Node.js is not installed. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

Write-Host "`nSetting up CareBridge...`n" -ForegroundColor Blue

# Setup Backend
Write-Host "1. Setting up Backend (Java Spring Boot)" -ForegroundColor Yellow
Push-Location backend
Write-Host "   - Installing Maven dependencies..." -ForegroundColor Gray
mvn clean install -DskipTests -q
Write-Host "   ✓ Backend setup complete" -ForegroundColor Green
Pop-Location

Write-Host ""

# Setup Frontend
Write-Host "2. Setting up Frontend (Next.js)" -ForegroundColor Yellow
Push-Location frontend
Write-Host "   - Installing npm packages..." -ForegroundColor Gray
npm install --legacy-peer-deps --silent
Write-Host "   ✓ Frontend setup complete" -ForegroundColor Green
Pop-Location

Write-Host "`n==========================================`n" -ForegroundColor Green
Write-Host "✓ Setup Complete!" -ForegroundColor Green
Write-Host "`n==========================================`n" -ForegroundColor Green

Write-Host "📝 Next Steps:`n"
Write-Host "1. Configure Firebase:"
Write-Host "   - Download serviceAccountKey.json from Firebase Console"
Write-Host "   - Place it at: backend\src\main\resources\serviceAccountKey.json"
Write-Host ""
Write-Host "2. Start the Backend:"
Write-Host "   cd backend"
Write-Host "   mvn spring-boot:run"
Write-Host "   Backend will run on: http://localhost:8080"
Write-Host ""
Write-Host "3. In another terminal, start the Frontend:"
Write-Host "   cd frontend"
Write-Host "   npm run dev"
Write-Host "   Frontend will run on: http://localhost:3000"
Write-Host ""
Write-Host "4. Open your browser to: http://localhost:3000"
Write-Host ""
Write-Host "📚 Documentation:"
Write-Host "   Backend:  backend\README.md"
Write-Host "   Frontend: frontend\README.md"
Write-Host ""
Write-Host "Happy Coding! 🚀" -ForegroundColor Cyan
