# 宠物服务平台

## Linux 运行说明

### 环境要求

- JDK 17
- Node.js 20.19+ 或 22.12+
- Docker 与 Docker Compose
- Python 3.11+（运行接口测试时需要）

### 1. 启动 MySQL 和 Redis

```bash
docker compose -f docker-compose.infra.yml up -d
```

关闭：`docker compose -f docker-compose.infra.yml down`。

首次启动时 MySQL 会自动导入 `docker/mysql/init/petshop-dev-dump.sql`（开发环境数据库的导出备份），数据库名为 `cg`，端口为 `3307`。Redis 端口为 `6380`。

### 1.1 完整部署（可选）

只想用 Docker 一次启动数据库、后端和前端时，不需要执行第 1~3 步：

```bash
cp .env.example .env        # 可选，按需修改端口、密码、JWT 密钥
docker compose up -d --build
```

前端：`http://localhost`，后端：`http://localhost:8080`。停止：`docker compose down`。
完整部署时 MySQL 和 Redis 不对外暴露端口，只在容器网络内给后端使用；需要在本机连数据库时用 `docker-compose.infra.yml`。
数据层（MySQL/Redis）定义在 `docker-compose.data.yml`，另外两个文件通过 `extends` 复用它，不要直接启动它。
注意：`docker-compose.infra.yml` 与 `docker-compose.yml` 共用数据卷和容器名，不要同时启动。

### 2. 启动后端

```bash
./mvnw spring-boot:run
```

等待日志出现 `Started PetManagementSystemApplication`。后端地址：`http://localhost:8080`。

如需后台运行：

```bash
setsid bash -c './mvnw spring-boot:run' > /tmp/backend.log 2>&1 &
```

### 3. 启动前端

```bash
cd petshop-vue
npm install
npm run dev
```

前端地址：`http://localhost:5173`

### 4. 运行后端接口测试（Python）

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

### 5. 运行前端 E2E 测试（可选）

需要先启动后端，并确保前端开发服务可用。

```bash
cd petshop-vue
npx playwright install chromium chromium-headless-shell
npx playwright test
```

### 6. 运行 Java 单元测试

```bash
mvn test                                    # 全部单元测试
mvn -Dtest=AnalyticsControllersTest test    # 指定测试类
```
