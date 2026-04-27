# 平台员工OA系统增强 - 工单管理与知识库模块

## 概述

本迁移脚本为平台员工OA系统增加了工单管理和知识库管理功能，包含完整的工单生命周期管理和知识库文档管理能力。

## 迁移脚本信息

- **文件路径**: `e:\g\petshop\migrations\V20260427__create_work_order_knowledge_base.sql`
- **创建时间**: 2026-04-27
- **数据库版本**: MySQL 8.x
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci

## 表结构说明

### 1. work_order_type（工单类型表）

**功能**: 定义工单的分类类型，支持多级分类

**主要字段**:
- `id`: 工单类型ID（主键）
- `type_name`: 类型名称
- `type_code`: 类型编码（唯一标识）
- `parent_id`: 父类型ID（支持多级分类）
- `type_path`: 类型路径（如：1/5/12/）
- `level`: 类型层级
- `default_priority`: 默认优先级（low/normal/high/urgent）
- `default_sla_hours`: 默认SLA时限（小时）
- `auto_assign`: 是否自动分配
- `assign_rule`: 分配规则（round_robin/least_load/specified）
- `need_approval`: 是否需要审批
- `template_content`: 工单模板内容（JSON格式）
- `custom_fields`: 自定义字段配置（JSON格式）
- `status`: 状态（enabled/disabled）

**索引**:
- `uk_type_code`: 类型编码唯一索引
- `idx_parent_id`: 父类型ID索引
- `idx_type_path`: 类型路径索引
- `idx_status`: 状态索引

**初始数据**: 包含技术支持、服务请求、投诉建议等9种工单类型

---

### 2. work_order（工单表）

**功能**: 记录工单的基本信息和处理状态

**主要字段**:
- `id`: 工单ID（主键）
- `order_no`: 工单编号（格式：WO202604270001）
- `type_id`: 工单类型ID
- `title`: 工单标题
- `description`: 工单描述
- `source`: 工单来源（web/app/phone/email/wechat/internal）
- `priority`: 优先级（low/normal/high/urgent）
- `status`: 工单状态（pending/assigned/processing/pending_approval/resolved/closed/reopened/cancelled）
- `creator_id`: 创建人ID
- `assignee_id`: 当前处理人ID
- `sla_hours`: SLA时限（小时）
- `sla_deadline`: SLA截止时间
- `is_sla_breach`: 是否SLA违规
- `first_response_time`: 首次响应时间
- `resolve_time`: 解决时间
- `close_time`: 关闭时间
- `reopen_times`: 重开次数
- `satisfaction_rating`: 满意度评分（1-5分）
- `attachments`: 附件列表（JSON数组）
- `form_data`: 表单数据（JSON格式）
- `related_order_id`: 关联工单ID

**索引**:
- `uk_order_no`: 工单编号唯一索引
- `idx_type_id`: 工单类型ID索引
- `idx_status`: 状态索引
- `idx_priority`: 优先级索引
- `idx_creator_id`: 创建人ID索引
- `idx_assignee_id`: 处理人ID索引
- `idx_sla_deadline`: SLA截止时间索引
- `idx_is_sla_breach`: SLA违规索引

**外键约束**:
- `fk_work_order_type`: 关联工单类型表

---

### 3. work_order_log（工单处理记录表）

**功能**: 记录工单的处理过程和操作日志

**主要字段**:
- `id`: 日志ID（主键）
- `order_id`: 工单ID
- `log_type`: 日志类型（create/assign/transfer/status/priority/comment/attachment/resolve/close/reopen/cancel/satisfaction）
- `operator_id`: 操作人ID
- `action`: 操作动作
- `old_value`: 旧值（JSON格式）
- `new_value`: 新值（JSON格式）
- `content`: 日志内容
- `comment`: 评论内容
- `from_assignee_id`: 原处理人ID
- `to_assignee_id`: 新处理人ID
- `from_status`: 原状态
- `to_status`: 新状态
- `time_spent`: 花费时间（小时）
- `is_internal`: 是否内部备注

**索引**:
- `idx_order_id`: 工单ID索引
- `idx_log_type`: 日志类型索引
- `idx_operator_id`: 操作人ID索引
- `idx_created_at`: 创建时间索引

**外键约束**:
- `fk_work_order_log_order`: 关联工单表（级联删除）

---

### 4. knowledge_category（知识库分类表）

**功能**: 管理知识库的分类结构，支持多级分类

**主要字段**:
- `id`: 分类ID（主键）
- `category_name`: 分类名称
- `category_code`: 分类编码
- `parent_id`: 父分类ID
- `category_path`: 分类路径
- `level`: 分类层级
- `article_count`: 文章数量统计
- `view_count`: 浏览次数统计
- `status`: 状态（enabled/disabled）
- `allow_publish`: 是否允许发布文章
- `need_approval`: 是否需要审核
- `default_security_level`: 默认安全级别（public/internal/confidential）

**索引**:
- `idx_parent_id`: 父分类ID索引
- `idx_category_path`: 分类路径索引
- `idx_status`: 状态索引

**初始数据**: 包含技术文档、常见问题、规章制度、培训资料等13个分类

---

### 5. knowledge_tag（知识库标签表）

**功能**: 管理知识库文章的标签

**主要字段**:
- `id`: 标签ID（主键）
- `tag_name`: 标签名称
- `tag_code`: 标签编码
- `tag_color`: 标签颜色（十六进制）
- `article_count`: 关联文章数量
- `is_hot`: 是否热门标签
- `is_recommend`: 是否推荐标签
- `status`: 状态（enabled/disabled）

**索引**:
- `uk_tag_name`: 标签名称唯一索引
- `idx_is_hot`: 热门标签索引
- `idx_is_recommend`: 推荐标签索引

**初始数据**: 包含系统操作、常见问题、技术支持等10个标签

---

### 6. knowledge_base（知识库表）

**功能**: 管理知识库文章的基本信息

**主要字段**:
- `id`: 文章ID（主键）
- `article_no`: 文章编号（格式：KB202604270001）
- `title`: 文章标题
- `summary`: 文章摘要
- `content`: 文章内容（支持HTML/Markdown/Text）
- `content_type`: 内容格式（html/markdown/text）
- `category_id`: 分类ID
- `article_type`: 文章类型（article/faq/tutorial/policy/template/other）
- `keyword`: 关键字
- `author_id`: 作者ID
- `security_level`: 安全级别（public/internal/confidential）
- `read_permission`: 阅读权限（all/specified_departments/specified_persons）
- `status`: 文章状态（draft/pending_approval/published/rejected/archived/deleted）
- `publish_time`: 发布时间
- `version`: 版本号
- `view_count`: 浏览次数
- `like_count`: 点赞次数
- `collect_count`: 收藏次数
- `avg_rating`: 平均评分（1-5分）
- `is_featured`: 是否推荐
- `is_top`: 是否置顶
- `is_hot`: 是否热门
- `related_work_order_type_ids`: 关联工单类型ID集合（JSON数组）

**索引**:
- `uk_article_no`: 文章编号唯一索引
- `idx_category_id`: 分类ID索引
- `idx_author_id`: 作者ID索引
- `idx_status`: 状态索引
- `idx_view_count`: 浏览次数索引
- `idx_avg_rating`: 平均评分索引
- `ft_title_content`: 全文索引（标题和内容）

**外键约束**:
- `fk_knowledge_category`: 关联知识库分类表

---

### 7. knowledge_article_tag（知识库文章标签关联表）

**功能**: 管理文章与标签的多对多关系

**主要字段**:
- `id`: 关联ID（主键）
- `article_id`: 文章ID
- `tag_id`: 标签ID

**索引**:
- `uk_article_tag`: 文章标签唯一索引
- `idx_article_id`: 文章ID索引
- `idx_tag_id`: 标签ID索引

**外键约束**:
- `fk_article_tag_article`: 关联知识库表（级联删除）
- `fk_article_tag_tag`: 关联知识库标签表（级联删除）

---

### 8. knowledge_article_log（知识库文章操作日志表）

**功能**: 记录文章的操作日志

**主要字段**:
- `id`: 日志ID（主键）
- `article_id`: 文章ID
- `log_type`: 日志类型（create/edit/publish/archive/delete/view/like/collect/comment/download/share/rate）
- `operator_id`: 操作人ID
- `rating`: 评分（1-5分）
- `comment`: 评论内容

**索引**:
- `idx_article_id`: 文章ID索引
- `idx_log_type`: 日志类型索引
- `idx_operator_id`: 操作人ID索引

**外键约束**:
- `fk_article_log_article`: 关联知识库表（级联删除）

---

### 9. knowledge_article_collection（知识库文章收藏表）

**功能**: 记录用户收藏的文章

**主要字段**:
- `id`: 收藏ID（主键）
- `article_id`: 文章ID
- `user_id`: 用户ID
- `collection_folder`: 收藏夹名称
- `is_deleted`: 是否已删除（软删除）

**索引**:
- `uk_article_user`: 文章用户唯一索引
- `idx_user_id`: 用户ID索引

**外键约束**:
- `fk_collection_article`: 关联知识库表（级联删除）

---

## 视图说明

### 1. v_work_order_stats（工单统计视图）

**功能**: 统计各类型工单的数量、状态分布、SLA违规情况、平均处理时长等

**字段**:
- `type_id`: 工单类型ID
- `type_name`: 工单类型名称
- `total_count`: 总数量
- `pending_count`: 待分配数量
- `assigned_count`: 已分配数量
- `processing_count`: 处理中数量
- `resolved_count`: 已解决数量
- `closed_count`: 已关闭数量
- `reopened_count`: 已重开数量
- `sla_breach_count`: SLA违规数量
- `avg_resolve_hours`: 平均解决时长
- `avg_first_response_hours`: 平均首次响应时长
- `avg_satisfaction_rating`: 平均满意度评分

---

### 2. v_knowledge_stats（知识库统计视图）

**功能**: 统计各分类的文章数量、状态分布、浏览量、点赞量等

**字段**:
- `category_id`: 分类ID
- `category_name`: 分类名称
- `total_count`: 总文章数
- `published_count`: 已发布文章数
- `draft_count`: 草稿文章数
- `pending_approval_count`: 待审核文章数
- `total_view_count`: 总浏览量
- `total_like_count`: 总点赞量
- `total_collect_count`: 总收藏量
- `avg_rating`: 平均评分

---

### 3. v_hot_knowledge_articles（热门知识库文章视图）

**功能**: 展示前100篇热门文章

**字段**:
- `id`: 文章ID
- `article_no`: 文章编号
- `title`: 文章标题
- `category_name`: 分类名称
- `author_name`: 作者姓名
- `view_count`: 浏览次数
- `like_count`: 点赞次数
- `collect_count`: 收藏次数
- `avg_rating`: 平均评分
- `publish_time`: 发布时间

---

## 业务流程说明

### 工单处理流程

1. **创建工单**: 用户提交工单，系统自动生成工单编号
2. **分配工单**: 根据工单类型配置自动分配或手动分配处理人
3. **处理工单**: 处理人处理工单，更新状态和进度
4. **解决工单**: 工单处理完成，标记为已解决
5. **关闭工单**: 工单确认无误后关闭
6. **满意度评价**: 用户对工单处理进行满意度评价
7. **重开工单**: 如问题未解决，可重开工单

### 知识库管理流程

1. **创建文章**: 作者创建知识库文章
2. **提交审核**: 如分类需要审核，提交审核
3. **审核文章**: 审核人审核文章内容
4. **发布文章**: 审核通过后发布文章
5. **用户互动**: 用户浏览、点赞、收藏、评论文章
6. **版本管理**: 文章支持版本管理，可查看历史版本
7. **归档删除**: 过期文章可归档或删除

---

## 使用说明

### 执行迁移脚本

```sql
-- 方式1：直接执行SQL文件
mysql -u root -p cg < e:\g\petshop\migrations\V20260427__create_work_order_knowledge_base.sql

-- 方式2：在MySQL客户端中执行
USE cg;
SOURCE e:/g/petshop/migrations/V20260427__create_work_order_knowledge_base.sql;
```

### 验证迁移结果

```sql
-- 查看创建的表
SHOW TABLES LIKE 'work_order%';
SHOW TABLES LIKE 'knowledge%';

-- 查看表结构
DESC work_order_type;
DESC work_order;
DESC work_order_log;
DESC knowledge_category;
DESC knowledge_tag;
DESC knowledge_base;

-- 查看初始数据
SELECT * FROM work_order_type;
SELECT * FROM knowledge_category;
SELECT * FROM knowledge_tag;

-- 查看视图
SELECT * FROM v_work_order_stats;
SELECT * FROM v_knowledge_stats;
SELECT * FROM v_hot_knowledge_articles;
```

---

## 注意事项

1. **字符集**: 所有表使用 `utf8mb4` 字符集和 `utf8mb4_unicode_ci` 排序规则，支持emoji等特殊字符
2. **外键约束**: 启用外键约束，确保数据完整性
3. **索引优化**: 为常用查询字段添加索引，提高查询性能
4. **全文索引**: 知识库表添加全文索引，支持文章标题和内容的全文搜索
5. **JSON字段**: 使用JSON格式存储复杂数据（如附件列表、表单数据、自定义字段等）
6. **软删除**: 部分表支持软删除（如收藏表），保留历史数据
7. **SLA管理**: 工单表包含完整的SLA管理字段，支持SLA违规检测
8. **满意度评价**: 工单支持满意度评价功能
9. **版本管理**: 知识库文章支持版本管理
10. **权限控制**: 知识库文章支持多级权限控制

---

## 后续扩展建议

1. **工单模板**: 可扩展更多工单模板类型
2. **自动分配规则**: 可实现更复杂的自动分配算法
3. **知识库搜索**: 可集成Elasticsearch实现更强大的搜索功能
4. **知识库推荐**: 可实现基于用户行为的智能推荐
5. **工单统计报表**: 可扩展更多统计报表和图表
6. **知识库导入导出**: 可实现批量导入导出功能
7. **工单关联**: 可实现工单与知识库文章的关联推荐
8. **移动端支持**: 可扩展移动端API接口

---

## 相关文档

- [项目规则](../.trae/rules/project_rules.md)
- [数据库设计规范](../docs/database-design-guidelines.md)
- [API接口文档](../docs/api-documentation.md)
