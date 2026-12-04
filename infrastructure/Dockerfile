# Multi-stage production build for PROJECT: STEEL EXPERIENCE (Angular 21 + Three.js)
FROM node:24-alpine AS builder

WORKDIR /app

# Copy workspace manifests first for layer caching
COPY package.json tsconfig.base.json ./
COPY packages/motion-engine/package.json ./packages/motion-engine/
COPY packages/scene-engine/package.json ./packages/scene-engine/
COPY apps/web/package.json ./apps/web/
COPY tests/package.json ./tests/

RUN npm install --ignore-scripts

# Copy source workspaces
COPY packages/motion-engine ./packages/motion-engine
COPY packages/scene-engine ./packages/scene-engine
COPY apps/web ./apps/web

# Build shared packages and Angular 21 production bundle
RUN npm run build

# --- Runtime Stage ---
FROM nginx:1.27-alpine AS runtime

# Remove default site config and install production SPA config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY infrastructure/nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled Angular static output
COPY --from=builder /app/apps/web/dist/web/browser /usr/share/nginx/html

# Prepare non-root permissions for port 8080
RUN chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
    && touch /var/run/nginx.pid \
    && chown -R nginx:nginx /var/run/nginx.pid

USER nginx

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
