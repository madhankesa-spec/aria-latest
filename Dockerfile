# ==========================================
# Stage 1: Build Frontend (Vite/React)
# ==========================================
FROM node:20-alpine AS frontend_build

WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# ==========================================
# Stage 2: Backend & Runtime (Ubuntu Based)
# ==========================================
FROM ubuntu:22.04 AS runtime

# Avoid prompts during package installation
ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=10000 \
    PRISMA_CLI_BINARY_TARGETS="debian-openssl-3.0.x,native"

WORKDIR /app

# Install System Components
# - python3, python3-pip, python3-venv: Python runtime
# - nginx: Reverse proxy
# - supervisor: Process manager
# - build-essential, libssl-dev: For compiling dependencies
# - curl: Utilities
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    nginx \
    supervisor \
    build-essential \
    libssl-dev \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Create and Activate Virtual Environment
# This ensures we don't conflict with system python packages
ENV VIRTUAL_ENV=/app/venv
RUN python3 -m venv $VIRTUAL_ENV
ENV PATH="$VIRTUAL_ENV/bin:$PATH"

WORKDIR /app/backend

# Install Python Requirements
COPY backend/requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy Backend Code
COPY backend/ .

# Generate Prisma Client
RUN prisma generate

# ==========================================
# Configuration & Setup
# ==========================================
WORKDIR /app

# Copy Frontend Build
COPY --from=frontend_build /app/frontend/dist /usr/share/nginx/html

# Clean default Nginx config
RUN rm -f /etc/nginx/sites-enabled/default

# Copy Configuration Files
COPY nginx.conf /etc/nginx/nginx.conf
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Expose Port
EXPOSE 10000

# Start Supervisor
# We use sed to substitute $PORT in nginx.conf before starting
CMD ["/bin/sh", "-c", "sed -i \"s/\\${PORT}/${PORT}/g\" /etc/nginx/nginx.conf && /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf"]
