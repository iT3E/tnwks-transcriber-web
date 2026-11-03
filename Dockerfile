# syntax=docker/dockerfile:1

# Base images pinned by tag and digest; Renovate keeps both current (the node
# image moves with .nvmrc as one "Node runtime" group).
ARG NODE_IMAGE=node:24.22.2-alpine@sha256:8a32c8cf649a49915a66e81e7a609223c708d0adabf288ee3f4077d765542f85
ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:1.31.7-alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e

# ---- build ----
FROM ${NODE_IMAGE} AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY angular.json tsconfig.json tsconfig.app.json ./
COPY public ./public
COPY src ./src
RUN npx ng build --configuration production

# ---- runtime: static files only; /api is routed to the transcriber by the ingress ----
FROM ${NGINX_IMAGE}

ARG VERSION=dev
ARG REVISION=unknown
LABEL org.opencontainers.image.title="tnwks-transcriber-web" \
      org.opencontainers.image.description="Frontend for tnwks-transcriber: transcripts, audio, speaker labeling and summaries" \
      org.opencontainers.image.source="https://github.com/iT3E/tnwks-transcriber-web" \
      org.opencontainers.image.url="https://github.com/iT3E/tnwks-transcriber-web" \
      org.opencontainers.image.vendor="tnwks" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${REVISION}"

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist/tnwks-transcriber-web/browser /usr/share/nginx/html

# nginx-unprivileged: uid 101, port 8080.
EXPOSE 8080
