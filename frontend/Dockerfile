# Build Dockerfile for Next.js Frontend

FROM node:20-alpine as builder

WORKDIR /build

# Copy package files
COPY frontend/package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY frontend .

# Build Next.js application
RUN npm run build

# Runtime stage
FROM node:20-alpine

WORKDIR /app

# Copy built application from builder
COPY --from=builder /build/.next .next
COPY --from=builder /build/node_modules node_modules
COPY --from=builder /build/package*.json ./
COPY --from=builder /build/public ./public

# Expose port
EXPOSE 3000

# Run Next.js application
CMD ["npm", "start"]
