FROM node:18-bullseye

WORKDIR /usr/src/app

# install ffmpeg for audio processing
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 3000

ENV NODE_ENV=production

CMD ["npm", "run", "start"]
FROM node:18-bullseye

# Install ffmpeg and other system deps
RUN apt-get update && apt-get install -y ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files first to leverage caching
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci --production=false

# Copy app source
COPY . .

# Build Next.js
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "run", "start"]
