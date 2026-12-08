FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY arena ./arena
COPY components ./components
COPY assets/theme.js assets/study-plan.js assets/practice-state.js assets/glass-navigation.js assets/glass-home.js assets/profile-menu.js assets/profile-settings.js ./assets/
COPY scripts/build-ui.mjs scripts/build-browser-clang.mjs ./scripts/
COPY scripts/browser-clang-notices ./scripts/browser-clang-notices
RUN npm run build:arena && npm prune --omit=dev

FROM node:24-bookworm-slim AS homepage
WORKDIR /homepage
COPY homepage-template/package.json homepage-template/package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY homepage-template/ ./
COPY assets/glass-navigation.js assets/glass-navigation.css assets/theme.js assets/sky-toggle.css assets/profile-menu.css assets/binary-round.js /assets/
COPY components/ui/sky-toggle.tsx /components/ui/
RUN npm run build -- --base=/home/

FROM node:24-bookworm-slim AS app
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/generated ./generated
COPY . .
COPY --from=homepage /homepage/dist ./homepage-template/dist
ENV NODE_ENV=production
USER node
EXPOSE 4173
CMD ["node","server.mjs"]

FROM docker:29-cli AS cli
FROM app AS worker
USER root
COPY --from=cli /usr/local/bin/docker /usr/local/bin/docker
CMD ["node","judge/worker.mjs"]
