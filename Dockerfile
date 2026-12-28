# Built in GitHub Actions, never on the server. The image is public and holds no secrets.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000

# The server's compose file sets no user and gives /run/secrets to UID 1001.
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 --ingroup nodejs babad

COPY server.js relay.js ./
COPY public/ ./public/

USER babad
EXPOSE 3000
HEALTHCHECK CMD wget -qO /dev/null http://127.0.0.1:3000/api/health || exit 1
# On the server the command is: node --env-file=/run/secrets/app.env server.js
CMD ["node", "server.js"]
