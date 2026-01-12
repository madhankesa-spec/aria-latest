# ==========================================
# Stage 1: Build Frontend (Vite/React)
# ==========================================
FROM node:20-alpine AS frontend_build

WORKDIR /app/frontend

# Install dependencies needed for build
COPY frontend/package*.json ./
RUN npm ci

# Copy source and build
COPY frontend/ ./
RUN npm run build

# ==========================================
# Stage 2: Backend & Runtime
# ==========================================
FROM python:3.11-slim AS runtime

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    # Prisma C++ binary targets
    PRISMA_CLI_BINARY_TARGETS="debian-openssl-3.0.x,native" \
    PORT=10000

WORKDIR /app/backend

# Install System Dependencies
# - nginx: Reverse proxy
# - supervisor: Process manager
# - build-essential, libssl-dev: C++ compilation tools for Prisma
# - curl: Healthchecks/Utilities
RUN apt-get update && apt-get install -y --no-install-recommends \
    nginx \
    supervisor \
    build-essential \
    libssl-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python Dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy Backend Code
COPY backend/ .

# Generate Prisma Client
# This requires schema.prisma to be present in /app/backend/prisma/
RUN prisma generate

# ==========================================
# Configuration & Final Setup
# ==========================================
WORKDIR /app

# Copy Frontend Build from Stage 1 -> Nginx Web Root
COPY --from=frontend_build /app/frontend/dist /usr/share/nginx/html

# Copy Nginx Configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy Supervisor Configuration
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Expose the port (Render uses $PORT, we default to 10000)
EXPOSE 10000

# Start Supervisor
# We use sed to replace ${PORT} in nginx.conf at runtime with the actual environment variable
CMD ["/bin/sh", "-c", "sed -i \"s/\\${PORT}/${PORT}/g\" /etc/nginx/nginx.conf && /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf"]
