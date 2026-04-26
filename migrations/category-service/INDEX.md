# 类目与服务目录管理系统 - 文档导航

## 📚 文档索引

本文档中心提供类目与服务目录管理系统的完整文档，请根据您的角色和需求选择相应的文档阅读。

## 快速导航

### 🚀 新手入门（推荐顺序）

1. **[SUMMARY.md](./SUMMARY.md)** - 📊 实施总结
   - 适合人群：项目经理、技术负责人
   - 阅读时间：10 分钟
   - 内容：项目概述、实施内容、验证结果、后续规划

2. **[QUICKSTART.md](./QUICKSTART.md)** - ⚡ 快速开始指南
   - 适合人群：开发人员、实施人员
   - 阅读时间：15 分钟
   - 内容：快速部署、常用操作、业务场景、开发指南

3. **[README.md](./README.md)** - 📖 使用说明
   - 适合人群：所有用户
   - 阅读时间：20 分钟
   - 内容：系统概述、执行方式、表结构说明、扩展说明

### 📖 深入理解

4. **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)** - 🗄️ 表结构详细说明
   - 适合人群：数据库管理员、后端开发人员
   - 阅读时间：30 分钟
   - 内容：ER 图、详细表结构、索引设计、性能优化

### 🔧 技术文档

5. **SQL 脚本文件**
   - **[001_create_category_tables.sql](./001_create_category_tables.sql)** - 表结构创建脚本
   - **[002_init_category_data.sql](./002_init_category_data.sql)** - 初始化数据脚本
   - **[run_migrations.sql](./run_migrations.sql)** - 主迁移脚本
   - **[verify_migrations.sql](./002_init_category_data.sql)** - 数据验证脚本

## 按角色选择文档

### 👨‍💼 项目经理

- [SUMMARY.md](./SUMMARY.md) - 了解项目全貌
- [README.md](./README.md) - 了解系统功能

### 👨‍💻 开发人员

- [QUICKSTART.md](./QUICKSTART.md) - 快速上手开发
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - 深入理解表结构
- SQL 脚本 - 了解数据模型

### 🗄️ DBA

- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - 详细表结构设计
- [001_create_category_tables.sql](./001_create_category_tables.sql) - 表结构定义
- [verify_migrations.sql](./verify_migrations.sql) - 验证脚本

### 🧪 测试人员

- [QUICKSTART.md](./QUICKSTART.md) - 业务场景
- [verify_migrations.sql](./verify_migrations.sql) - 数据验证
- [README.md](./README.md) - 系统说明

### 📝 实施人员

- [QUICKSTART.md](./QUICKSTART.md) - 部署指南
- [README.md](./README.md) - 使用说明

## 文档结构

```
migrations/category-service/
├── INDEX.md                          # 📍 本文档（导航索引）
├── SUMMARY.md                        # 📊 实施总结
├── README.md                         # 📖 使用说明
├── QUICKSTART.md                     # ⚡ 快速开始
├── DATABASE_SCHEMA.md                # 🗄️ 表结构详解
│
├── 001_create_category_tables.sql    # 📝 表结构创建脚本
├── 002_init_category_data.sql        # 📝 初始化数据脚本
├── run_migrations.sql                # 📝 主迁移脚本
└── verify_migrations.sql             # 📝 数据验证脚本
```

## 快速查找

### 我想...

#### 部署系统
- 📖 阅读：[QUICKSTART.md](./QUICKSTART.md) - 快速开始指南
- 🔧 执行：`Get-Content run_migrations.sql | mysql -u root -p`
- ✅ 验证：`Get-Content verify_migrations.sql | mysql -u root -p`

#### 了解表结构
- 📖 阅读：[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- 🔍 查看：[001_create_category_tables.sql](./001_create_category_tables.sql)

#### 查看初始化数据
- 📖 阅读：[README.md](./README.md) - 初始化数据详情
- 🔍 查看：[002_init_category_data.sql](./002_init_category_data.sql)

#### 开发新功能
- 📖 阅读：[QUICKSTART.md](./QUICKSTART.md) - 开发指南
- 📖 阅读：[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - 扩展性设计

#### 了解项目进度
- 📖 阅读：[SUMMARY.md](./SUMMARY.md) - 实施总结
- 📖 阅读：[SUMMARY.md](./SUMMARY.md) - 后续开发建议

#### 查询 SQL 示例
- 📖 阅读：[QUICKSTART.md](./QUICKSTART.md) - 常用 SQL 操作
- 📖 阅读：[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - 示例数据

## 关键数据

### 数据库表（7 张）

| 表名 | 说明 | 记录数 |
|------|------|--------|
| service_category | 服务类目表 | 6 |
| product_category | 商品类目表 | 7 |
| category_access_rule | 类目准入规则表 | 8 |
| category_attribute | 类目属性表 | 16 |
| service_template | 服务模板表 | 8 |
| service_template_item | 模板服务项表 | 15 |
| category_operation_log | 类目操作日志表 | 0 |

### 类目体系

**服务一级类目（6 个）**：美容、医疗、训练、寄养、殡葬、其他

**商品一级类目（7 个）**：食品、药品、活体、智能设备、洗护用品、玩具用品、其他

## 常用命令速查

### 执行迁移

```powershell
# 方式一：一键执行（推荐）
Get-Content migrations/category-service/run_migrations.sql | mysql -u root -p

# 方式二：分步执行
Get-Content migrations/category-service/001_create_category_tables.sql | mysql -u root -p
Get-Content migrations/category-service/002_init_category_data.sql | mysql -u root -p
```

### 验证数据

```powershell
Get-Content migrations/category-service/verify_migrations.sql | mysql -u root -p
```

### 查看表结构

```sql
-- 查看服务类目
DESC service_category;

-- 查看商品类目
DESC product_category;

-- 查看准入规则
DESC category_access_rule;

-- 查看类目属性
DESC category_attribute;

-- 查看服务模板
DESC service_template;

-- 查看模板服务项
DESC service_template_item;

-- 查看操作日志
DESC category_operation_log;
```

### 查询数据

```sql
-- 查询服务一级类目
SELECT id, name, description FROM service_category WHERE level = 1 ORDER BY sort_order;

-- 查询商品一级类目
SELECT id, name, description FROM product_category WHERE level = 1 ORDER BY sort_order;

-- 查询所有准入规则
SELECT * FROM category_access_rule ORDER BY category_id, sort_order;

-- 查询所有类目属性
SELECT * FROM category_attribute ORDER BY category_id, sort_order;

-- 查询服务模板
SELECT template_name, base_price, base_duration FROM service_template ORDER BY id;
```

## 外部链接

- [项目规则](../../.trae/rules/project_rules.md) - 项目开发规范
- [数据库配置](../../.trae/rules/project_rules.md#数据库配置) - 数据库连接信息
- [常用操作](../../.trae/rules/project_rules.md#常用操作) - 创建实体和 API

## 更新日志

### v1.0.0 (2026-04-26)

- ✅ 完成数据库表设计（7 张表）
- ✅ 完成初始化数据插入（61 条记录）
- ✅ 完成迁移脚本开发
- ✅ 完成验证脚本开发
- ✅ 完成文档编写（5 个文档）
- ✅ 通过数据验证

## 联系方式

如有问题，请参考相应文档或联系技术团队。

---

**最后更新**：2026-04-26  
**维护者**：技术团队  
**版本**：v1.0.0
