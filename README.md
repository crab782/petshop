# 宠物服务平台

## Docker 容器化运行

项目提供两套独立的容器环境，都由 MySQL、Redis、后端、前端四个容器组成。

| 模式 | 配置文件 | 项目名 | 用途 |
|---|---|---|---|
| 开发模式 | `docker-compose.yml` | `petshop-dev` | 源码挂载、热更新、远程调试，宿主机可访问 MySQL/Redis |
| 部署模式 | `docker-compose.prod.yml` | `petshop-prod` | 后端运行 jar、前端由 Nginx 托管，数据库只在内网 |

两套环境使用独立的项目名、容器名、网络和数据卷，互不影响，但部署模式的前端默认占用 80 端口，和开发模式的后端 8080 端口不冲突。

### 环境要求

<<<<<<< HEAD
- JDK 17
- Node.js 26
- Docker 与 Docker Compose
- Python 3.11+（运行接口测试时需要）
=======
只需要 Docker 和 Docker Compose。本机不需要安装 Java、Node.js、MySQL 或 Redis。
>>>>>>> origin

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

注意：首次启动 MySQL 会导入 `docker/mysql/init/petshop-dev-dump.sql` 作为开发基础数据。正式上线前请替换为正式备份或清空初始化脚本。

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

## 运行后端接口测试（Python）

测试位于 `tests-api/`，默认访问 `http://localhost:8080`，依赖 MySQL 测试库 `cg_test`。

```bash
pip install -r tests-api/requirements.txt
cd tests-api
python scripts/setup_test_data.py   # 可选：初始化测试数据
```

运行单个模块：

```bash
cd tests-api
python scripts/run_module.py analytics
python scripts/run_module.py bi
python scripts/run_module.py <模块名>
```

运行全部 32 个模块：

```bash
cd tests-api
python - <<'PY'
import subprocess, sys, os
mods=["analytics","audit","bi","category","compliance","content","core","crm","cs","currency-i18n-region-operations","erp","event","exception","finance","his","integration","market","marketing","merchant","monitor","oa","open-api","orderhub","platform","pms","prediction","promotion","risk","scheduled-tasks","security","shared","workflow"]
for m in mods:
    subprocess.run([sys.executable,"scripts/run_module.py",m], cwd=os.getcwd())
PY
```

直接使用 pytest：

```bash
cd tests-api
pytest tests/ -v
pytest tests/<模块名> -v
```

测试报告输出到 `tests-api/reports/modules/<模块名>.{json,xml}`。`event`、`market`、`scheduled-tasks`、`shared` 无 HTTP 接口，测试为占位跳过，属正常结果。

## 前端 E2E 测试（可选）

需要先启动后端，并确保前端开发服务可用。

```bash
cd petshop-vue
npx playwright install chromium chromium-headless-shell
npx playwright test
```

## Java 单元测试

```bash
<<<<<<< HEAD
./mvnw test                                    # 全部单元测试
./mvnw -Dtest=AnalyticsControllersTest test    # 指定测试类
=======
./mvnw test
./mvnw -Dtest=AnalyticsControllersTest test
>>>>>>> origin
```
