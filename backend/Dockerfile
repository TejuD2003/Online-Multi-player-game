# Use Node.js 18 as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --production

# Copy the rest of the application code
COPY . .

# Expose the port the app runs on
EXPOSE 5000

# Set environment variables (should be overridden in AWS)
ENV PORT=5000
ENV NODE_ENV=production

# Start the application
CMD ["node", "server.js"]
