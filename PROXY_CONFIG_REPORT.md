# 端口配置修改报告

> **当前状态（2026-12-30）**：本文为历史快照，记录的是曾将端口改为 8081 的一次变更。当前仓库已回到 8080：`src/main/resources/application.yml` 为 `server.port=8080`、`management.server.port=-1`，`petshop-vue/vite.config.ts` 代理目标为 `http://localhost:8080`，`petshop-vue/nginx.conf` 转发到 `http://backend:8080`。实际端口与代理请以这些配置文件为准。

## 报告概述

本报告记录了将后端服务端口从8080修改为8081的完整配置变更过程，以及相应的前端代理配置更新。

---

## 一、修改内容

### 1.1 后端配置修改

**文件**: `src/main/resources/application.yml`

| 配置项 | 修改前 | 修改后 |
|-------|-------|-------|
| server.port | 8080 | 8081 |
| management.server.port | 8080 | 8081 |

### 1.2 前端Vite代理配置修改

**文件**: `petshop-vue/vite.config.ts`

| 配置项 | 修改前 | 修改后 |
|-------|-------|-------|
| proxy.target | http://localhost:8080 | http://localhost:8081 |

**新增配置**:
- `secure: false` - 允许非HTTPS连接
- `ws: true` - 支持WebSocket代理

### 1.3 前端环境变量修改

**文件**: `petshop-vue/.env.development`

| 环境变量 | 修改前 | 修改后 |
|---------|-------|-------|
| VITE_API_BASE_URL | http://localhost:8080 | http://localhost:8081 |

### 1.4 CORS配置确认

**文件**: `src/main/resources/application.yml`

当前CORS配置已支持前端开发端口：
```yaml
cors:
  allowed-origins: http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS,PATCH
  allowed-headers: Authorization,Content-Type,X-Requested-With,Accept,Origin
  allow-credentials: true
  max-age: 3600
```

**确认结果**: ✅ CORS配置正确，无需修改

---

## 二、配置修改验证步骤

### 2.1 后端服务启动验证

```powershell
# 进入项目目录
cd e:\g\petshop

# 编译项目
.\mvnw clean compile -DskipTests

# 启动后端服务
.\mvnw spring-boot:run
```

**验证要点**:
- 查看启动日志，确认服务在8081端口启动
- 日志应包含: `Tomcat started on port(s): 8081 (http)`

### 2.2 前端开发服务器启动验证

```powershell
# 进入前端目录
cd e:\g\petshop\petshop-vue

# 安装依赖（首次启动或依赖变更时）
npm install

# 启动前端开发服务器
npm run dev
```

**验证要点**:
- 前端开发服务器应在 http://localhost:5173 启动
- 检查控制台输出，确认Vite代理配置已加载

### 2.3 API调用测试

**测试方法1: 使用curl**
```powershell
# 测试后端服务是否正常
curl http://localhost:8081/api/public/health

# 测试前端代理是否正常
curl http://localhost:5173/api/public/health
```

**测试方法2: 使用浏览器**
1. 打开浏览器访问 http://localhost:5173
2. 打开开发者工具（F12）
3. 查看Network面板，确认API请求被转发到8081端口
4. 检查请求状态码应为200

---

## 三、预期结果

### 3.1 后端服务启动
- ✅ 服务成功启动在8081端口
- ✅ 日志显示: `Server initialized with port: 8081`

### 3.2 前端开发服务器启动
- ✅ 服务成功启动在5173端口
- ✅ 控制台显示代理配置信息

### 3.3 API调用测试
- ✅ 直接访问后端8081端口返回正常响应
- ✅ 通过前端5173端口代理访问返回正常响应
- ✅ 跨域请求返回正确的CORS响应头

---

## 四、配置文件清单

| 文件路径 | 修改类型 | 修改内容 |
|---------|---------|---------|
| `src/main/resources/application.yml` | 修改 | server.port: 8081 |
| `petshop-vue/vite.config.ts` | 修改 | proxy.target: http://localhost:8081 |
| `petshop-vue/.env.development` | 修改 | VITE_API_BASE_URL: http://localhost:8081 |

---

## 五、注意事项

1. **端口占用检查**: 确保8081端口未被其他服务占用
2. **配置生效**: 修改后需重启相应服务使配置生效
3. **生产环境**: 生产环境部署时需同步更新相关配置
4. **测试环境**: 测试环境配置文件（application-test.yml）如需同步修改，请手动调整

---

**报告生成时间**: 2026-05-04  
**修改版本**: v1.0  
**报告状态**: 已完成
# 历史快照：代理配置调整记录

> 状态：历史报告，不代表当前代理配置。实际代理目标以 `vite.config.ts`、`docker-compose*.yml` 和环境变量为准。