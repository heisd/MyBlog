FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package-lock.json ./frontend/
COPY scripts/ensure-frontend-build.js ./scripts/ensure-frontend-build.js
# --include=dev so Vite is installed even when NODE_ENV=production.
# The postinstall build skips here because vite.config.js is not copied yet.
RUN npm install --omit=dev && npm install --prefix frontend --include=dev

COPY . .
RUN node scripts/ensure-frontend-build.js --force && rm -rf frontend/node_modules

EXPOSE 3000
CMD ["node", "server.js"]
