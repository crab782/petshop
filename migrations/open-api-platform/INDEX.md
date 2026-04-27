# 开放API平台数据库迁移文件索引

## 文件列表

| 文件名 | 类型 | 说明 |
|--------|------|------|
| [V20260427__create_open_api_platform_tables.sql](../V20260427__create_open_api_platform_tables.sql) | SQL | 主迁移脚本，创建7张表和初始数据 |
| [README.md](./README.md) | 文档 | 详细的表结构说明文档 |
| [QUICKSTART.md](./QUICKSTART.md) | 文档 | 快速部署指南 |
| [deploy.bat](./deploy.bat) | 脚本 | Windows批处理部署脚本 |
| [verify.sql](./verify.sql) | SQL | 验证脚本，检查表结构和数据 |
| [INDEX.md](./INDEX.md) | 文档 | 本文件，目录索引 |

## 快速导航

### 1. 查看表结构
- [表结构概览](./README.md#表结构概览)
- [api_application 表](./README.md#1-api_applicationapi应用表)
- [api_key 表](./README.md#2-api_keyapi密钥表)
- [api_permission 表](./README.md#3-api_permissionapi权限表)
- [webhook_subscription 表](./README.md#4-webhook_subscriptionwebhook订阅表)
- [webhook_event 表](./README.md#5-webhook_eventwebhook事件表)
- [webhook_log 表](./README.md#6-webhook_logwebhook日志表)
- [sdk_version 表](./README.md#7-sdk_versionsdk版本表)

### 2. 部署相关
- [部署步骤](./QUICKSTART.md#部署步骤)
- [验证部署](./QUICKSTART.md#验证部署)
- [回滚脚本](./QUICKSTART.md#回滚脚本)
- [常见问题](./QUICKSTART.md#常见问题)

### 3. 技术文档
- [表关系说明](./README.md#表关系说明)
- [数据安全建议](./README.md#数据安全建议)
- [性能优化建议](./README.md#性能优化建议)

## 表统计信息

| 表名 | 字段数 | 索引数 | 外键数 | 初始数据 |
|------|--------|--------|--------|----------|
| api_application | 24 | 6 | 2 | 0 |
| api_key | 17 | 5 | 1 | 0 |
| api_permission | 12 | 5 | 0 | 40+ |
| webhook_subscription | 17 | 5 | 1 | 0 |
| webhook_event | 16 | 6 | 1 | 0 |
| webhook_log | 15 | 4 | 2 | 0 |
| sdk_version | 19 | 5 | 0 | 5 |

## 使用流程

```
1. 阅读 README.md 了解表结构
   ↓
2. 阅读 QUICKSTART.md 了解部署步骤
   ↓
3. 执行 deploy.bat 或手动执行 SQL 脚本
   ↓
4. 执行 verify.sql 验证部署结果
   ↓
5. 开始开发实体类和业务逻辑
```

## 版本信息

- **版本**: 1.0.0
- **创建日期**: 2026-04-27
- **作者**: PetShop Team
- **数据库版本**: MySQL 8.0+
- **字符集**: utf8mb4

## 相关链接

- [项目规则文档](../../.trae/rules/project_rules.md)
- [数据库迁移目录](../)
- [实体类目录](../../src/main/java/com/petshop/entity/)

## 更新日志

### v1.0.0 (2026-04-27)
- 初始版本
- 创建7张核心表
- 添加40+条API权限数据
- 添加5个SDK版本数据
- 完善文档和部署脚本
