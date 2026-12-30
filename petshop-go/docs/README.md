# PetShop Go 后端文档入口

更新时间：2026-12-30

> 状态说明：`petshop-go/` 是当前迁移方向，但本阶段仍处于迁移和验收中。只存在路由并不代表模块已经完成真实迁移。

## 当前实现边界

- Java `src/` 是遗留后端，保留作为接口、业务和数据基线。
- `petshop-go/` 是新后端工作主线。
- 大量 handler 可能尚未接入真实 model、repository、事务、权限或持久化。
- 完成度应同时核对路由、契约、持久化、测试和安全证据，不应仅以路由数量判断。

权威状态文档：

- [项目地图](../../docs/PROJECT_MAP.md)
- [迁移审计进度](../audit/审计进度.md)
- [迁移遗漏与解决文档](../迁移遗漏检查与解决文档.md)
- [检查文档](../检查文档.md)
- [最终验收结论](../../shop-go/迁移最终验收报告.md)（历史快照）

## 技术栈

- Go 1.25
- Gin
- GORM
- MySQL（当前配置）；PostgreSQL/H2 配置或依赖不代表已完成生产迁移
- Redis（基础设施存在，业务接入状态需逐项审计）
- JWT

## 实际目录

```text
petshop-go/
├── cmd/server/main.go       服务启动入口
├── internal/
│   ├── api/                 路由、handler 和 middleware
│   ├── config/              配置
│   ├── db/                  数据库连接
│   ├── dto/                 DTO
│   ├── event/               内存事件总线
│   ├── model/               数据模型
│   ├── repository/          数据访问
│   ├── scheduler/           定时任务
│   ├── security/            JWT
│   └── service/             业务逻辑
├── pkg/                     通用响应、错误和分页
├── audit/                   迁移审计交付物
├── docs/migration/          分步骤迁移文档
├── db/migration/            迁移资料；不是 Java 的活跃 Flyway 路径
└── config.yaml              本地开发配置
```

## 本地运行

先检查 `config.yaml` 或环境变量，再启动：

```powershell
cd petshop-go
go run ./cmd/server
```

构建和测试：

```powershell
go build ./...
go test ./...
go vet ./...
```

实际本地配置应以 `config.yaml`、环境变量和启动日志为准。

## 接口契约

- 不在本文档维护固定接口清单。
- 以运行时路由和 [接口审计文档](../audit/05_API接口对照清单.md) 核对路径与方法。
- 参数、响应、权限和持久化差异必须逐模块核查。
- [接口契约目录](../../docs/api-contracts/) 和 `tests-api/contracts/` 可作为基线参考，但需以当前代码验证。
