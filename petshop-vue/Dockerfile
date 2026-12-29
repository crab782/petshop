# syntax=docker/dockerfile:1

# ---------- 基础阶段：安装依赖 ----------
FROM node:22-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# ---------- 开发阶段：Vite 开发服务器（源码挂载，支持热更新） ----------
FROM base AS dev
ENV HOST=0.0.0.0
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]

# ---------- 打包阶段：构建静态文件 ----------
FROM base AS build
# 留空表示前端使用相对路径 /api，由 Nginx 转发到后端
ARG VITE_API_BASE_URL=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

# ---------- 生产运行阶段：Nginx 托管静态文件并反向代理 /api ----------
FROM nginx:1.27-alpine AS prod
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
