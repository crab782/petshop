# 内容与社区系统 - 快速启动指南

## 快速开始

### 1. 前置条件

确保以下条件已满足：
- MySQL 5.7+ 或 MySQL 8.x
- 数据库 `cg` 已创建
- 基础表 `user`、`merchant` 已存在
- 字符集设置为 `utf8mb4`

### 2. 执行迁移

#### Windows PowerShell

```powershell
# 进入迁移目录
cd E:\g\petshop\migrations\content-community-module

# 执行迁移脚本
mysql -u root -p123456 cg < V20260427__create_content_community_module.sql
```

#### Linux/Mac

```bash
# 进入迁移目录
cd /path/to/petshop/migrations/content-community-module

# 执行迁移脚本
mysql -u root -p cg < V20260427__create_content_community_module.sql
```

### 3. 验证迁移

```powershell
# 执行验证脚本
mysql -u root -p123456 cg < verify_migration.sql
```

### 4. 检查结果

验证脚本会检查以下内容：
- ✅ 7张数据表是否创建成功
- ✅ 所有索引是否创建成功
- ✅ 外键约束是否设置正确
- ✅ 3个视图是否创建成功
- ✅ 4个存储过程是否创建成功
- ✅ 4个触发器是否创建成功
- ✅ 初始分类数据是否插入成功

---

## 表结构概览

```
内容与社区系统
├── knowledge_category (知识库分类表)
│   └── 支持多级分类
├── pet_knowledge (宠物知识库表)
│   └── 支持多种作者类型
├── ugc_content (UGC内容表)
│   └── 支持多种内容类型
├── ugc_comment (UGC评论表)
│   └── 支持多级评论
├── ugc_like (UGC点赞表)
│   └── 支持多种目标类型
├── kol (KOL表)
│   └── KOL认证与管理
└── kol_cooperation (KOL合作表)
    └── KOL合作管理
```

---

## 核心功能

### 1. 知识库管理

```sql
-- 查询热门知识
SELECT * FROM v_hot_knowledge LIMIT 10;

-- 按分类查询知识
SELECT * FROM pet_knowledge 
WHERE category_id = 1 AND status = 'published'
ORDER BY publish_at DESC;

-- 搜索知识（全文检索）
SELECT * FROM pet_knowledge 
WHERE MATCH(title, content) AGAINST('宠物训练' IN NATURAL LANGUAGE MODE)
AND status = 'published';
```

### 2. UGC内容管理

```sql
-- 查询热门内容
SELECT * FROM v_hot_ugc_content LIMIT 10;

-- 按用户查询内容
SELECT * FROM ugc_content 
WHERE user_id = 1 AND status = 'published'
ORDER BY publish_at DESC;

-- 按内容类型查询
SELECT * FROM ugc_content 
WHERE content_type = 'video' AND status = 'published'
ORDER BY view_count DESC;
```

### 3. 评论管理

```sql
-- 查询内容的评论（一级评论）
SELECT * FROM ugc_comment 
WHERE content_id = 1 AND parent_id IS NULL AND status = 'normal'
ORDER BY created_at DESC;

-- 查询评论的回复
SELECT * FROM ugc_comment 
WHERE parent_id = 1 AND status = 'normal'
ORDER BY created_at ASC;
```

### 4. 点赞管理

```sql
-- 点赞内容
INSERT INTO ugc_like (user_id, target_type, target_id) 
VALUES (1, 'content', 1);

-- 取消点赞
DELETE FROM ugc_like 
WHERE user_id = 1 AND target_type = 'content' AND target_id = 1;

-- 检查是否已点赞
SELECT COUNT(*) > 0 FROM ugc_like 
WHERE user_id = 1 AND target_type = 'content' AND target_id = 1;
```

### 5. KOL管理

```sql
-- 查询KOL排行榜
SELECT * FROM v_kol_ranking LIMIT 10;

-- 查询已认证的KOL
SELECT * FROM kol 
WHERE verification_status = 'verified' AND status = 'active'
ORDER BY follower_count DESC;

-- 更新KOL统计
CALL sp_update_kol_stats(1);
```

### 6. KOL合作管理

```sql
-- 创建合作
INSERT INTO kol_cooperation (
  kol_id, merchant_id, cooperation_type, title, 
  description, budget, start_date, end_date
) VALUES (
  1, 1, 'promotion', '宠物用品推广合作',
  '推广宠物食品系列', 5000.00, '2026-05-01', '2026-05-31'
);

-- 查询KOL的合作记录
SELECT * FROM kol_cooperation 
WHERE kol_id = 1 
ORDER BY created_at DESC;
```

---

## 性能优化建议

### 1. 索引优化

```sql
-- 为高频查询添加复合索引
ALTER TABLE ugc_content ADD INDEX idx_status_publish_at (status, publish_at);
ALTER TABLE pet_knowledge ADD INDEX idx_category_status (category_id, status);
```

### 2. 分页优化

```sql
-- 使用覆盖索引优化分页
SELECT id, title, view_count, like_count
FROM ugc_content
WHERE status = 'published'
ORDER BY publish_at DESC
LIMIT 20 OFFSET 0;
```

### 3. 缓存策略

建议对以下数据进行缓存：
- 热门知识列表（缓存时间：5分钟）
- 热门UGC内容列表（缓存时间：5分钟）
- KOL排行榜（缓存时间：10分钟）
- 分类列表（缓存时间：30分钟）

---

## 常见问题

### Q1: 迁移脚本执行失败

**原因**：基础表不存在或字符集不正确

**解决方案**：
```sql
-- 检查数据库字符集
SHOW CREATE DATABASE cg;

-- 检查基础表是否存在
SHOW TABLES LIKE 'user';
SHOW TABLES LIKE 'merchant';
```

### Q2: 触发器创建失败

**原因**：MySQL版本过低或权限不足

**解决方案**：
```sql
-- 检查MySQL版本
SELECT VERSION();

-- 检查触发器权限
SHOW GRANTS;
```

### Q3: 全文索引不工作

**原因**：InnoDB全文索引需要特定配置

**解决方案**：
```sql
-- 检查全文索引配置
SHOW VARIABLES LIKE 'ft%';

-- 重建全文索引
ALTER TABLE pet_knowledge DROP INDEX ft_title_content;
ALTER TABLE pet_knowledge ADD FULLTEXT INDEX ft_title_content (title, content);
```

### Q4: JSON字段查询慢

**原因**：JSON字段无法使用索引

**解决方案**：
```sql
-- 为JSON字段创建虚拟列和索引
ALTER TABLE ugc_content 
ADD COLUMN tag_count INT 
GENERATED ALWAYS AS (JSON_LENGTH(tags)) STORED;

ALTER TABLE ugc_content ADD INDEX idx_tag_count (tag_count);
```

---

## 下一步

1. 根据业务需求调整热度算法权重
2. 配置内容审核流程
3. 实现KOL认证流程
4. 添加内容推荐算法
5. 集成消息通知系统

---

## 技术支持

如有问题，请查看：
- [README.md](./README.md) - 详细文档
- [V20260427__create_content_community_module.sql](./V20260427__create_content_community_module.sql) - 迁移脚本
- [verify_migration.sql](./verify_migration.sql) - 验证脚本
