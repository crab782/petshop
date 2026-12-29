# AGENTS.md

本文件为在本仓库中工作的 AI 编码代理提供项目说明与操作约定。

## 提交与提交信息规范

- 提交前确认相关构建、单元测试、lint（以及必要时的 E2E）通过；未验证的内容不要写成已验证。
- 本地提交信息应尽量详细：标题说明类型与范围，正文列出问题背景、主要改动、验证命令与实际结果、兼容性或遗留风险。
- 提交信息不要包含 Codebuff、Codebuddy 等 AI 生成署名；除非用户明确要求，否则只做本地提交，不执行 `git push`。

## 项目概览

宠物服务平台（PetShop），核心是 Java Spring Boot 3.2 单体后端（JDK 17），配套 Vue 3 前端（含用户端、商家端、平台端）。仓库还包含若干并行/迁移/历史子项目：

- `src/`：Java 后端主代码（Spring Boot + MyBatis-Plus + Spring Security + JWT + Flyway）。
- `petshop-vue/`：主要前端（Vue 3 + Vite + TypeScript + Element Plus + Pinia），三端管理后台 + Electron 支持。
- `petshop-react/`、`petshop-uniapp/`、`petshop-android/`、`petshop-mobile/`：其他前端/移动端实现。
- `petshop-go/`、`petshop-rust/`：Go / Rust 版本的迁移尝试。
- `tests/`：基于 pytest 的 API / 集成 / 性能测试（针对运行中的后端）。
- `migrations/`、`src/main/resources/db/migration/`：数据库迁移脚本。
- `docs/`：需求、设计、部署、测试规范等文档。
- 根目录大量 `.ps1` / `.py` / `.sql` / `*.log` / `*_REPORT.md`：历史遗留的一次性脚本、编译日志与报告，通常无需修改，也不应作为规范依据。

## 环境要求

- JDK 17、Maven（使用仓库自带 `./mvnw`）
<<<<<<< HEAD
- Node.js 26（前端）、npm
- MySQL 8.0（业务主库，默认端口 3306；docker-compose 映射 3307）
=======
- Node.js 22.12+（前端，Docker 构建使用 Node 26）、npm
- MySQL 8.x（业务主库，默认端口 3306；docker-compose 映射 3307）
>>>>>>> origin
- PostgreSQL（可选，部分配置默认使用）
- Redis（可选，用于缓存）
- Python 3.11+（仅运行 `tests/` 时需要）
- Docker / Docker Compose（可选，用于一键启动依赖与部署）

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
- 配置入口：`src/main/resources/application.yml`（默认数据源为 PostgreSQL `localhost:5432/petshop`），另有 `application-mysql.yml`、`application-postgresql.yml`、`application-prod.yml`。敏感配置用环境变量（如 `SPRING_DATASOURCE_URL`、`SPRING_DATASOURCE_USERNAME`、`SPRING_DATASOURCE_PASSWORD`、`JWT_SECRET`）。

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
- 后端 CORS 白名单默认允许 `http://localhost:5173` 与 `http://localhost:3000`。

`petshop-react/`：`npm run dev` / `npm run build` / `npm run lint`。
`petshop-uniapp/`：`npm run dev:h5` / `npm run build:h5` / `npm run test:run`（uni-app，Vue 3）。

## Python 测试（tests-api/）

接口测试位于 `tests-api/`，默认访问运行中的后端 `http://localhost:8080`，依赖 MySQL 测试库 `cg_test`（见 `pytest.ini` 与 `.env.test`）。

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

### 5. 运行全部 32 个模块测试

```bash
cd tests-api
python - <<'PY'
import subprocess, sys, os
mods=["analytics","audit","bi","category","compliance","content","core","crm","cs","currency-i18n-region-operations","erp","event","exception","finance","his","integration","market","marketing","merchant","monitor","oa","open-api","orderhub","platform","pms","prediction","promotion","risk","scheduled-tasks","security","shared","workflow"]
for m in mods:
    subprocess.run([sys.executable,"scripts/run_module.py",m], cwd=os.getcwd())
PY
```

### 6. 直接用 pytest 运行

```bash
cd tests-api
pytest tests/ -v
pytest tests/<模块名> -v
pytest tests/ -v -m auth        # 按标记筛选（见 pytest.ini）
```

### 7. 无接口模块

`event`、`market`、`scheduled-tasks`、`shared` 无 HTTP 接口，测试为占位跳过，属于正常结果。

- 运行前需保证后端与数据库可用；否则大量测试会失败或跳过。
- 32 个模块的详细用例见 `docs/迁移测试/用例/*.md`。

## 数据库与迁移

- Flyway 脚本位于 `src/main/resources/db/migration/`，按 `V<version>__<description>.sql` 命名；旧脚本归档在 `db/migration-legacy/`，不再执行。
- 命名与初始化说明见 `docs/deployment/database-initialization.md`。
- 注意：当前 Flyway 脚本以 MySQL 语法编写；`application.yml` 默认 PostgreSQL 数据源但在 `application-postgresql.yml` 中关闭了 Flyway，切换数据库时需确认脚本兼容性。
- `docker-compose.data.yml` 定义 MySQL（库名 `cg`，导入 `docker/mysql/init/petshop-dev-dump.sql`）和 Redis；`docker-compose.infra.yml` 复用数据层并把端口映射到宿主机 3307/6380；`docker-compose.yml` 复用数据层并加上后端 app、nginx 前端（MySQL/Redis 不对外暴露端口）。
- 本地测试账号见 `测试账号.txt`（用户 / 商家 / 平台端各若干，默认密码 `123456`）。

## 代码约定

- Java 代码使用 Lombok；实体在 `com.petshop.entity`，DTO 在 `com.petshop.dto`，控制器在 `com.petshop.controller`，服务接口与实现按模块拆分（`service`、`merchant`、`finance`、`orderhub`、`bi` 等）。
- 遵循现有分层：Controller -> Service -> Mapper；对外响应使用项目已有统一响应结构（参考 `BaseController`、`ApiResponse` 等现有实现）。
- 文件统一 UTF-8；避免引入与项目无关的新依赖（依赖管理在根 `pom.xml` 与各前端 `package.json`）。
- Java 测试规范见 `docs/testing-guidelines.md`（`@DisplayName` 中文描述、AAA 结构、AssertJ、Mockito）。
- 前端遵循现有目录和组件风格，使用已有依赖库，不随意新增框架。
- 不要将真实密钥、密码或生产配置写入代码或提交；本仓库中已有的测试凭据仅用于本地开发。



## 注意事项

- 根目录包含大量历史临时文件（编译日志、生成脚本、重复报告），改动前先确认真实源码位置；不要清理或重命名它们，除非任务明确要求。
- `.github/workflows/frontend.yml` 中路径指向 `cg-vue/**`，而当前前端目录为 `petshop-vue/`，二者不一致，修改 CI 时注意核对。
- 接口文档、需求说明在 `docs/` 与根目录中文文档（如 `业务逻辑.md`、`数据库表结构和字段.md`、`订单业务逻辑重构.md`），实现业务前优先查阅。
