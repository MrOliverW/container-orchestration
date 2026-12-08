# Stage 1: Dependency Builder
FROM node:22.15-alpine3.21 AS builder

WORKDIR /app

# Copy manifest files first to maximize Docker layer caching
COPY package*.json ./

# Install production dependencies only and clean npm cache
RUN npm install --omit=dev && npm cache clean --force

# Stage 2: Minimal Production Runtime
FROM node:22.15-alpine3.21 AS runtime

# Set production environment
ENV NODE_ENV=production

WORKDIR /app

# Copy only production node_modules from builder stage
COPY --from=builder --chown=node:node /app/node_modules ./node_modules

# Copy application source with non-root ownership
COPY --chown=node:node package.json server.js ./

# Drop root privileges (built-in non-root UID 1000 user in node-alpine)
USER node

EXPOSE 3000

# Container-level health probe using Node's built-in fetch (no curl needed)
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]