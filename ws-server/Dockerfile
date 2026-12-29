ARG WS_NODE_REGISTRY=public.ecr.aws/docker
FROM ${WS_NODE_REGISTRY}/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293

WORKDIR /app/ws-server

COPY ws-server/package.json ws-server/package-lock.json ./
RUN npm ci --omit=dev

COPY ws-server ./

WORKDIR /app
RUN ln -s /app/ws-server/node_modules /app/node_modules

COPY shared/poker-domain ./shared/poker-domain
COPY shared/netlify-stage-context.cjs ./shared/
COPY shared/profile-avatar-projection.mjs shared/profile-terms.mjs shared/account-deletion.mjs shared/account-deletion-storage.mjs ./shared/
COPY netlify/functions/_shared/chips-ledger.mjs ./netlify/functions/_shared/
COPY netlify/functions/_shared/poker-*.mjs ./netlify/functions/_shared/
COPY netlify/functions/_shared/supabase-admin.mjs ./netlify/functions/_shared/
COPY netlify/functions/_shared/api-cors.mjs netlify/functions/_shared/store-upstash.mjs netlify/functions/_shared/xp-ledger.mjs ./netlify/functions/_shared/
COPY netlify/functions/_generated/deploy-context.mjs ./netlify/functions/_generated/


EXPOSE 3000

CMD ["node", "ws-server/server.mjs"]
