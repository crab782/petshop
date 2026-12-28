# 宠物服务平台

## Linux 运行说明

### 环境要求

- JDK 17
- Node.js 20.19+ 或 22.12+
- Docker 与 Docker Compose

### 1. 启动 MySQL 和 Redis

```bash
docker compose up -d mysql redis
```

首次启动时 MySQL 会自动导入 `petshop_423.sql`，数据库名为 `cg`，端口为 `3307`。Redis 端口为 `6380`。

### 2. 启动后端

```bash
./mvnw spring-boot:run
```

后端地址：`http://localhost:8080`

### 3. 启动前端

```bash
cd petshop-vue
npm install
npm run dev
```

前端地址：`http://localhost:5173`

### 4. 运行前端 E2E 测试（可选）

需要先启动后端，并确保前端开发服务可用。

```bash
cd petshop-vue
npx playwright install chromium chromium-headless-shell
npx playwright test
```
