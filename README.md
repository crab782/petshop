# 宠物服务平台

## 后端说明

- 根目录的 Java（Spring Boot）项目是遗留后端，当前仍保留在仓库中。
- `petshop-go/` 是 Go 后端，为当前活跃迁移主线，目标是逐步取代 Java 后端；大量模块仍为路由骨架或占位实现，验收状态见 `petshop-go/audit/`。
- `petshop-vue/` 是迁移期间保留的主前端；`petshop-react/` 为 React 替代工程（迁移主体已完成，尚未切换生产入口，见 `petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md`）。
- **移动端主攻 `petshop-uniapp/`（uni-app），当前开发方向为微信小程序端**；`petshop-android/`、`petshop-mobile/` 为保留的遗留工程，不投入开发。分工与选型结论见 [docs/FRONTEND_GUIDE.md](./docs/FRONTEND_GUIDE.md)。

## 文档导航

- Monorepo 项目地图：[docs/PROJECT_MAP.md](./docs/PROJECT_MAP.md)
- 项目结构、文档位置与文档状态：[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)
- 完整迁移文档：[docs/README.md](./docs/README.md)
- Go 后端迁移入口：[petshop-go/docs/README.md](./petshop-go/docs/README.md)

## Docker 容器化运行

项目提供两套独立的容器环境，都由 MySQL、Redis、后端、前端四个容器组成。

| 模式 | 配置文件 | 项目名 | 用途 |
|---|---|---|---|
| 开发模式 | `docker-compose.yml` | `petshop-dev` | 源码挂载、热更新、远程调试，宿主机可访问 MySQL/Redis |
| 部署模式 | `docker-compose.prod.yml` | `petshop-prod` | 后端运行 jar、前端由 Nginx 托管，数据库只在内网 |

两套环境使用独立的项目名、容器名、网络和数据卷，互不影响，但部署模式的前端默认占用 80 端口，和开发模式的后端 8080 端口不冲突。

### 环境要求

- JDK 17
- Node.js 22.12+（与前端 Vite/Vue 工具链要求一致）
- Docker 与 Docker Compose
- Python 3.11+（运行接口测试时需要）

Python 3.11+ 仅运行 `tests-api/` 接口测试时需要。

### 环境变量

```bash
cp .env.example .env    # 可选，按需修改端口、数据库密码、JWT 密钥
```

不创建 `.env` 时，Compose 文件中的默认值也能启动。默认密码只用于本地开发。

### 1. 开发模式

```bash
docker compose up -d --build
```

首次构建会下载 Maven 和 npm 依赖，耗时较长。启动后：

| 服务 | 地址 |
|---|---|
| 前端（Vite，热更新） | http://localhost:5173 |
| 后端（Spring Boot） | http://localhost:8080 |
| 后端远程调试（JDWP） | localhost:5005 |
| MySQL | localhost:3307（库名 `cg`，账号见 `.env` 或 Compose 默认值） |
| Redis | localhost:6380（密码见 `.env` 或 Compose 默认值） |

- 前端：`petshop-vue/src` 已挂载到容器，改代码后 Vite 自动热更新。
- 后端：`src` 已挂载到容器，并启用 `spring-boot-devtools`。改 Java 代码后执行下面命令，devtools 会自动重启应用：

```bash
docker compose exec backend mvn -q compile
```

- 容器内通信使用服务名：后端连 `mysql:3306`、`redis:6379`，前端代理到 `http://backend:8080`。
- 后端 IDEA 远程调试：连接 `localhost:5005`，无需额外参数。

查看日志和停止：

```bash
docker compose logs -f backend frontend
docker compose down            # 停止并删除容器，保留数据卷
docker compose down -v         # 停止并删除数据卷（会清空开发库数据）
```

### 2. 部署模式

```bash
cp .env.example .env            # 修改数据库密码、JWT_SECRET 等，不要提交 .env
docker compose -f docker-compose.prod.yml up -d --build
```

启动后访问 http://localhost （端口可通过 `WEB_PORT` 修改）。前端由 Nginx 托管，并把 `/api` 转发到后端容器 `backend:8080`。MySQL 和 Redis 不对宿主机暴露端口。

停止：

```bash
docker compose -f docker-compose.prod.yml down
```

注意：两套 Compose 的 MySQL 首次初始化都会导入 `docker/mysql/init/petshop-dev-dump.sql` 作为开发基础数据（仅在数据卷为空时执行）。正式上线前请替换该初始化脚本或清空开发数据。

### Docker 文件说明

| 文件 | 说明 |
|---|---|
| `Dockerfile` | 后端多阶段构建：`dev` 阶段运行 Maven（热重启 + 调试），`prod` 阶段运行 JRE 17 |
| `petshop-vue/Dockerfile` | 前端多阶段构建：`dev` 阶段运行 Vite，`prod` 阶段用 Nginx 托管构建产物 |
| `petshop-vue/nginx.conf` | 部署模式 Nginx 配置，`/api` 转发到 `backend:8080` |
| `docker-compose.yml` | 开发模式 |
| `docker-compose.prod.yml` | 部署模式 |
| `.env.example` | 环境变量示例 |

### 版本约定

- JDK 17（Maven 3.9 构建，JRE 17 Alpine 运行）
- Node.js 22（前端构建与开发）
- MySQL 8.0
- Redis 7.4
- Nginx 1.27

## 非容器方式（可选）

本机安装 JDK 17、Node.js 22.12+、MySQL 8、Redis 后也可以直接运行。

```bash
# 后端（默认连 localhost:3307/cg 与 localhost:6380）
./mvnw spring-boot:run

# 前端
cd petshop-vue
npm install
npm run dev
```

## 前端 E2E 测试（可选）

需要先启动后端，并确保前端开发服务可用。

```bash
cd petshop-vue
npx playwright install chromium chromium-headless-shell
npx playwright test
```

## Java 单元测试

```bash
./mvnw test                                    # 全部单元测试
./mvnw -Dtest=AnalyticsControllersTest test    # 指定测试类
```

## 后端：构建、运行与测试

```bash
# 编译
./mvnw compile

# 打包（跳过测试）
./mvnw package -DskipTests

# 本地运行（默认 8080 端口）
./mvnw spring-boot:run

# 单元测试（Surefire：*Test.java / *Tests.java，排除各类 IntegrationTest / ApiTest / PerformanceTest）
./mvnw test

# 集成测试（Failsafe：*IntegrationTest.java / *ApiTest.java）
./mvnw verify
```

- 主类：`com.petshop.PetManagementSystemApplication`，包根 `com.petshop`。
- 后端安全配置在 `src/main/java/com/petshop/config/SecurityConfig.java`，JWT 过滤器在 `com.petshop.security`。
- 统一使用 MyBatis-Plus；Mapper 接口在 `com.petshop.mapper`，XML 在 `src/main/resources/mapper/`。新增 Mapper 包时需在 `@MapperScan` 中登记。
- 配置入口：`src/main/resources/application.yml`（默认数据源为 MySQL `localhost:3307/cg`，Redis `localhost:6380`；`server.port=8080`，`management.server.port=-1` 即默认关闭 Actuator Web 端点），另有 `application-mysql.yml`、`application-postgresql.yml`、`application-prod.yml` 等非默认 profile。敏感配置用环境变量（如 `SPRING_DATASOURCE_URL`、`SPRING_DATASOURCE_USERNAME`、`SPRING_DATASOURCE_PASSWORD`、`JWT_SECRET`）。

## 前端：petshop-vue

```bash
cd petshop-vue
npm install
npm run dev            # 本地开发（Vite，默认 5173）
npm run build          # 生产构建
npm run type-check     # vue-tsc 类型检查（内存限制 8G）
npm run lint           # oxlint + eslint
npm run test           # vitest 单元测试（单次运行用 npx vitest run）
npm run test:coverage
npm run test:e2e       # playwright e2e
```

- 三端页面在 `src/views/`（`admin`、`merchant`、`home` 等），API 封装在 `src/api/`，状态管理用 Pinia（`src/stores/`）。
- 后端 CORS 白名单默认包含 `http://localhost:5173`、`http://localhost:3000` 及对应 `127.0.0.1` 地址，另配 `allowed-origin-patterns: *`（见 `src/main/resources/application.yml` 的 `cors` 段）。

`petshop-react/`：`npm run dev` / `npm run build` / `npm run lint`。

## 移动端：petshop-uniapp（uni-app 小程序端）

移动端以 `petshop-uniapp/` 为主攻工程（uni-app 3.0 + Vue 3.4 + TypeScript + Vite 5 + Pinia），一套代码覆盖 H5、微信小程序与 App；当前开发方向为**微信小程序端**。

```bash
cd petshop-uniapp
npm install --registry=https://registry.npmmirror.com   # lockfile 锁定镜像源，必须带此参数
npm run dev:h5            # H5 开发（浏览器调试最快）
npm run build:h5          # H5 构建（已验证通过）
npm run dev:mp-weixin     # 微信小程序开发构建 → 微信开发者工具导入 dist/dev/mp-weixin
npm run build:mp-weixin   # 微信小程序生产构建 → dist/build/mp-weixin
npm run test:run          # 单元测试
```

开发要点（完整说明见 [docs/FRONTEND_GUIDE.md](./docs/FRONTEND_GUIDE.md)）：

- **UI 组件库约束**：存量页面使用的 Vant 4 仅能在 H5 端运行，**小程序端不可用**。新增小程序页面使用 `wot-design-uni`；存量 Vant 页面按需逐页替换，禁止在面向小程序的新页面中新增 Vant 引用。
- **复用 Web 资产**：API 函数/类型从 `petshop-vue/src/api/` 平移（axios 调用改为 `src/utils/request.ts` 的 uni.request 封装），Pinia store 逻辑与 `petshop-vue/src/stores/` 对齐。
- 平台差异用条件编译（`#ifdef MP-WEIXIN` / `#ifdef H5`）；API 基址走 `VITE_API_BASE_URL`。
- 新页面必须在 `src/pages.json` 登记且实现完成后才可注册，避免构建失败。

`petshop-android/`、`petshop-mobile/`：遗留保留工程，不投入开发；android 的命令行 APK 构建方法见 `petshop-android/docs/APK构建指南.md`。

## Python 测试（tests-api/）

接口测试位于 `tests-api/`，默认访问运行中的后端 `http://localhost:8080`（见 `tests-api/config/settings.py` 的 `BASE_URL`，可用 `tests-api/.env` 覆盖）；根 `pytest.ini` 与 `.env.test` 中的 `cg_test` 是根目录 `tests/` 的测试数据库配置，不要与 `tests-api/` 混淆。

### 1. 准备环境

```bash
pip install -r tests-api/requirements.txt
```

### 2. 启动后端（必须先启动）

```bash
./mvnw spring-boot:run
```

等待日志出现 `Started PetManagementSystemApplication`，后端地址为 `http://localhost:8080`。

### 3. 初始化测试数据（可选）

```bash
cd tests-api
python scripts/setup_test_data.py
```

### 4. 运行单个模块测试

```bash
cd tests-api
python scripts/run_module.py analytics
python scripts/run_module.py bi
python scripts/run_module.py <模块名>
```

报告输出到 `tests-api/reports/modules/<模块名>.{json,xml}`。

### 5. 运行全部模块测试

`tests-api/tests/` 下共 37 个模块目录（含 `auth`、`contract`、`order`、`payment`、`user`）。逐个运行：

```bash
cd tests-api
python - <<'PY'
import subprocess, sys, os
mods = sorted(p.name for p in os.scandir("tests") if p.is_dir() and not p.name.startswith("__"))
for m in mods:
    subprocess.run([sys.executable, "scripts/run_module.py", m], cwd=os.getcwd())
PY
```

测试报告输出到 `tests-api/reports/modules/<模块名>.{json,xml}`。`event`、`market`、`scheduled-tasks`、`shared` 无 HTTP 接口，测试为占位跳过，属正常结果。

### 6. 直接用 pytest 运行

```bash
cd tests-api
pytest tests/ -v
pytest tests/<模块名> -v
pytest tests/ -v -m auth        # 按标记筛选（见 pytest.ini）
```
