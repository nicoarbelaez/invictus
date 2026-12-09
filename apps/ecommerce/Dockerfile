# Static Astro storefront. Build context: repository root.
FROM node:24-alpine AS build
WORKDIR /repo
RUN corepack enable

# Manifests first so the install layer is cached until dependencies change.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/ecommerce/package.json apps/ecommerce/
COPY apps/cms/package.json apps/cms/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile --filter ecommerce --store-dir /pnpm/store

COPY apps/ecommerce apps/ecommerce

# Real values are required: the build reads the CMS and bakes SITE_URL (this environment's domain)
# into canonical URLs, the sitemap and structured data. Pass all three as build args.
ARG CMS_URL
ARG CMS_TOKEN
ARG SITE_URL
RUN CMS_URL="$CMS_URL" CMS_TOKEN="$CMS_TOKEN" SITE_URL="$SITE_URL" pnpm --filter ecommerce build

# Only the static output reaches the runtime image: no Node, no secrets.
FROM nginxinc/nginx-unprivileged:1-alpine AS runner
COPY apps/ecommerce/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/ecommerce/dist /usr/share/nginx/html
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1
