# Use the official Node.js image as the base image
FROM node:20

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Copy the rest of the application code
COPY . .

# Install dependencies
RUN npm install

ENV PORT=3030
ENV NODE_ENV=production
ENV WEBHOOK_URL=${WEBHOOK_URL}
ENV ENABLE_WEBHOOK=true
ENV ENABLE_WEBSOCKET=true
ENV BOT_NAME=Replyly
ENV DATABASE_URL=${DATABASE_URL}
ENV LOG_LEVEL=debug
ENV RECONNECT_INTERVAL=5000
ENV MAX_RECONNECT_RETRIES=${MAX_RECONNECT_RETRIES}
ENV SSE_MAX_QR_GENERATION=${SSE_MAX_QR_GENERATION}
ENV QR_TIMEOUT=${QR_TIMEOUT}
ENV CONNECT_TIMEOUT=${CONNECT_TIMEOUT}
ENV SESSION_CONFIG_ID=session-config
ENV PULL_CHAT_HISTORY=false
ENV API_KEY=${API_KEY}
ENV WEBHOOK_API_KEY=${WEBHOOK_API_KEY}

# Build the project
RUN npm run build

# Expose the port the app runs on
EXPOSE 3030

# Define the command to run the app
CMD ["npm", "start"]
