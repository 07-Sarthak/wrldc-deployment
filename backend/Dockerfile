# Use Node.js 18 alpine as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy prisma directory
COPY prisma ./prisma

# Generate Prisma client
RUN npx prisma generate

# Copy the rest of the application code
COPY . .

# Expose the API port
EXPOSE 5000

# Set environment to production by default
ENV NODE_ENV=production

# Start the application
# We use a shell script to run migrations before starting the server
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
