# Stage 1: Build
FROM node:22-alpine 
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 3002


# # Stage 2: Production
# FROM node:20-alpine
# WORKDIR /app
# COPY package*.json ./
# RUN npm install --omit=dev
# COPY --from=builder /app/dist ./dist
# # If you have an .env file loaded directly by your app, you can copy it (or rely on docker-compose envs)
# # COPY .env .env 

CMD ["npm", "run", "dev"]