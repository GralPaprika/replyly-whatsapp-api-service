# Use the official Node.js image as the base image
FROM node:18

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

ENV PORT="3030"
ENV NODE_ENV="development"
ENV URL_WEBHOOK="http://localhost:3000/api/whatsapp"
ENV ENABLE_WEBHOOK="true"
ENV ENABLE_WEBSOCKET="true"
ENV BOT_NAME="Replyly"
ENV DATABASE_URL="postgresql://postgres:RmrZbMZltxlp3t661H0HOtHzp1RC5M1F@supabasekong-e04cg4c0scgoo4s84o00gs8c.34.2.6.10.sslip.io:5432/postgres"
ENV LOG_LEVEL="debug"
ENV RECONNECT_INTERVAL="5000"
ENV MAX_RECONNECT_RETRIES="5"
ENV SSE_MAX_QR_GENERATION="10"
ENV SESSION_CONFIG_ID="session-config"
ENV PULL_CHAT_HISTORY="false"
ENV API_KEY="d4f7e8b9c2a1d3e4f5g6h7"

# Build the project
RUN npm run build


# Expose the port the app runs on
EXPOSE 3030

CMD ["npx", "prisma", "migrate", "deploy"]

# Define the command to run the app
CMD ["npm", "start"]
