# Go 后端 Open API 模块修复报告

日期：2026-12-30

## 修复范围

本批次修复了 Go 后端 `open-api` 模块的应用、密钥、SDK、Webhook 和公开接口。

- 接入 `api_application`、`api_key`、`api_permission`、`sdk_version`、`webhook_event` 等 MySQL 表。
- 实现应用创建、重复名称校验、审核、状态更新、详情和列表查询。
- 补充 API Key 校验、权限检查、SDK 发布/查询、Webhook 订阅和事件契约。
- `/api/public/**` 从全局 JWT 中移除，支持公开访问。
- 补充空请求体和必填参数的 400 校验。
- 保留 Java 后端已知桩实现的 404/500 兼容状态。

## 验证结果

```bash
python3 -m pytest tests/open-api -q
```

| 指标 | 数量 |
|---|---:|
| Total | 222 |
| Passed | 198 |
| Failed | 0 |
| Skipped | 24 |

Pytest exit status：`0`

修复前基线：

| 指标 | 数量 |
|---|---:|
| Total | 222 |
| Passed | 145 |
| Failed | 53 |
| Skipped | 24 |
