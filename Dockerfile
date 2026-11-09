FROM node:26.13.0-bookworm-slim

ENV ASTRO_TELEMETRY_DISABLED=1 \
    PUBLIC_SITE_ENV=local

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci

COPY --chown=node:node astro.config.mjs tsconfig.json ./
COPY --chown=node:node scripts/run-pagefind.mjs ./scripts/
COPY --chown=node:node src/ ./src/
COPY --chown=node:node public/ ./public/

# Generate the public Pagefind index used by the local review server.
RUN npm run build

EXPOSE 4321
CMD ["./node_modules/.bin/astro", "dev", "--host", "0.0.0.0", "--port", "4321", "--ignore-lock"]
