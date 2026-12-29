# 06 API 接口缺失及兼容性问题

> 生成日期：2026-12-29
> 来源：05 对照清单 + router.go/handler 静态检查

## 1. 统计

| 项 | 数量 |
|---|---:|
| Java 接口总数 | 2850 |
| Go 实际注册路由总数（含循环展开） | 2926 |
| Java 缺失到 Go（Method+Path） | 0 |
| Go 独有路由 | 76 |
| 同路径 Method 不一致 | 26 |

## 2. P0 阻断问题

| # | 问题 | 证据 | 影响 |
|---:|---|---|---|
| 1 | 大量模块使用单一 Generic/Handle 返回固定成功 `data={}`，无业务逻辑 | `finance_handler.go`(Generic)、`erp_handler.go`(Handle)、`crm_handler.go`(Handle)、`bi_handler.go`(Handle)、`analytics_handler.go`(Handle)、`risk_handler.go`(Handle)、`integration_handler.go`(Handle)、`currency_handler.go`(Handle)、`open_api_handler.go`(Handle)、`merchant_handler.go`(Handle)、`pms_handler.go`(Handle)、`his_handler.go`(Handle) | 接口“存在且返回200”，但实际业务不执行，前端/调用方会误判成功 |
| 2 | orderhub 托管接口固定返回 501 not implemented | `orderhub_handler.go:14` | 支付托管链路不可用 |
| 3 | category 批量接口返回 501 not implemented | `category_handler.go:62` | 管理端批量能力不可用 |
| 4 | 同路径注册了 Java 未声明的 Method（category 26个路径 × 多余Method） | `router.go` guarded loop 为每个路径注册 GET/POST/PUT/DELETE | 可能掩盖真实缺失；错误Method返回403而非405/404，行为不兼容 |
| 5 | Go 独有 `/api/upload` 但 Java 实际上传接口路径/契约不同（需核对 FileUploadController） | `router.go` POST /api/upload | 可能路径兼容但请求/响应字段不兼容 |
| 6 | WebSocket 仅 echo，无 STOMP/业务推送/鉴权 | `ws_handler.go` | Java `/ws`、`/ws/bi` 业务不可用 |

## 3. 认证/鉴权兼容性问题

| # | 问题 | 证据 |
|---:|---|---|
| 1 | 约 258 条路由直接注册在 `router` 上且无 JWTAuth（含 `/api/merchant/*`、`/api/products/*`、`/api/search/*`、`/admin/*`、`/user/*`） | router.go 2600-2825 块：`router.GET/POST/...(..., coreHandler.Handle)` 无中间件 | 严重越权风险 |
| 2 | guarded category Forbidden 路由未挂 JWTAuth/RoleByPath，直接返回403 | router.go: guarded loop 在 `cat` 组下但 loop 内无中间件；且返回 Forbidden 固定403，未区分未登录/无权限 |
| 3 | 大量 Go 路由组使用 JWTAuth+RoleByPath，但角色来源与 Java SecurityConfig/注解可能不一致 | router.go 多处 `middleware.RoleByPath()` | 需逐接口核对 |
| 4 | `/api/upload` 在 router 中无 JWT 中间件（位于 router 顶层附近） | router.go: `router.POST("/api/upload", uploadHandler.Upload)` | Java 侧上传接口鉴权需核对，存在越权风险 |
| 5 | `/ws/bi` 无鉴权 | router.go: `router.GET("/ws/bi", wsHandler.Handle)` | 实时通道可被未授权访问 |
| 6 | `/ping`、`/uploads` 静态公开 | router.go | 需确认是否符合安全要求 |

## 4. 参数/请求体兼容性问题（静态抽样）

| # | 接口/模块 | Java | Go | 风险 |
|---|---|---|---|---|
| 1 | 大量 POST/PUT 接口 | Java 使用 `@RequestBody` DTO + `@Valid` + 字段约束 | Go 多数 handler 直接 `map[string]interface{}` 或忽略 body | 字段名/类型/必填/嵌套/空值/零值无法兼容 |
| 2 | 分页接口 | Java 常见 `pageNum/pageSize` 或 Spring Page 参数 | Go 部分仅 `page/size`（monitor）或忽略 | 分页参数名/默认值不兼容 |
| 3 | 路径参数命名 | Java `{id}` 等 | Go `:id`（Gin）已归一化匹配；但 handler 内部取参名可能不同 | 运行时取参错误风险 |
| 4 | Header/Cookie/签名 | Java open-api/security 存在签名、API Key、Header 校验 | Go 对应模块为 Generic stub | open-api 调用方无法兼容 |
| 5 | 文件上传 | Java `FileUploadController`（multipart、类型/大小限制） | Go `upload_handler.go` 仅读 filename/size，不保存文件 | 上传不可用 |

## 5. 响应/状态码兼容性问题

| # | 问题 | 证据 |
|---|---|---|
| 1 | Go Generic handler 统一返回 `code=200,msg=success,data={}` | 多个 handler | 无法反映 Java 的业务错误码、分页结构、实体字段 |
| 2 | Java 常用 `R<T>`/`Result<T>`/`PageResult` 包装，字段与 Go `response.Response{code,msg,data}` 不完全一致 | `pkg/response` vs Java DTO | 字段名/嵌套需逐接口核对 |
| 3 | 错误处理：Go 多数直接 200+业务码/固定403/501；Java 有全局异常处理与业务异常 | exception/orderhub/category | HTTP 状态码与错误体不兼容 |
| 4 | 空值/零值：Go map/struct 零值序列化可能输出 0/""/null 差异 | stub 实现 | 前端可能误判 |

## 6. 路由冲突/重复/分组问题

| # | 问题 | 证据 |
|---|---|---|
| 1 | guarded loop 对同一路径注册4种Method，覆盖了Java未声明的Method | router.go 689-693 | 错误Method返回403 Forbidden，非405 |
| 2 | `/api/admin/category-access-rules` 同时有具体GET/POST注册与loop注册冲突风险 | router.go 644-648 附近 + guarded loop | Gin 路由冲突需运行验证 |
| 3 | `/uploads` Static 与可能的业务路由前缀重叠风险 | router.go: `router.Static("/uploads","./uploads")` | 需确认无同前缀API |
| 4 | 路由重复注册未发现字面重复（静态扫描） | parse_go 脚本 duplicate=0 | 但 loop 展开后与已注册路由存在Method重叠（见第5节） |

## 7. 接口已实现但未注册/不可达

| # | 问题 | 证据 |
|---|---|---|
| 1 | handler 方法存在但部分仅被 Generic 路由间接使用，无法按Java契约逐接口验证 | core_handler.go 内部 switch 分发 | 实际行为取决于 switch 分支，未覆盖路径返回默认空成功 |
| 2 | `upload_handler.Upload` 仅注册 POST /api/upload；Java FileUploadController 可能有多接口 | router.go + Java FileUploadController | 需核对 |

## 8. 逐模块缺失概览

| 模块 | Java | 匹配 | 缺失 | 主要问题 |
|---|---:|---:|---:|---|
| analytics | 41 | 41 | 0 | 全量Generic/Handle占位，返回固定成功 |
| audit | 31 | 31 | 0 | handler存在但多为固定响应/内存/占位 |
| bi | 51 | 51 | 0 | 全量Generic/Handle占位，返回固定成功 |
| category | 46 | 46 | 0 | 路径匹配但27条缺失能力+loop多余Method+部分501 |
| content | 30 | 30 | 0 | handler存在但多为固定响应/内存/占位 |
| core | 1011 | 1011 | 0 | 部分真实(宠物/商品/订单/预约)其余占位/空实现 |
| crm | 223 | 223 | 0 | 单Handle分发，业务未实现 |
| cs | 42 | 42 | 0 | handler存在但多为固定响应/内存/占位 |
| currency-i18n-region-operations | 57 | 57 | 0 | 全量Generic/Handle占位，返回固定成功 |
| erp | 281 | 281 | 0 | 全量Generic/Handle占位，返回固定成功 |
| exception | 32 | 32 | 0 | handler存在但多为固定响应/内存/占位 |
| finance | 119 | 119 | 0 | 多数Generic占位 |
| his | 125 | 125 | 0 | 全量Generic/Handle占位，返回固定成功 |
| marketing | 13 | 13 | 0 | handler存在但多为固定响应/内存/占位 |
| merchant | 36 | 36 | 0 | 全量Generic/Handle占位，返回固定成功 |
| monitor | 11 | 11 | 0 | 部分真实，仍需字段/错误码/边界核对 |
| oa | 81 | 81 | 0 | 单Handle分发，业务未实现 |
| open-api | 144 | 144 | 0 | 全量Generic/Handle占位，返回固定成功 |
| platform | 59 | 59 | 0 | handler存在但多为固定响应/内存/占位 |
| pms | 167 | 167 | 0 | 全量Generic/Handle占位，返回固定成功 |
| prediction | 8 | 8 | 0 | handler存在但多为固定响应/内存/占位 |
| promotion | 9 | 9 | 0 | handler存在但多为固定响应/内存/占位 |
| risk | 201 | 201 | 0 | 全量Generic/Handle占位，返回固定成功 |
| workflow | 32 | 32 | 0 | handler存在但多为固定响应/内存/占位 |

## 9. 建议优先级

1. 先修 P0：去掉 Generic/固定成功伪实现，改为明确 501/未实现或真实逻辑；否则无法通过“接口存在但行为错误”审计。
2. 统一响应结构与错误码（对齐 Java `R/Result` 字段、HTTP 状态码、分页结构）。
3. 补齐参数绑定/校验/默认值（DTO + binding + validator）。
4. 修复 category guarded loop 的 Method 冲突与鉴权缺失。
5. 按模块补真实 service/repository/model：core→security→monitor→category→orderhub→finance→...。
6. 为每个模块补契约测试（请求字段、响应字段、错误码、鉴权）。
