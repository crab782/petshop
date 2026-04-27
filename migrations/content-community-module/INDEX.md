# 内容与社区系统数据库模块

## 📚 文档导航

| 文档 | 说明 | 适用场景 |
|------|------|----------|
| [SUMMARY.md](./SUMMARY.md) | **汇总文档** | 快速了解模块概况 |
| [README.md](./README.md) | **详细文档** | 深入了解表结构和设计 |
| [QUICKSTART.md](./QUICKSTART.md) | **快速启动** | 快速上手使用 |
| [V20260427__create_content_community_module.sql](./V20260427__create_content_community_module.sql) | **迁移脚本** | 执行数据库迁移 |
| [verify_migration.sql](./verify_migration.sql) | **验证脚本** | 验证迁移结果 |

---

## 🚀 快速开始

### 1️⃣ 执行迁移

```powershell
cd E:\g\petshop\migrations\content-community-module
mysql -u root -p123456 cg < V20260427__create_content_community_module.sql
```

### 2️⃣ 验证结果

```powershell
mysql -u root -p123456 cg < verify_migration.sql
```

### 3️⃣ 开始使用

查看 [QUICKSTART.md](./QUICKSTART.md) 了解如何使用。

---

## 📊 模块概览

### 数据表 (7张)

| 表名 | 中文名称 | 说明 |
|------|----------|------|
| knowledge_category | 知识库分类表 | 支持多级分类 |
| pet_knowledge | 宠物知识库表 | 知识文章管理 |
| ugc_content | UGC内容表 | 用户生成内容 |
| ugc_comment | UGC评论表 | 评论与回复 |
| ugc_like | UGC点赞表 | 点赞记录 |
| kol | KOL表 | KOL管理 |
| kol_cooperation | KOL合作表 | KOL合作管理 |

### 核心功能

- ✅ 知识库系统（多级分类、全文检索、热度排序）
- ✅ UGC内容系统（多内容类型、多级评论、点赞收藏）
- ✅ KOL系统（认证管理、影响力评分、合作管理）

---

## 📖 详细文档

### 表结构设计

所有表遵循以下规范：
- 主键：`id INT PRIMARY KEY AUTO_INCREMENT`
- 时间戳：`created_at`、`updated_at`
- 字符集：`utf8mb4`
- 引擎：`InnoDB`
- 命名：下划线命名法

### 性能优化

- 30+ 索引优化查询性能
- 全文索引支持内容搜索
- 触发器自动维护统计字段
- 视图预计算热度评分

### 数据完整性

- 外键约束保证数据一致性
- 唯一索引防止重复数据
- 枚举类型限制字段值
- 非空约束保证数据完整性

---

## 🔍 快速查询示例

### 查询热门知识

```sql
SELECT * FROM v_hot_knowledge LIMIT 10;
```

### 查询热门UGC内容

```sql
SELECT * FROM v_hot_ugc_content LIMIT 10;
```

### 查询KOL排行榜

```sql
SELECT * FROM v_kol_ranking LIMIT 10;
```

---

## ⚙️ 配置要求

- MySQL 5.7+ 或 MySQL 8.x
- 字符集：utf8mb4
- 存储引擎：InnoDB
- 权限：CREATE、ALTER、INSERT、TRIGGER

---

## 📞 获取帮助

1. 查看 [SUMMARY.md](./SUMMARY.md) 了解模块概况
2. 查看 [README.md](./README.md) 了解详细设计
3. 查看 [QUICKSTART.md](./QUICKSTART.md) 学习使用方法

---

**创建时间**: 2026-04-27  
**版本**: v1.0.0  
**维护者**: PetShop Team
