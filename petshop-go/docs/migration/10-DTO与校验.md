# DTO 与校验：Java vs Go

> 生成日期：2026-12-29  
> Java 基线：Controller 参数/DTO/校验注解（`docs/迁移分析/接口清单/*`）  
> Go 侧：`petshop-go/internal/dto/*`、handler 内联 struct、`ShouldBindJSON/ShouldBindQuery`

## 1. 检查维度

- 字段名（json tag vs Java 字段）
- 类型（string/int/long/bool/decimal/date/list/map）
- 必填性（binding:"required" vs @NotNull/@NotBlank/@RequestParam required）
- 默认值
- 枚举值
- 长度/范围（min/max/pattern）
- 日期/时间/金额格式
- 未知字段处理（DisallowUnknownFields）

## 2. 检查表（按模块/域）

| 域/模块 | Java DTO/Validator | Go struct/tag | 字段名 | 类型 | 必填 | 默认值 | 枚举/长度 | 日期金额 | 未知字段 | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|
| auth | LoginRequest 等 | `dto/auth.go` | 待核对 | 待核对 | 部分 | 待核对 | 待核对 | 待核对 | 未设置 | 部分 |
| monitor | AlertCreateRequest | `dto/monitor.go` | 通过 | 通过 | 通过 | 待核对 | 待核对 | 待核对 | 未设置 | 部分 |
| exception | handler 内联 struct | handler | 待核对 | 待核对 | 部分 | 待核对 | 待核对 | 待核对 | 未设置 | 部分 |
| core | handler 内联 map | handler | 待核对 | 待核对 | 部分 | 待核对 | 待核对 | 待核对 | 未设置 | 占位 |
| 其余模块 | Java DTO | 无 Go DTO（handler 直接 map/any） | 待核对 | 待核对 | 无 | 待核对 | 待核对 | 待核对 | 未设置 | 缺失 |

## 3. 已知问题（证据）

- 多数 handler 使用 `map[string]any` 或匿名 struct，缺少字段级校验（`core_handler.go`、`crm_handler.go` 等）。
- `binding:"required"` 仅在 monitor/exception/auth 等少量 handler 使用；其余仅检查 body 非空。
- 未设置 `DisallowUnknownFields`，未知字段被静默忽略。
- 日期/金额多为 string/float64，未见时区与精度处理。
- 枚举校验未见（`oneof`）。

## 4. 修复任务卡

| 任务ID | 类型 | 问题描述 | 影响 | 优先级 | 验收标准 |
|---|---|---|---|---|---|
| TASK-DTO-001 | DTO 缺失 | 多数模块无 Go DTO，handler 用 map/any | 字段契约不可验证 | P1 | 每模块建立 request/response DTO |
| TASK-DTO-002 | 校验缺失 | 无字段级 required/min/max/pattern/oneof | 错误分支不一致 | P1 | ShouldBind 失败返回 400 |
| TASK-DTO-003 | 未知字段 | 未启用 DisallowUnknownFields | 兼容性/安全风险 | P2 | 未知字段返回 400 |
| TASK-DTO-004 | 日期金额 | 时区/精度未处理 | 数据错误 | P2 | 使用 time.Time/decimal 并对照 Java |
| TASK-DTO-005 | 枚举 | 无 enum 校验 | 非法值入库 | P2 | oneof 校验通过 |

## 5. 本域修复批次

| 批次 | 模块 | 优先级 | 目标 |
|---|---|---|---|
| D-1 | auth、monitor、exception | P1 | 核心 DTO 与校验 |
| D-2 | core、platform、audit | P1 | 主链路 DTO |
| D-3 | category、promotion、content | P2 | 运营模块 DTO |
| D-4 | crm、erp、oa、his | P2 | 垂直业务 DTO |
| D-5 | 其余模块 | P3 | 全量 DTO |

## 6. 结论

- Go 侧 DTO/校验覆盖仅 auth/monitor/exception 等少量模块；其余多为 map/any，需按 Java DTO 逐步补齐。