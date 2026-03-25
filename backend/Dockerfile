# Build Dockerfile for Java Spring Boot Backend

FROM maven:3.9-eclipse-temurin-17 as builder

WORKDIR /build

# Copy pom.xml and download dependencies
COPY backend/pom.xml .
RUN mvn dependency:go-offline

# Copy source code
COPY backend/src ./src

# Build application
RUN mvn clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copy JAR from builder
COPY --from=builder /build/target/carebridge-backend-1.0.0.jar app.jar

# Copy service account key
COPY backend/src/main/resources/serviceAccountKey.json .

# Expose port
EXPOSE 8080

# Run application
ENTRYPOINT ["java", "-jar", "app.jar"]
