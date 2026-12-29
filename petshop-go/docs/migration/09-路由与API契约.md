# 路由与 API 契约：Java vs Go

> 生成日期：2026-12-29  
> 基线：Java Controller/路由（`docs/迁移分析/接口清单/*`，2850 条接口）  
> Go 侧：`petshop-go/internal/api/router.go`、`petshop-go/internal/api/handler/*`

## 1. 检查范围与方法

对照维度：
- HTTP Method + 完整 URL
- PathVariable / RequestParam / RequestBody / Header
- 响应体结构（`code`/`message`/`data`）
- HTTP 状态码与 body code 一致性
- 分页结构（0-based vs 1-based、字段名）
- 兼容性（前端/测试无需修改）

方法：按模块冻结接口清单 → 逐条核对 Go 路由与 handler → 记录差异 → 输出任务卡。

## 2. 契约检查表（按模块）

| 模块 | Java 接口数 | Go 路由数 | Method/Path | 路径参数 | 查询参数 | 请求体 | 响应体 | 状态码 | 分页 | 兼容性 | 结论 |
|---|---:|---:|---|---|---|---|---|---|---|---|---|
| analytics | 78 | 78 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 部分 |
| audit | 31 | 31 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 部分 |
| bi | 104 | 104 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 部分 |
| category | 46 | 18 | 差异 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 缺路由 |
| compliance | 46 | 46 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| content | 30 | 30 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| core | 662 | 662 | 通过 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分 | 占位为主 |
| crm | 256 | 256 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| cs | 42 | 42 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| currency-i18n-region-operations | 57 | 57 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| erp | 281 | 281 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| exception | 32 | 32 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| finance | 119 | 119 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| his | 125 | 125 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| integration | 36 | 36 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| marketing | 30 | 30 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| merchant | 36 | 36 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| monitor | 11 | 11 | 通过 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分真实 |
| oa | 140 | 140 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位（未验证） |
| open-api | 84 | 84 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| orderhub | 6 | 6 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 阻断 |
| platform | 93 | 93 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| pms | 173 | 173 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| prediction | 8 | 8 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| promotion | 36 | 36 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| risk | 228 | 228 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |
| security | 28 | 28 | 通过 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分 | 部分真实 |
| workflow | 32 | 32 | 通过 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 待核对 | 占位 |

## 3. 已知契约差异（证据）

- `category`：Go 18 路由 vs Java 46（`router.go` 统计 vs `category-接口清单.md`）。
- `analytics`：曾使用非法 `{...}` 路径参数，需改为 `:param`（`router.go` 修复记录）。
- `marketing`：HTTP 200 包业务 500（`marketing_handler.go:16-33`）。
- `core`：handler 仅缺参 500，无字段级校验（`core_handler.go:248-260`）。
- `pms/risk`：硬编码 spec 映射，响应与 Java 可能漂移（`pms_handler.go`、`risk_handler.go`）。

## 4. 修复任务卡

| 任务ID | 类型 | 问题描述 | 影响 | 优先级 | 验收标准 |
|---|---|---|---|---|---|
| TASK-CONTRACT-001 | 路由差异 | category 路由缺口 | 路由不完整 | P0 | 差异 0 |
| TASK-CONTRACT-002 | 参数/DTO | core 无字段级校验 | 错误分支不一致 | P1 | 校验失败返回 400 |
| TASK-CONTRACT-003 | 状态码 | marketing HTTP 200 包业务 500 | 前端解析失败 | P1 | HTTP/body 一致 |
| TASK-CONTRACT-004 | 分页 | pagination 封装未接入 | 分页行为不一致 | P2 | 对照 Java 行为 |
| TASK-CONTRACT-005 | 兼容性 | 2850 条接口未逐条核对字段 | 兼容性风险 | P1 | 输出差异报告 |

## 5. 本域修复批次

| 批次 | 模块 | 优先级 | 目标 |
|---|---|---|---|
| Batch C-1 | core、security、monitor | P0 | 主链路与认证契约 |
| Batch C-2 | platform、audit、exception | P1 | 平台与审计契约 |
| Batch C-3 | content、category、promotion | P1 | 内容与分类契约 |
| Batch C-4 | cs、marketing、compliance | P1 | 客服与营销契约 |
| Batch C-5 | orderhub、prediction、workflow | P1 | 订单聚合与流程契约 |
| Batch C-6 | finance、merchant、pms | P0/P1 | 交易与履约契约 |
| Batch C-7 | crm、erp、oa | P1 | 垂直业务契约 |
| Batch C-8 | his、integration、bi | P1 | 医疗与集成契约 |
| Batch C-9 | analytics、risk、open-api | P2 | 数据与开放接口契约 |
| Batch C-10 | currency-i18n-region-operations、非 HTTP | P2/P3 | 周边与非 HTTP 契约 |

## 6. 结论

- 路由数量基本对齐，但字段/状态码/分页/兼容性仍需逐条核对。
- 先修 P0/P1 差异（category 路由、core 校验、marketing 状态码），再扩展全量核对。