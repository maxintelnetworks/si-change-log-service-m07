FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies (npm install — no lockfile required)
RUN npm install

# Copy source and migrations
COPY src ./src
COPY migrations ./migrations

# Build
RUN npm run build

# Expose port
EXPOSE 3007

# Start
CMD ["npm", "start"]
