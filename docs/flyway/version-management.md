# Flyway 版本管理规范

## 迁移脚本命名规范

### 基本格式

Flyway 迁移脚本必须遵循严格的命名规范：

```
<Prefix><Version>__<Description>.<Extension>
```

### 命名组成

| 组成部分 | 说明 | 示例 |
|---------|------|------|
| Prefix | 前缀（V/R/U） | `V` |
| Version | 版本号 | `2026.05.07.001` |
| Separator | 分隔符（双下划线） | `__` |
| Description | 描述信息 | `Create_user_table` |
| Extension | 文件扩展名 | `.sql` |

### 前缀类型

| 前缀 | 类型 | 说明 |
|------|------|------|
| `V` | 版本化迁移 | 只执行一次，有版本号 |
| `R` | 可重复迁移 | 校验和变化时重新执行 |
| `U` | Undo 迁移 | 撤销版本化迁移（企业版功能） |

### 命名示例

#### 版本化迁移

```sql
V2026.05.07.001__Create_user_table.sql
V2026.05.07.002__Create_product_table.sql
V2026.05.08.001__Add_user_phone_column.sql
```

#### 可重复迁移

```sql
R__Create_common_views.sql
R__Insert_default_data.sql
R__Update_statistics.sql
```

#### Undo 迁移（企业版）

```sql
U2026.05.08.001__Add_user_phone_column.sql
```

### 命名规则

#### 必须遵守的规则

1. **版本号唯一**：每个迁移脚本的版本号必须唯一
2. **双下划线分隔**：版本号和描述之间使用双下划线 `__`
3. **描述有意义**：描述应清晰说明迁移内容
4. **使用下划线**：描述中的单词使用下划线分隔
5. **文件扩展名正确**：SQL 脚本使用 `.sql`，Java 迁移使用 `.java`

#### 推荐的命名约定

1. **使用日期时间戳**：版本号使用日期时间格式
2. **描述简洁明了**：不超过 50 个字符
3. **使用英文**：描述使用英文单词
4. **避免特殊字符**：只使用字母、数字、下划线

### 错误命名示例

| 错误命名 | 问题 | 正确命名 |
|---------|------|---------|
| `V1_Create_table.sql` | 单下划线 | `V1__Create_table.sql` |
| `v1__Create_table.sql` | 小写前缀 | `V1__Create_table.sql` |
| `V1__create table.sql` | 描述有空格 | `V1__Create_table.sql` |
| `V2026.05.07__Create.sql` | 版本号重复 | `V2026.05.07.001__Create.sql` |

## 版本号格式说明

### 版本号格式

Flyway 支持多种版本号格式：

#### 1. 简单数字格式

```
V1
V2
V3
```

#### 2. 点分隔格式

```
V1.0
V1.1
V1.2
V2.0
```

#### 3. 三段式版本号

```
V1.0.0
V1.0.1
V1.1.0
V2.0.0
```

#### 4. 日期时间戳格式（推荐）

```
V2026.05.07.001
V2026.05.07.002
V2026.05.08.001
```

### 推荐格式：日期时间戳

在宠物服务平台项目中，推荐使用**日期时间戳格式**：

```
V<Year>.<Month>.<Day>.<Sequence>
```

#### 格式说明

| 组成部分 | 长度 | 说明 | 示例 |
|---------|------|------|------|
| Year | 4 位 | 年份 | 2026 |
| Month | 2 位 | 月份（补零） | 05 |
| Day | 2 位 | 日期（补零） | 07 |
| Sequence | 3 位 | 当日序号（补零） | 001 |

#### 示例

```
V2026.05.07.001  # 2026年5月7日第1个迁移
V2026.05.07.002  # 2026年5月7日第2个迁移
V2026.05.08.001  # 2026年5月8日第1个迁移
```

### 版本号优势

#### 日期时间戳格式的优势

1. **时间信息明确**：从版本号可知迁移创建时间
2. **避免冲突**：团队成员可在不同日期创建迁移
3. **易于排序**：按时间顺序自动排序
4. **可追溯性强**：便于查找历史迁移

#### 与简单数字格式对比

| 特性 | 简单数字 | 日期时间戳 |
|------|---------|-----------|
| 时间信息 | 无 | 有 |
| 冲突风险 | 高 | 低 |
| 可读性 | 一般 | 好 |
| 可追溯性 | 弱 | 强 |

### 版本号排序规则

Flyway 按版本号从小到大执行迁移：

#### 数字排序

```
V1 < V1.1 < V1.2 < V2 < V2.1 < V10
```

#### 日期排序

```
V2026.05.06.001 < V2026.05.06.002 < V2026.05.07.001
```

#### 混合格式排序

```
V1 < V1.0.1 < V1.1 < V2 < V2026.05.06.001
```

## 版本依赖管理

### 依赖关系

Flyway 默认按版本号顺序执行迁移，隐式定义了依赖关系：

```
V2026.05.06.001  (创建用户表)
    ↓
V2026.05.06.002  (创建产品表，依赖用户表的外键)
    ↓
V2026.05.07.001  (添加用户手机号字段)
```

### 显式依赖（企业版功能）

Flyway 企业版支持显式定义迁移依赖：

```java
@Migration(version = "2026.05.07.001", dependsOn = "2026.05.06.001")
public class V2026_05_07_001__AddUserPhoneColumn implements JavaMigration {
    // ...
}
```

### 依赖管理最佳实践

#### 1. 遵循版本号顺序

确保迁移脚本按依赖关系顺序命名：

```sql
V2026.05.06.001__Create_user_table.sql
V2026.05.06.002__Create_order_table.sql  -- 依赖用户表
V2026.05.07.001__Add_user_phone_column.sql  -- 依赖用户表
```

#### 2. 单一职责

每个迁移脚本只做一件事：

```sql
V2026.05.07.001__Add_user_phone_column.sql  -- 只添加字段
V2026.05.07.002__Add_user_email_column.sql  -- 只添加另一个字段
```

#### 3. 避免跨表依赖

尽量减少迁移脚本间的依赖：

```sql
V2026.05.06.001__Create_user_table.sql
V2026.05.06.002__Create_product_table.sql
V2026.05.06.003__Create_order_table.sql
V2026.05.07.001__Add_user_phone_column.sql
```

#### 4. 外键约束处理

创建外键时确保被引用表已存在：

```sql
V2026.05.06.001__Create_user_table.sql
-- 创建用户表

V2026.05.06.002__Create_order_table.sql
-- 创建订单表，引用用户表
ALTER TABLE orders 
ADD CONSTRAINT fk_user_id 
FOREIGN KEY (user_id) REFERENCES users(id);
```

### 依赖冲突处理

#### 场景：团队成员同时创建迁移

**问题**：
- 成员 A 创建：`V2026.05.07.001__Add_user_phone.sql`
- 成员 B 创建：`V2026.05.07.001__Add_user_email.sql`

**解决方案**：

1. **合并迁移**（推荐）

```sql
V2026.05.07.001__Add_user_phone_and_email.sql
```

2. **重新编号**

```sql
V2026.05.07.001__Add_user_phone.sql
V2026.05.07.002__Add_user_email.sql
```

3. **使用时间戳精确到小时**

```
V2026.05.07.1001__Add_user_phone.sql
V2026.05.07.1402__Add_user_email.sql
```

## 版本冲突解决

### 冲突类型

#### 1. 版本号冲突

**问题**：两个迁移脚本使用相同版本号

```
V2026.05.07.001__Add_user_phone.sql
V2026.05.07.001__Add_user_email.sql
```

**错误信息**：

```
Found more than one migration with version 2026.05.07.001
```

**解决方案**：

重新编号其中一个迁移脚本：

```
V2026.05.07.001__Add_user_phone.sql
V2026.05.07.002__Add_user_email.sql
```

#### 2. 校验和冲突

**问题**：已执行的迁移脚本被修改

**错误信息**：

```
Migration checksum mismatch for migration version 2026.05.07.001
-> Applied to database : 1234567890
-> Resolved locally    : 9876543210
```

**解决方案**：

**方案 1：恢复原始脚本**（推荐）

从版本控制系统恢复原始脚本内容。

**方案 2：创建修复迁移**

创建新的迁移脚本修正问题：

```sql
V2026.05.08.001__Fix_user_phone_column.sql
```

**方案 3：手动修正历史表**（不推荐）

```sql
UPDATE flyway_schema_history 
SET checksum = 9876543210 
WHERE version = '2026.05.07.001';
```

#### 3. 执行顺序冲突

**问题**：本地迁移版本号小于数据库已执行版本

**错误信息**：

```
Detected resolved migration not applied to database: 2026.05.06.001
```

**解决方案**：

**方案 1：允许乱序执行**

```yaml
spring:
  flyway:
    out-of-order: true
```

**方案 2：重新编号**

将迁移脚本版本号调整为大于数据库版本：

```
V2026.05.08.001__Create_new_table.sql
```

### 冲突预防

#### 1. 使用日期时间戳格式

```
V2026.05.07.001
V2026.05.07.002
V2026.05.08.001
```

#### 2. 团队协作规范

- 每日开始工作前拉取最新代码
- 创建迁移前查看已有迁移版本
- 使用锁机制避免并发创建

#### 3. 代码审查

在 Pull Request 中检查迁移脚本：

- 版本号是否唯一
- 命名是否规范
- 是否有依赖问题

#### 4. CI/CD 验证

在 CI 流水线中验证迁移：

```yaml
validate-migration:
  script:
    - mvn flyway:validate
```

### 冲突处理流程

```
发现冲突
    ↓
分析冲突类型
    ↓
┌──────────────┬──────────────┬──────────────┐
│  版本号冲突   │  校验和冲突   │  执行顺序冲突 │
└──────────────┴──────────────┴──────────────┘
    ↓              ↓              ↓
重新编号      恢复脚本/      允许乱序/
             创建修复迁移    重新编号
    ↓              ↓              ↓
验证解决       验证解决        验证解决
    ↓              ↓              ↓
提交代码       提交代码        提交代码
```

## 版本管理最佳实践

### 1. 版本号管理

- 使用日期时间戳格式
- 每日从 001 开始编号
- 避免跳号

### 2. 迁移脚本管理

- 每个迁移只做一件事
- 避免修改已执行的迁移
- 使用版本控制管理迁移脚本

### 3. 团队协作

- 每日同步代码
- 创建迁移前检查版本号
- 代码审查迁移脚本

### 4. 环境管理

- 开发环境：允许乱序执行
- 测试环境：严格按顺序执行
- 生产环境：禁用 clean，启用验证

### 5. 文档记录

在迁移脚本中添加注释：

```sql
V2026.05.07.001__Add_user_phone_column.sql

-- 添加用户手机号字段
-- 需求：用户注册时需要验证手机号
-- 作者：张三
-- 日期：2026-05-07

ALTER TABLE users ADD COLUMN phone VARCHAR(20);
```

### 6. 回滚计划

为重要迁移编写回滚脚本：

```sql
V2026.05.07.001__Add_user_phone_column.sql
-- 回滚：ALTER TABLE users DROP COLUMN phone;
```

## 迁移脚本示例

### 创建表

```sql
V2026.05.06.001__Create_user_table.sql

CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

### 添加字段

```sql
V2026.05.07.001__Add_user_phone_column.sql

ALTER TABLE users ADD COLUMN phone VARCHAR(20) AFTER email;
CREATE INDEX idx_users_phone ON users(phone);
```

### 创建索引

```sql
V2026.05.07.002__Add_user_status_index.sql

CREATE INDEX idx_users_status ON users(status);
```

### 数据迁移

```sql
V2026.05.08.001__Update_user_status.sql

UPDATE users SET status = 'ACTIVE' WHERE status IS NULL;
```

### 可重复迁移

```sql
R__Create_user_view.sql

CREATE OR REPLACE VIEW v_active_users AS
SELECT id, username, email, phone
FROM users
WHERE status = 'ACTIVE';
```

## 相关文档

- [Flyway 简介](./introduction.md)
- [安装配置指南](./installation.md)
- [迁移命令详解](./commands.md)
- [问题排查指南](./troubleshooting.md)
