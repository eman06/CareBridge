#!/bin/bash

# CareBridge Setup Script - Local Development
# This script sets up the entire CareBridge development environment
# Tested on: macOS, Linux
# For Windows, use PowerShell script: setup.ps1

set -e

echo "🤝 CareBridge Setup Script"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}Checking prerequisites...${NC}"

# Check Java
if ! command -v java &> /dev/null; then
    echo -e "${RED}✗ Java is not installed. Please install Java 17 or higher.${NC}"
    exit 1
fi
JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d. -f1)
if [ "$JAVA_VERSION" -lt 17 ]; then
    echo -e "${RED}✗ Java 17 or higher required. Found Java $JAVA_VERSION${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Java $JAVA_VERSION found${NC}"

# Check Maven
if ! command -v mvn &> /dev/null; then
    echo -e "${RED}✗ Maven is not installed. Please install Maven 3.8+${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Maven found${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed. Please install Node.js 18+${NC}"
    exit 1
fi
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}✗ Node.js 18 or higher required${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v) found${NC}"

echo ""
echo -e "${BLUE}Setting up CareBridge...${NC}"
echo ""

# Setup Backend
echo -e "${YELLOW}1. Setting up Backend (Java Spring Boot)${NC}"
cd backend

# Download Maven dependencies
echo "   - Installing Maven dependencies..."
mvn clean install -DskipTests -q

echo -e "${GREEN}   ✓ Backend setup complete${NC}"
cd ..

echo ""

# Setup Frontend
echo -e "${YELLOW}2. Setting up Frontend (Next.js)${NC}"
cd frontend

# Install npm dependencies
echo "   - Installing npm packages..."
npm install --legacy-peer-deps --silent

echo -e "${GREEN}   ✓ Frontend setup complete${NC}"
cd ..

echo ""
echo -e "${GREEN}=========================================="
echo "✓ Setup Complete!"
echo "===========================================${NC}"
echo ""
echo "📝 Next Steps:"
echo ""
echo "1. Configure Firebase:"
echo "   - Download serviceAccountKey.json from Firebase Console"
echo "   - Place it at: backend/src/main/resources/serviceAccountKey.json"
echo ""
echo "2. Start the Backend:"
echo "   cd backend"
echo "   mvn spring-boot:run"
echo "   Backend will run on: http://localhost:8080"
echo ""
echo "3. In another terminal, start the Frontend:"
echo "   cd frontend"
echo "   npm run dev"
echo "   Frontend will run on: http://localhost:3000"
echo ""
echo "4. Open your browser to: http://localhost:3000"
echo ""
echo "📚 Documentation:"
echo "   Backend:  backend/README.md"
echo "   Frontend: frontend/README.md"
echo ""
echo -e "${BLUE}Happy Coding! 🚀${NC}"
