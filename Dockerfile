FROM oven/bun:1.4.2-alpine
WORKDIR /app
COPY package.json bun.lock .npmrc ./
RUN bun install --production --frozen-lockfile
COPY assets assets
COPY src src
USER bun
ENV PORT=3000
EXPOSE 3000
CMD ["bun", "src/index.ts"]
