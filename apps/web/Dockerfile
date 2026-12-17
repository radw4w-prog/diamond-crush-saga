FROM node:20-alpine AS build
WORKDIR /app
COPY . .
RUN npm install && npm run build -w @diamond/web
FROM nginx:alpine
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
