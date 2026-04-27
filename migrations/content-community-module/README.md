# 内容与社区系统数据库模块

## 概述

本模块为宠物服务平台提供完整的内容与社区功能，包括宠物知识库、UGC内容管理、评论互动、KOL管理等核心功能。

## 数据库表结构

### 1. knowledge_category (知识库分类表)

知识库分类管理，支持多级分类结构。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| name | VARCHAR(100) | 分类名称 |
| parent_id | INT | 父分类 ID |
| icon | VARCHAR(255) | 分类图标 |
| description | TEXT | 分类描述 |
| sort_order | INT | 排序序号 |
| status | ENUM | 状态：active/inactive |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

**索引**：
- idx_parent_id：父分类索引
- idx_status：状态索引
- idx_sort_order：排序索引

---

### 2. pet_knowledge (宠物知识库表)

存储宠物相关知识文章，支持多种作者类型。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| category_id | INT | 分类 ID |
| title | VARCHAR(255) | 知识标题 |
| content | TEXT | 知识内容 |
| cover_image | VARCHAR(255) | 封面图片 |
| author_type | ENUM | 作者类型：platform/merchant/kol/user |
| author_id | INT | 作者 ID |
| author_name | VARCHAR(100) | 作者名称 |
| tags | JSON | 标签列表 |
| view_count | INT | 浏览次数 |
| like_count | INT | 点赞次数 |
| collect_count | INT | 收藏次数 |
| share_count | INT | 分享次数 |
| comment_count | INT | 评论次数 |
| status | ENUM | 状态：draft/pending/published/rejected/offline |
| publish_at | TIMESTAMP | 发布时间 |
| is_top | BOOLEAN | 是否置顶 |
| is_recommend | BOOLEAN | 是否推荐 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

**索引**：
- idx_category_id：分类索引
- idx_author_type：作者类型索引
- idx_author_id：作者 ID 索引
- idx_status：状态索引
- idx_publish_at：发布时间索引
- idx_is_top：置顶索引
- idx_is_recommend：推荐索引
- idx_view_count：浏览次数索引
- idx_like_count：点赞次数索引
- ft_title_content：标题内容全文索引

---

### 3. ugc_content (UGC内容表)

用户生成内容管理，支持多种内容类型。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| user_id | INT | 用户 ID |
| content_type | ENUM | 内容类型：post/video/image/article |
| title | VARCHAR(255) | 内容标题 |
| content | TEXT | 内容正文 |
| media_urls | JSON | 媒体资源 URL 列表 |
| cover_image | VARCHAR(255) | 封面图片 |
| pet_ids | JSON | 关联宠物 ID 列表 |
| tags | JSON | 标签列表 |
| topic_id | INT | 话题 ID |
| location | VARCHAR(255) | 发布位置 |
| view_count | INT | 浏览次数 |
| like_count | INT | 点赞次数 |
| comment_count | INT | 评论次数 |
| share_count | INT | 分享次数 |
| collect_count | INT | 收藏次数 |
| status | ENUM | 状态：draft/pending/published/rejected/deleted/hidden |
| reject_reason | TEXT | 拒绝原因 |
| publish_at | TIMESTAMP | 发布时间 |
| is_top | BOOLEAN | 是否置顶 |
| is_hot | BOOLEAN | 是否热门 |
| is_recommend | BOOLEAN | 是否推荐 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

**索引**：
- idx_user_id：用户索引
- idx_content_type：内容类型索引
- idx_topic_id：话题索引
- idx_status：状态索引
- idx_publish_at：发布时间索引
- idx_is_top：置顶索引
- idx_is_hot：热门索引
- idx_is_recommend：推荐索引
- idx_view_count：浏览次数索引
- idx_like_count：点赞次数索引
- idx_created_at：创建时间索引
- ft_title_content：标题内容全文索引

---

### 4. ugc_comment (UGC评论表)

评论管理，支持多级评论和回复。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| content_id | INT | UGC内容 ID |
| user_id | INT | 评论用户 ID |
| parent_id | INT | 父评论 ID |
| reply_to_user_id | INT | 回复的用户 ID |
| content | TEXT | 评论内容 |
| like_count | INT | 点赞次数 |
| status | ENUM | 状态：normal/hidden/deleted |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

**索引**：
- idx_content_id：内容索引
- idx_user_id：用户索引
- idx_parent_id：父评论索引
- idx_reply_to_user_id：回复用户索引
- idx_status：状态索引
- idx_created_at：创建时间索引

---

### 5. ugc_like (UGC点赞表)

点赞记录管理，支持多种目标类型。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| user_id | INT | 用户 ID |
| target_type | ENUM | 目标类型：content/comment/knowledge |
| target_id | INT | 目标 ID |
| created_at | TIMESTAMP | 创建时间 |

**索引**：
- uk_user_target：用户目标唯一索引
- idx_user_id：用户索引
- idx_target_type：目标类型索引
- idx_target_id：目标索引
- idx_created_at：创建时间索引

---

### 6. kol (KOL表)

关键意见领袖管理。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| user_id | INT | 关联用户 ID |
| nickname | VARCHAR(100) | KOL昵称 |
| avatar | VARCHAR(255) | 头像 |
| bio | TEXT | 个人简介 |
| specialty | VARCHAR(255) | 专业领域 |
| follower_count | INT | 粉丝数 |
| following_count | INT | 关注数 |
| content_count | INT | 内容数 |
| total_like_count | INT | 总点赞数 |
| total_view_count | INT | 总浏览数 |
| verification_status | ENUM | 认证状态：unverified/pending/verified/rejected |
| verification_info | JSON | 认证信息 |
| verification_at | TIMESTAMP | 认证时间 |
| level | INT | KOL等级 |
| score | DECIMAL(10,2) | 影响力评分 |
| status | ENUM | 状态：active/inactive/banned |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

**索引**：
- idx_user_id：用户索引
- idx_nickname：昵称索引
- idx_specialty：专业领域索引
- idx_follower_count：粉丝数索引
- idx_verification_status：认证状态索引
- idx_level：等级索引
- idx_score：评分索引
- idx_status：状态索引

---

### 7. kol_cooperation (KOL合作表)

KOL合作管理。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| kol_id | INT | KOL ID |
| merchant_id | INT | 商家 ID |
| cooperation_type | ENUM | 合作类型：promotion/endorsement/content_creation/live_stream/event |
| title | VARCHAR(255) | 合作标题 |
| description | TEXT | 合作描述 |
| requirements | TEXT | 合作要求 |
| budget | DECIMAL(12,2) | 预算金额 |
| actual_cost | DECIMAL(12,2) | 实际费用 |
| start_date | DATE | 开始日期 |
| end_date | DATE | 结束日期 |
| status | ENUM | 状态：pending/negotiating/confirmed/in_progress/completed/cancelled |
| content_urls | JSON | 产出内容 URL 列表 |
| performance_data | JSON | 效果数据 |
| rating | INT | 评分（1-5星） |
| review | TEXT | 评价内容 |
| reviewer_id | INT | 评价人 ID |
| reviewed_at | TIMESTAMP | 评价时间 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

**索引**：
- idx_kol_id：KOL索引
- idx_merchant_id：商家索引
- idx_cooperation_type：合作类型索引
- idx_status：状态索引
- idx_start_date：开始日期索引
- idx_end_date：结束日期索引
- idx_rating：评分索引
- idx_created_at：创建时间索引

---

## 视图

### 1. v_hot_knowledge (热门知识视图)

展示热门知识文章，按热度评分排序。

热度计算公式：
```
hot_score = view_count + like_count * 5 + collect_count * 10 + share_count * 8 + comment_count * 3
```

### 2. v_hot_ugc_content (热门UGC内容视图)

展示热门UGC内容，按热度评分排序。

热度计算公式：
```
hot_score = view_count + like_count * 5 + comment_count * 3 + share_count * 8 + collect_count * 10
```

### 3. v_kol_ranking (KOL排行榜视图)

展示KOL排行榜，按影响力评分排序。

影响力计算公式：
```
influence_score = follower_count * 0.3 + content_count * 10 + total_like_count * 0.1 + score * 100
```

---

## 存储过程

### 1. sp_update_knowledge_stats

更新知识库统计字段。

**参数**：
- p_knowledge_id：知识 ID

### 2. sp_update_ugc_content_stats

更新UGC内容统计字段。

**参数**：
- p_content_id：内容 ID

### 3. sp_update_comment_stats

更新评论统计字段。

**参数**：
- p_comment_id：评论 ID

### 4. sp_update_kol_stats

更新KOL统计字段。

**参数**：
- p_kol_id：KOL ID

---

## 触发器

### 1. tr_after_ugc_like_insert

点赞后自动更新相关统计。

### 2. tr_after_ugc_like_delete

取消点赞后自动更新相关统计。

### 3. tr_after_ugc_comment_insert

评论后自动更新内容统计。

### 4. tr_after_ugc_comment_delete

删除评论后自动更新内容统计。

---

## 初始数据

### 知识库分类

预置了以下一级分类：
1. 宠物健康
2. 宠物训练
3. 宠物饮食
4. 宠物美容
5. 宠物心理
6. 新手养宠

每个一级分类下预置了3个二级分类。

---

## 使用方法

### 执行迁移

```bash
mysql -u root -p cg < V20260427__create_content_community_module.sql
```

### 验证迁移

```bash
mysql -u root -p cg < verify_migration.sql
```

---

## 设计特点

1. **多级分类**：知识库支持多级分类结构，便于内容组织
2. **多作者类型**：知识库支持平台、商家、KOL、用户等多种作者类型
3. **多内容类型**：UGC支持帖子、视频、图片、文章等多种内容类型
4. **多级评论**：支持评论回复和嵌套评论
5. **热度算法**：通过加权算法计算内容热度
6. **影响力评分**：KOL影响力评分综合考虑多个维度
7. **自动统计**：通过触发器自动维护统计字段
8. **全文检索**：支持标题和内容的全文检索
9. **灵活标签**：使用JSON存储标签，便于扩展
10. **状态管理**：完善的状态流转机制

---

## 注意事项

1. 执行前确保数据库 `cg` 已存在
2. 确保已创建 `user`、`merchant` 等基础表
3. JSON字段需要MySQL 5.7+支持
4. 全文索引需要InnoDB引擎支持
5. 触发器会影响写入性能，可根据实际情况调整

---

## 扩展建议

1. 可添加 `knowledge_collect` 表实现知识收藏功能
2. 可添加 `ugc_topic` 表实现话题管理
3. 可添加 `kol_follower` 表实现KOL关注功能
4. 可添加 `content_report` 表实现内容举报功能
5. 可添加 `content_audit_log` 表实现审核日志

---

## 版本历史

- v1.0.0 (2026-04-27)：初始版本，创建7张核心表
