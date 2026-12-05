FROM node:24-alpine
WORKDIR /app
COPY package.json server.js ./
ARG COMMIT
ENV APP_COMMIT=$COMMIT
ENV PORT=10000
EXPOSE 10000
USER node
CMD ["node", "server.js"]
