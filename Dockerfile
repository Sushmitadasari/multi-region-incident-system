FROM node:18

WORKDIR /app
COPY . .

RUN npm install

CMD ["node", "region-service/server.js"]