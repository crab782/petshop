# 宠物服务平台 Monorepo 项目地图

更新时间：2026-12-30

本文档是整个仓库的唯一项目结构地图。仓库内新增、合并或调整主要模块时，应同步更新本文档。

## 仓库目标

宠物服务平台是一个包含遗留 Java 后端、迁移中的 Go 后端、多个前端和移动端工程、测试、部署及监控配置的 monorepo。

当前技术方向：

- Java Spring Boot 是保留中的遗留后端，不再作为新后端工作的主线。
- `petshop-go/` 是当前 Go 后端迁移方向。
- `petshop-vue/` 是迁移期间保留运行的主前端。
- `petshop-react/` 是 React 替代工程，主体迁移已完成并通过构建与测试验证（2026-12-30），尚未切换为生产入口。

## 顶层地图

```text
petshop/
├── src/                         Java Spring Boot 遗留后端
├── petshop-go/                  Go 后端迁移主线
├── petshop-vue/                 Vue 3 主前端
├── petshop-react/               React 迁移工程
├── petshop-uniapp/              uni-app 多端工程
├── petshop-android/             Vue/Vant Android 包装工程
├── petshop-mobile/              另一套移动端工程（状态待核验）
├── petshop-rust/                Rust 后端实验工程（状态待核验）
├── shop-go/                     早期 Go 迁移审计记录
├── docs/                        项目文档、迁移文档和契约
├── migrations/                  模块数据库迁移资料和说明
├── tests/                       单元、测试数据、报告和性能测试
├── tests-api/                   Python API 接口测试
├── security-tools/              Sonar、ZAP 等安全工具
├── monitoring/                  Prometheus、Alertmanager、Grafana 配置
├── docker-compose*.yml          开发、生产和监控容器编排
├── Dockerfile                   Java 后端镜像
├── pom.xml                      Java Maven 主配置
└── README.md                    仓库入口
```

## 模块职责地图

| 模块 | 主要路径 | 职责 | 当前状态 |
|---|---|---|---|
| Java 遗留后端 | `src/` | Spring Boot、MyBatis-Plus、Controller、Service、Mapper、实体、配置和 Flyway | 保留；新后端工作不优先放这里 |
| Go 迁移后端 | `petshop-go/` | Gin 路由、认证、配置、数据库、handler、service、repository 和迁移审计 | 活跃迁移；大量模块仍是路由或占位实现 |
| Vue 主前端 | `petshop-vue/` | 用户端、商家端、平台端页面、API、Pinia、路由和测试 | 迁移期间保留为可运行基线 |
| React 前端 | `petshop-react/` | React/Vite 替代工程；主体经全量生成迁移完成（719 TSX，路由 302/302），build/test 验证通过（2026-12-30） | 已完成主体迁移；尚未切换为生产入口 |
| uni-app 前端 | `petshop-uniapp/` | H5、小程序和 App 前端；127 页，H5 构建已验证通过（2026-12-30），小程序端受 Vant 依赖限制见其评估报告 | 移动端主攻工程；H5 可用 |
| Android 前端 | `petshop-android/` | Capacitor/Android 包装与移动页面；APK 命令行构建链路已打通（2026-12-30） | 冻结不投入；App 能力由 uni-app 承接后可归档 |
| 移动端工程 | `petshop-mobile/` | 另一套 uni-app 脚手架，17 页、无测试无文档 | 已核验（2026-12-30）：git 未跟踪（0 文件入库），不投入开发；保留历史不删除 |
| Rust 后端 | `petshop-rust/` | Actix/Diesel 后端实验实现 | 待核验，不是当前迁移主线 |
| 早期 Go 审计 | `shop-go/` | Java/Go 功能对照、修复和验收台账 | 历史或重复审计，以 `petshop-go/audit/` 为准 |

## 后端详细结构

### Java 后端：`src/`

```text
src/
├── main/java/com/petshop/
│   ├── controller/              顶层 HTTP 控制器
│   ├── service/                 业务接口与实现
│   ├── mapper/                  MyBatis Mapper
│   ├── entity/                  数据库实体
│   ├── dto/                     请求和响应 DTO
│   ├── config/                  Spring、安全和基础设施配置
│   ├── security/                JWT 与权限
│   └── ...                      模块化业务包
├── main/resources/
│   ├── db/migration/            活跃 Flyway 脚本目录
│   ├── mapper/                  Mapper XML
│   └── application*.yml         环境配置
└── test/                        Java 测试
```

活跃数据库迁移规则：

- `src/main/resources/db/migration/` 是唯一活跃 Flyway 路径。
- 旧脚本归档在 `src/main/resources/db/migration-legacy/`，不可重复执行。
- 新脚本使用 `V<version>__<description>.sql` 命名。

### Go 后端：`petshop-go/`

```text
petshop-go/
├── cmd/server/main.go           服务启动入口
├── internal/
│   ├── api/                     路由、handler 和 middleware
│   ├── config/                  配置解析
│   ├── db/                      数据库连接
│   ├── dto/                     请求/响应结构
│   ├── event/                   内存事件总线
│   ├── model/                   GORM 模型
│   ├── repository/              数据访问
│   ├── scheduler/               定时任务
│   ├── security/                JWT
│   └── service/                 业务逻辑
├── pkg/                         通用响应、错误和分页
├── audit/                       Java/Go迁移审计
├── docs/migration/              Go迁移执行文档
├── db/migration/                Go迁移资料，非 Java 活跃脚本入口
└── config.yaml                  本地配置
```

迁移验收分级：

- 路由存在：仅确认接口已注册。
- 部分实现：有参数校验、内存逻辑或少量持久化。
- 真实实现：具备模型、持久化、事务、权限、错误处理和测试。
- 生产验收：还需接口契约、并发、安全、部署和回归测试证据。

不得仅凭路由数量或通用 handler 返回成功而标记模块完成。

## 前端详细结构

### Vue：`petshop-vue/`

```text
petshop-vue/
├── src/
│   ├── views/                   三端页面
│   ├── api/                     后端 API 封装
│   ├── components/              页面组件
│   ├── stores/                  Pinia 状态
│   ├── router/                  路由和权限
│   └── utils/                   通用工具
├── docs/                        Vue 和测试专题文档
├── tests/                       测试文档与用例
└── package.json                 构建入口
```

### React：`petshop-react/`

```text
petshop-react/
├── src/
│   ├── views/                   主迁移页面目录
│   ├── pages/                   早期页面（迁移重叠目录）
│   ├── app/pages/               另一套迁移页面（迁移重叠目录）
│   ├── api/                     API 封装
│   ├── components/              组件
│   ├── router/                  React Router
│   ├── stores/                  Zustand 状态
│   └── hooks/                   自定义 Hooks
├── docs/                        React迁移报告和审计
└── MIGRATION_PLAN.md            活跃迁移计划
```

迁移目标是收敛为以 `src/views/` 为唯一页面目录，以根级构建和路由配置作为部署入口。

### 其他前端

- `petshop-uniapp/`：uni-app + Vue 3 + TypeScript，支持 H5、微信小程序和 App。
- `petshop-android/`：Capacitor 包装工程，源码位于 `src/`；APK 命令行构建链路已打通，工具链安装与已知问题见 [petshop-android/docs/APK构建指南.md](../petshop-android/docs/APK构建指南.md)。
- `petshop-mobile/`：移动端工程，职责和当前维护状态需在迁移文档中明确。

## 文档地图

文档分为以下三类：

| 类型 | 规范位置 | 说明 |
|---|---|---|
| 仓库入口和约束 | 根目录 `README.md`、`AGENTS.md` | 简短入口和开发约束 |
| 仓库结构和文档状态 | `docs/PROJECT_MAP.md`、`DOCUMENTATION_INDEX.md` | 项目地图和文档清单 |
| 子项目说明 | 子项目 `README.md` 或 `docs/` | 本地运行、构建和模块说明 |
| 一次性报告 | `docs/` 或历史报告目录 | 需要报告日期、范围和有效状态 |

文档维护入口：

- 项目结构与模块归属：[PROJECT_MAP.md](./PROJECT_MAP.md)
- 前端与移动端工程分工、复用与小程序开发：[FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md)
- 文档位置与过期状态：[DOCUMENTATION_INDEX.md](../DOCUMENTATION_INDEX.md)
- Java 到 Go迁移导航：[README.md](./README.md)
- Go审计：[petshop-go/audit/审计进度.md](../petshop-go/audit/审计进度.md)
- React迁移：[petshop-react/MIGRATION_PLAN.md](../petshop-react/MIGRATION_PLAN.md)

## 测试与质量地图

| 测试区域 | 路径 | 用途 |
|---|---|---|
| Java 单元测试 | `src/test/` | Maven 单元和集成测试 |
| Python HTTP 测试 | `tests-api/` | 模块 API 契约和回归 |
| 根脚本测试 | `tests/` | 单元、数据、报告和性能测试资料 |
| Vue 测试 | `petshop-vue/tests/`、`petshop-vue/src/**/*.test.ts` | Vitest 和 Playwright |
| React 测试 | `petshop-react/src/**/*.test.tsx` | Vitest 和 React 测试 |
| uni-app 测试 | `petshop-uniapp/tests/` | Vitest、E2E、性能和安全 |
| Go 测试 | `petshop-go/**/*_test.go` | 包级 Go 测试 |
| Rust 测试 | `petshop-rust/tests/` | Rust 测试和性能资料 |

测试不是文档完成度证明。迁移文档应区分：

- 构建是否通过
- 单元测试是否通过
- 接口契约是否通过
- 真实数据库集成是否通过
- 并发、安全和生产部署是否验证

## 部署与基础设施地图

| 配置 | 路径 | 用途 |
|---|---|---|
| 开发容器 | `docker-compose.yml` | Java 后端、Vue、MySQL 和 Redis |
| 生产容器 | `docker-compose.prod.yml` | JRE、Nginx、MySQL 和 Redis |
| 监控容器 | `docker-compose-monitoring.yml` | Prometheus、Grafana 和告警 |
| 监控规则 | `monitoring/` | Prometheus、Alertmanager 和 Grafana |
| 安全工具 | `security-tools/` | Sonar、ZAP 和扫描策略 |
| CI/CD | `.github/workflows/` | 测试、构建、部署和报告 |

## 推荐数据流

```text
浏览器 / 移动端
    ↓
petshop-vue 或 petshop-react 或 petshop-uniapp / petshop-android
    ↓
Java 遗留后端（src）或 Go迁移后端（petshop-go）
    ↓
MySQL / Redis / 文件或静态资源
```

切换后端或前端入口时，应同步更新：

- 根目录 `README.md`
- Docker Compose 与 Dockerfile
- 前端代理配置
- 部署脚本
- 本文档中的状态
- [DOCUMENTATION_INDEX.md](../DOCUMENTATION_INDEX.md)
