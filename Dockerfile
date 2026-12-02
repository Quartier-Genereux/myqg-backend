FROM node:22-bookworm-slim

ENV NODE_ENV=production

WORKDIR /app

# Enable pnpm through Corepack
RUN corepack enable
RUN pnpm --version

# Copy dependency manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy application source
COPY . .

# Build Strapi admin and application
RUN pnpm build 

# Create upload directory
RUN mkdir -p public/uploads

EXPOSE 1337

CMD ["pnpm", "start"]