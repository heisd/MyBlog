FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN npm install --omit=dev && npm install --prefix frontend

COPY . .
RUN npm run build --prefix frontend && rm -rf frontend/node_modules

EXPOSE 3000
CMD ["node", "server.js"]
