# 迁移脚本版本号递增规则

## 版本号递增基本原则

### 时间顺序递增

迁移脚本版本号采用基于时间戳的递增策略，确保版本号按时间顺序严格递增：

```
V2026.05.07.0900__create_user_table.sql
V2026.05.07.1430__add_user_phone_column.sql
V2026.05.08.0915__create_order_table.sql
V2026.05.10.1630__add_order_status_index.sql
```

### 递增规则

| 规则 | 说明 | 示例 |
|------|------|------|
| **时间优先** | 版本号必须反映实际创建时间 | 后创建的脚本版本号必须大于先创建的 |
| **唯一性** | 每个版本号必须唯一 | 不允许重复的版本号 |
| **连续性** | 时间戳应连续递增 | 避免跳跃式时间戳 |
| **真实性** | 时间戳应反映真实创建时间 | 不应手动修改时间戳 |

## 版本号递增策略

### 1. 常规递增

#### 按天递增

适用于每天创建少量迁移脚本的场景：

```
V2026.05.07.0900__create_user_table.sql
V2026.05.08.1000__create_order_table.sql
V2026.05.09.1100__create_product_table.sql
```

#### 按小时递增

适用于一天内创建多个迁移脚本的场景：

```
V2026.05.07.0900__create_user_table.sql
V2026.05.07.1100__add_user_phone_column.sql
V2026.05.07.1400__create_user_index.sql
V2026.05.07.1700__add_user_status_column.sql
```

#### 按分钟递增

适用于短时间内创建多个迁移脚本的场景：

```
V2026.05.07.0900__create_user_table.sql
V2026.05.07.0905__create_order_table.sql
V2026.05.07.0910__create_product_table.sql
```

### 2. 时间戳生成策略

#### 自动生成（推荐）

使用脚本自动生成版本号：

```bash
# Linux/macOS
timestamp=$(date +"%Y.%m.%d.%H%M")
echo "V${timestamp}__description.sql"

# Windows PowerShell
$timestamp = Get-Date -Format "yyyy.MM.dd.HHmm"
Write-Output "V$timestamp__description.sql"
```

#### 手动生成

手动创建版本号时，应遵循以下步骤：

1. 获取当前时间：`2026-05-07 14:30:00`
2. 格式化时间戳：`2026.05.07.1430`
3. 添加前缀和描述：`V2026.05.07.1430__create_user_table.sql`

## 避免版本号冲突

### 团队协作场景

#### 冲突场景

多个团队成员在同一时间创建迁移脚本可能导致版本号冲突：

```
开发者A: V2026.05.07.1430__create_user_table.sql
开发者B: V2026.05.07.1430__create_order_table.sql  ❌ 冲突
```

#### 解决方案

**方案一：版本号分配表**

创建版本号分配表，团队成员在创建迁移脚本前先登记：

| 版本号 | 开发者 | 功能描述 | 创建时间 | 状态 |
|--------|--------|----------|----------|------|
| V2026.05.07.1430 | 张三 | 创建用户表 | 2026-05-07 14:30 | 已提交 |
| V2026.05.07.1435 | 李四 | 创建订单表 | 2026-05-07 14:35 | 开发中 |

**方案二：模块化分配**

按模块分配版本号时间范围：

| 模块 | 时间范围 | 开发者 |
|------|----------|--------|
| 用户模块 | 1400-1459 | 张三 |
| 订单模块 | 1500-1559 | 李四 |
| 商品模块 | 1600-1659 | 王五 |

**方案三：分钟级间隔**

团队成员之间约定至少间隔 5 分钟创建迁移脚本：

```
开发者A: V2026.05.07.1400__create_user_table.sql
开发者B: V2026.05.07.1405__create_order_table.sql
开发者C: V2026.05.07.1410__create_product_table.sql
```

### Git 协作流程

#### 提交前检查

在提交迁移脚本前，执行以下检查：

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 检查版本号冲突
./scripts/check-version-conflicts.sh

# 3. 如果有冲突，调整版本号
# 修改文件名后重新检查

# 4. 提交代码
git add migrations/V2026.05.07.1430__create_user_table.sql
git commit -m "feat(db): 创建用户表"
git push origin main
```

#### 合并冲突处理

当多个分支包含相同版本号的迁移脚本时：

```bash
# 场景：分支 A 和分支 B 都创建了 V2026.05.07.1430 的迁移脚本

# 解决方案：
# 1. 合并分支时检测到冲突
# 2. 保留其中一个脚本的版本号
# 3. 修改另一个脚本的版本号为更大的值

# 分支 A: V2026.05.07.1430__create_user_table.sql (保留)
# 分支 B: V2026.05.07.1430__create_order_table.sql
#   修改为: V2026.05.07.1435__create_order_table.sql
```

### 版本号预留

#### 预留策略

为未来可能的功能预留版本号范围：

```
V2026.05.07.1400__create_user_table.sql
V2026.05.07.1401__add_user_email_column.sql      (预留)
V2026.05.07.1402__add_user_phone_column.sql      (预留)
V2026.05.07.1403__add_user_status_column.sql     (预留)
V2026.05.07.1500__create_order_table.sql
```

#### 预留规则

- 预留的版本号应记录在文档中
- 预留版本号不应超过 10 个
- 未使用的预留版本号应在确认不需要后删除

## 特殊情况处理

### 紧急修复

#### 场景描述

生产环境出现紧急问题，需要立即修复数据库结构。

#### 处理流程

1. **立即创建修复脚本**

```sql
-- 文件名: V2026.05.07.2330__hotfix_user_status_column.sql
-- 紧急修复：修复用户状态字段默认值问题

ALTER TABLE user 
MODIFY COLUMN status TINYINT DEFAULT 1 COMMENT '用户状态：0-禁用，1-启用';
```

2. **版本号规则**

- 使用当前实际时间作为版本号
- 不需要考虑与开发分支的版本号顺序
- 在描述中明确标注 `hotfix`

3. **合并到开发分支**

```bash
# 将紧急修复脚本合并到开发分支
git checkout develop
git cherry-pick <hotfix-commit-hash>

# 如果版本号冲突，调整版本号
# 例如：V2026.05.07.2330 -> V2026.05.08.0900
```

### 热补丁

#### 场景描述

需要在不重启服务的情况下修复数据库问题。

#### 处理流程

1. **创建热补丁脚本**

```sql
-- 文件名: V2026.05.07.2345__hotpatch_update_user_status.sql
-- 热补丁：批量更新用户状态

UPDATE user 
SET status = 1 
WHERE status IS NULL;
```

2. **版本号规则**

- 使用 `hotpatch` 关键字标识
- 版本号应大于所有现有版本号
- 执行后立即验证结果

3. **执行热补丁**

```bash
# 直接在生产环境执行
mysql -u root -p petshop < migrations/V2026.05.07.2345__hotpatch_update_user_status.sql

# 记录执行日志
echo "$(date): 执行热补丁 V2026.05.07.2345" >> hotfix.log
```

### 回滚脚本

#### 场景描述

需要回滚某个迁移脚本的修改。

#### 处理流程

1. **创建回滚脚本**

```sql
-- 文件名: V2026.05.08.0900__rollback_user_status_column.sql
-- 回滚脚本：撤销 V2026.05.07.1430 的修改

ALTER TABLE user 
DROP COLUMN status;
```

2. **版本号规则**

- 版本号必须大于要回滚的脚本版本号
- 描述中明确标注 `rollback` 和原版本号
- 在注释中说明回滚原因

3. **回滚流程**

```
原脚本: V2026.05.07.1430__add_user_status_column.sql
回滚脚本: V2026.05.08.0900__rollback_user_status_column.sql
```

### 数据迁移

#### 场景描述

需要迁移大量数据或修改数据结构。

#### 处理流程

1. **创建数据迁移脚本**

```sql
-- 文件名: V2026.05.08.1000__migrate_user_data.sql
-- 数据迁移：将用户数据从旧表迁移到新表

-- 步骤1: 创建新表
CREATE TABLE user_new (
    id BIGINT PRIMARY KEY,
    username VARCHAR(50),
    email VARCHAR(100),
    created_at DATETIME
);

-- 步骤2: 迁移数据
INSERT INTO user_new (id, username, email, created_at)
SELECT id, username, email, created_at FROM user;

-- 步骤3: 重命名表
RENAME TABLE user TO user_old, user_new TO user;

-- 步骤4: 删除旧表（可选）
-- DROP TABLE user_old;
```

2. **版本号规则**

- 数据迁移脚本应单独创建
- 版本号应预留足够的时间间隔
- 在描述中明确标注 `migrate`

3. **执行策略**

- 在业务低峰期执行
- 分批执行大数据量迁移
- 执行前备份数据

## 版本号管理最佳实践

### 1. 版本号规划

#### 功能开发规划

在开始功能开发前，规划好需要的迁移脚本：

| 功能 | 迁移脚本 | 预计版本号 | 优先级 |
|------|----------|-----------|--------|
| 用户管理 | 创建用户表 | V2026.05.07.0900 | 高 |
| 用户管理 | 添加用户字段 | V2026.05.07.1000 | 高 |
| 订单管理 | 创建订单表 | V2026.05.08.0900 | 中 |
| 商品管理 | 创建商品表 | V2026.05.09.0900 | 低 |

#### 版本号预留

为可能的功能扩展预留版本号：

```
V2026.05.07.0900__create_user_table.sql
V2026.05.07.0901__add_user_email_column.sql      (预留)
V2026.05.07.0902__add_user_phone_column.sql      (预留)
V2026.05.07.1000__create_order_table.sql
```

### 2. 版本号验证

#### 自动验证

使用脚本自动验证版本号：

```bash
# 检查版本号格式
./scripts/check-version-format.sh

# 检查版本号冲突
./scripts/check-version-conflicts.sh

# 检查版本号顺序
./scripts/check-version-order.sh
```

#### 手动验证

在提交前手动检查：

1. 版本号格式是否正确
2. 版本号是否唯一
3. 版本号是否按时间顺序递增
4. 描述是否清晰准确

### 3. 版本号文档

#### 迁移日志

维护迁移脚本日志：

```markdown
# 数据库迁移日志

## 2026-05-07

### V2026.05.07.0900 - 创建用户表
- **开发者**: 张三
- **功能**: 创建用户基础表
- **影响**: 新增 user 表
- **状态**: 已执行

### V2026.05.07.1430 - 添加用户手机号字段
- **开发者**: 李四
- **功能**: 为用户表添加手机号字段
- **影响**: user 表新增 phone 字段
- **状态**: 已执行
```

#### 版本号索引

创建版本号索引文件：

```
migrations/
├── INDEX.md                    # 版本号索引
├── V2026.05.07.0900__create_user_table.sql
├── V2026.05.07.1430__add_user_phone_column.sql
└── V2026.05.08.0915__create_order_table.sql
```

### 4. 团队协作规范

#### 版本号分配流程

```
1. 开发者在任务管理系统中领取任务
2. 在版本号分配表中登记版本号
3. 创建迁移脚本
4. 提交代码前检查冲突
5. 提交代码并更新分配表状态
```

#### 代码审查要点

审查迁移脚本时检查：

- [ ] 版本号格式是否正确
- [ ] 版本号是否唯一
- [ ] 版本号是否按时间顺序递增
- [ ] 描述是否清晰准确
- [ ] SQL 语句是否正确
- [ ] 是否包含回滚方案

## 版本号冲突检测

### 检测工具

使用项目提供的冲突检测脚本：

```bash
# Linux/macOS
./scripts/check-version-conflicts.sh

# Windows PowerShell
.\scripts\check-version-conflicts.ps1
```

### 检测报告

冲突检测脚本会生成详细报告：

```
=== 版本号冲突检测报告 ===

检测时间: 2026-05-07 14:30:00
检测目录: migrations/

✅ 检测通过: 共检查 15 个迁移脚本，未发现冲突

或

❌ 发现冲突:
  - 版本号 V2026.05.07.1430 重复
    文件1: migrations/V2026.05.07.1430__create_user_table.sql
    文件2: migrations/V2026.05.07.1430__create_order_table.sql
  
  建议修复:
    - 将文件2重命名为 V2026.05.07.1435__create_order_table.sql
```

## 参考资源

- [迁移脚本版本号命名规范](./version-naming-standard.md)
- [Flyway 版本号管理最佳实践](https://flywaydb.org/documentation/concepts/migrations#versioned-migrations)
- [数据库迁移最佳实践](https://martinfowler.com/books/evodb.html)
