# syntax=docker/dockerfile:1
# Multi-stage: Next.js standalone (см. https://nextjs.org/docs/app/building-your-application/deploying#docker-image)
# Приватные @theborusik/*: токен не в образе — только через build secret (см. build-and-push.ps1).
FROM node:20-alpine AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_BASE_PATH=/app
ENV NEXT_BASE_PATH=$NEXT_BASE_PATH
ENV NEXT_PUBLIC_BASE_PATH=$NEXT_BASE_PATH
# Включается из build-and-push.ps1 -Dev (1) или явным build-arg; иначе 0.
ARG NEXT_PUBLIC_WS_CONSOLE_DEBUG=0
ENV NEXT_PUBLIC_WS_CONSOLE_DEBUG=$NEXT_PUBLIC_WS_CONSOLE_DEBUG
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_BASE_PATH=/app
ENV NEXT_BASE_PATH=$NEXT_BASE_PATH
ENV NEXT_PUBLIC_BASE_PATH=$NEXT_BASE_PATH

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
