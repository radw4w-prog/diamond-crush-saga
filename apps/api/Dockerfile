FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install && npx prisma generate --schema=apps/api/prisma/schema.prisma
WORKDIR /app/apps/api
ENV DATABASE_URL=file:/data/diamond.db PORT=3001 NODE_ENV=production
EXPOSE 3001
CMD ["sh", "-c", "npx prisma migrate deploy && npm run seed && npm run start"]
