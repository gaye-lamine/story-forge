# --- Phase 1: Preparation ---
FROM node:20-slim AS base

# Install system dependencies for Godot 4 Headless (Linux)
RUN apt-get update && apt-get install -y \
    wget \
    unzip \
    ca-certificates \
    libfontconfig1 \
    libgl1 \
    libxcursor1 \
    libxinerama1 \
    libxi6 \
    libxrandr2 \
    && rm -rf /var/lib/apt/lists/*

# --- Phase 2: Godot & Templates Installation ---
WORKDIR /opt/godot

# 1. Download Godot 4.2.1-stable Linux Headless
RUN wget https://github.com/godotengine/godot/releases/download/4.2.1-stable/Godot_v4.2.1-stable_linux.x86_64.zip \
    && unzip Godot_v4.2.1-stable_linux.x86_64.zip \
    && mv Godot_v4.2.1-stable_linux.x86_64 /usr/local/bin/godot \
    && chmod +x /usr/local/bin/godot \
    && rm Godot_v4.2.1-stable_linux.x86_64.zip

# 2. Download and install Export Templates
RUN mkdir -p /root/.local/share/godot/export_templates/4.2.1.stable \
    && wget https://github.com/godotengine/godot/releases/download/4.2.1-stable/Godot_v4.2.1-stable_export_templates.tpz \
    && unzip Godot_v4.2.1-stable_export_templates.tpz -d /tmp/templates \
    && mv /tmp/templates/templates/* /root/.local/share/godot/export_templates/4.2.1.stable/ \
    && rm -rf Godot_v4.2.1-stable_export_templates.tpz /tmp/templates

# --- Phase 3: Application Setup ---
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY . .

# Environment variables
ENV PORT=3001
ENV GODOT_BIN=/usr/local/bin/godot
ENV NODE_ENV=production

# Final cleanup and directories for automation
RUN mkdir -p temp_projects build

EXPOSE 3001

CMD ["node", "index.js"]
