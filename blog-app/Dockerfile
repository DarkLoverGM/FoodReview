FROM node:24.21.0-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
EXPOSE 3000
# Pages are prerendered from the API, so the production build runs when the container starts
# (after the api service is healthy), not during `docker build`.
CMD ["sh", "-c", "npm run build && npm run start"]
