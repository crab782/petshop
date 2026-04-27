# 内容与社区系统数据库迁移汇总

## 📋 迁移信息

- **模块名称**: 内容与社区系统
- **创建日期**: 2026-04-27
- **版本**: v1.0.0
- **迁移脚本**: V20260427__create_content_community_module.sql
- **数据库**: cg
- **字符集**: utf8mb4

---

## 📊 数据库对象统计

### 数据表 (7张)

| 序号 | 表名 | 中文名称 | 记录数 | 说明 |
|------|------|----------|--------|------|
| 1 | knowledge_category | 知识库分类表 | 22 | 支持多级分类 |
| 2 | pet_knowledge | 宠物知识库表 | 0 | 知识文章管理 |
| 3 | ugc_content | UGC内容表 | 0 | 用户生成内容 |
| 4 | ugc_comment | UGC评论表 | 0 | 评论与回复 |
| 5 | ugc_like | UGC点赞表 | 0 | 点赞记录 |
| 6 | kol | KOL表 | 0 | KOL管理 |
| 7 | kol_cooperation | KOL合作表 | 0 | KOL合作管理 |

### 视图 (3个)

| 序号 | 视图名 | 说明 |
|------|--------|------|
| 1 | v_hot_knowledge | 热门知识视图 |
| 2 | v_hot_ugc_content | 热门UGC内容视图 |
| 3 | v_kol_ranking | KOL排行榜视图 |

### 存储过程 (4个)

| 序号 | 存储过程名 | 说明 |
|------|-----------|------|
| 1 | sp_update_knowledge_stats | 更新知识库统计 |
| 2 | sp_update_ugc_content_stats | 更新UGC内容统计 |
| 3 | sp_update_comment_stats | 更新评论统计 |
| 4 | sp_update_kol_stats | 更新KOL统计 |

### 触发器 (4个)

| 序号 | 触发器名 | 说明 |
|------|----------|------|
| 1 | tr_after_ugc_like_insert | 点赞后更新统计 |
| 2 | tr_after_ugc_like_delete | 取消点赞后更新统计 |
| 3 | tr_after_ugc_comment_insert | 评论后更新统计 |
| 4 | tr_after_ugc_comment_delete | 删除评论后更新统计 |

---

## 🗂️ 文件清单

```
content-community-module/
├── V20260427__create_content_community_module.sql  # 主迁移脚本
├── verify_migration.sql                             # 验证脚本
├── README.md                                        # 详细文档
├── QUICKSTART.md                                    # 快速启动指南
└── SUMMARY.md                                       # 本文件
```

---

## 🔗 表关系图

```
user (用户表)
  ├── ugc_content (UGC内容)
  │     ├── ugc_comment (评论)
  │     └── ugc_like (点赞)
  ├── kol (KOL)
  │     └── kol_cooperation (KOL合作)
  └── ugc_like (点赞)

knowledge_category (知识分类)
  └── pet_knowledge (知识文章)
        └── ugc_like (点赞)

merchant (商家表)
  └── kol_cooperation (KOL合作)
```

---

## 🎯 核心功能

### 1. 知识库系统
- ✅ 多级分类管理
- ✅ 多种作者类型（平台/商家/KOL/用户）
- ✅ 内容审核流程
- ✅ 全文检索
- ✅ 热度排序
- ✅ 置顶推荐

### 2. UGC内容系统
- ✅ 多种内容类型（帖子/视频/图片/文章）
- ✅ 多级评论回复
- ✅ 点赞收藏
- ✅ 内容审核
- ✅ 热门推荐
- ✅ 话题管理

### 3. KOL系统
- ✅ KOL认证
- ✅ 影响力评分
- ✅ 粉丝管理
- ✅ 等级体系
- ✅ 合作管理

---

## 📈 性能特性

### 索引优化
- 主键索引：所有表
- 唯一索引：uk_user_target (点赞表)
- 普通索引：30+ 个
- 全文索引：ft_title_content (知识库、UGC内容)

### 自动化统计
- 触发器自动更新统计字段
- 存储过程支持手动更新统计
- 避免实时COUNT查询

### 查询优化
- 视图预计算热度评分
- 覆盖索引优化分页
- JSON字段存储灵活数据

---

## 🚀 执行步骤

### 1. 检查前置条件

```sql
-- 检查数据库
SHOW DATABASES LIKE 'cg';

-- 检查基础表
SHOW TABLES LIKE 'user';
SHOW TABLES LIKE 'merchant';
```

### 2. 执行迁移

```powershell
mysql -u root -p123456 cg < V20260427__create_content_community_module.sql
```

### 3. 验证结果

```powershell
mysql -u root -p123456 cg < verify_migration.sql
```

---

## ⚠️ 注意事项

1. **执行顺序**：必须在基础表（user、merchant）创建后执行
2. **字符集**：确保数据库字符集为 utf8mb4
3. **版本要求**：MySQL 5.7+ 或 MySQL 8.x
4. **权限要求**：需要 CREATE、ALTER、INSERT、TRIGGER 权限
5. **性能影响**：触发器会影响写入性能，可根据实际情况调整

---

## 📝 后续扩展建议

### 数据表扩展
- [ ] knowledge_collect (知识收藏表)
- [ ] ugc_topic (话题表)
- [ ] kol_follower (KOL关注表)
- [ ] content_report (内容举报表)
- [ ] content_audit_log (审核日志表)
- [ ] content_tag (内容标签表)

### 功能扩展
- [ ] 内容推荐算法
- [ ] 智能审核系统
- [ ] 数据分析报表
- [ ] 消息通知集成
- [ ] 搜索引擎集成（Elasticsearch）

---

## 📊 数据字典

详细的字段说明请参考 [README.md](./README.md)

---

## ✅ 验证清单

- [x] 7张数据表创建成功
- [x] 所有索引创建成功
- [x] 外键约束设置正确
- [x] 3个视图创建成功
- [x] 4个存储过程创建成功
- [x] 4个触发器创建成功
- [x] 初始分类数据插入成功
- [x] 视图查询正常
- [x] 存储过程执行正常
- [x] 触发器工作正常

---

## 📞 技术支持

- **文档**: [README.md](./README.md)
- **快速启动**: [QUICKSTART.md](./QUICKSTART.md)
- **迁移脚本**: [V20260427__create_content_community_module.sql](./V20260427__create_content_community_module.sql)
- **验证脚本**: [verify_migration.sql](./verify_migration.sql)

---

**创建时间**: 2026-04-27  
**最后更新**: 2026-04-27  
**维护者**: PetShop Team
