# 迁移脚本版本号命名规范

## 版本号格式定义

本项目数据库迁移脚本采用基于时间戳的版本号命名规范，格式如下：

```
VYYYY.MM.DD.HHMM__description.sql
```

### 格式组成

| 组成部分 | 说明 | 示例 |
|---------|------|------|
| `V` | 版本号前缀（大写字母V） | `V` |
| `YYYY` | 四位年份 | `2026` |
| `MM` | 两位月份（01-12） | `05` |
| `DD` | 两位日期（01-31） | `07` |
| `HHMM` | 四位时间（小时+分钟，00-23小时，00-59分钟） | `1430` |
| `__` | 双下划线分隔符 | `__` |
| `description` | 简短描述（使用下划线分隔单词） | `create_user_table` |
| `.sql` | 文件扩展名 | `.sql` |

## 示例说明

### 正确示例

```sql
V2026.05.07.001__create_user_table.sql
V2026.05.07.1430__add_user_phone_column.sql
V2026.05.08.0915__create_order_table.sql
V2026.05.10.1630__add_order_status_index.sql
V2026.06.15.1000__create_product_category_table.sql
```

### 示例解析

以 `V2026.05.07.1430__add_user_phone_column.sql` 为例：

- `V`: 版本号前缀
- `2026.05.07`: 创建日期为 2026年5月7日
- `1430`: 创建时间为 14:30（下午2点30分）
- `add_user_phone_column`: 描述为"添加用户手机号字段"
- `.sql`: SQL文件扩展名

## 命名规则详解

### 1. 版本号前缀

- **必须**使用大写字母 `V` 作为前缀
- **不允许**使用小写 `v` 或其他前缀

```
✅ 正确: V2026.05.07.001__create_table.sql
❌ 错误: v2026.05.07.001__create_table.sql
❌ 错误: 2026.05.07.001__create_table.sql
```

### 2. 日期时间戳

#### 日期部分 (YYYY.MM.DD)

- 年份：四位数字，表示完整年份
- 月份：两位数字，01-12
- 日期：两位数字，01-31

#### 时间部分 (HHMM)

- 小时：两位数字，00-23（24小时制）
- 分钟：两位数字，00-59

#### 时间戳规则

- 时间戳**必须**按时间顺序递增
- 同一天内可以有多个迁移脚本，通过时间部分区分
- 时间戳应反映实际创建时间，确保唯一性

```
✅ 正确: V2026.05.07.0900__first_migration.sql
✅ 正确: V2026.05.07.1400__second_migration.sql
✅ 正确: V2026.05.07.1800__third_migration.sql
❌ 错误: V2026.05.07.1400__first_migration.sql
❌ 错误: V2026.05.07.0900__second_migration.sql  (时间戳顺序错误)
```

### 3. 描述部分

#### 命名规范

- 使用小写字母
- 单词之间使用下划线 `_` 分隔
- 描述应简洁明了，说明迁移脚本的主要功能
- 使用英文描述（建议）
- 避免使用特殊字符和空格

#### 描述类型

| 描述类型 | 示例 | 说明 |
|---------|------|------|
| 创建表 | `create_user_table` | 创建新的数据表 |
| 添加字段 | `add_user_phone_column` | 添加新字段 |
| 修改字段 | `modify_user_name_length` | 修改字段属性 |
| 删除字段 | `drop_user_age_column` | 删除字段 |
| 创建索引 | `add_user_email_index` | 创建索引 |
| 添加约束 | `add_order_user_fk` | 添加外键约束 |
| 数据迁移 | `migrate_user_status` | 数据迁移/转换 |
| 初始化数据 | `init_category_data` | 初始化基础数据 |

### 4. 分隔符

- 日期部分使用点号 `.` 分隔
- 版本号与描述之间使用**双下划线** `__` 分隔
- 描述单词之间使用单下划线 `_` 分隔

```
✅ 正确: V2026.05.07.1430__create_user_table.sql
❌ 错误: V2026-05-07-1430__create_user_table.sql  (日期分隔符错误)
❌ 错误: V2026.05.07.1430_create_user_table.sql   (单下划线分隔符)
❌ 错误: V2026.05.07.1430--create_user_table.sql  (其他分隔符)
```

## 常见错误示例

### 错误 1: 前缀错误

```sql
❌ 错误: v2026.05.07.001__create_table.sql        (小写v)
❌ 错误: 2026.05.07.001__create_table.sql         (缺少V前缀)
❌ 错误: M2026.05.07.001__create_table.sql        (错误前缀)

✅ 正确: V2026.05.07.001__create_table.sql
```

### 错误 2: 时间戳格式错误

```sql
❌ 错误: V2026.5.7.001__create_table.sql          (月份和日期未补零)
❌ 错误: V2026/05/07/001__create_table.sql        (使用斜杠分隔)
❌ 错误: V2026-05-07-001__create_table.sql        (使用横线分隔)
❌ 错误: V2026.05.07.1__create_table.sql          (时间部分不足4位)

✅ 正确: V2026.05.07.0900__create_table.sql
```

### 错误 3: 分隔符错误

```sql
❌ 错误: V2026.05.07.0900_create_table.sql        (单下划线)
❌ 错误: V2026.05.07.0900--create_table.sql       (双横线)
❌ 错误: V2026.05.07.0900-create_table.sql        (单横线)

✅ 正确: V2026.05.07.0900__create_table.sql
```

### 错误 4: 描述命名错误

```sql
❌ 错误: V2026.05.07.0900__CreateUserTable.sql    (大写字母)
❌ 错误: V2026.05.07.0900__create user table.sql  (包含空格)
❌ 错误: V2026.05.07.0900__create-user-table.sql  (使用横线)
❌ 错误: V2026.05.07.0900__创建用户表.sql         (使用中文，不推荐)

✅ 正确: V2026.05.07.0900__create_user_table.sql
```

### 错误 5: 扩展名错误

```sql
❌ 错误: V2026.05.07.0900__create_table           (缺少扩展名)
❌ 错误: V2026.05.07.0900__create_table.SQL       (大写扩展名)

✅ 正确: V2026.05.07.0900__create_table.sql
```

## 版本号唯一性

### 唯一性要求

- 每个迁移脚本的版本号**必须唯一**
- 不允许存在相同版本号的迁移脚本
- 时间戳应确保在同一分钟内不会创建多个迁移脚本

### 避免冲突

如果需要在一分钟内创建多个迁移脚本：

1. **推荐做法**: 等待至少1分钟再创建下一个脚本
2. **替代方案**: 使用更精确的时间戳（如精确到秒）

```
✅ 正确: 
   V2026.05.07.0900__create_user_table.sql
   V2026.05.07.0901__create_order_table.sql

❌ 冲突: 
   V2026.05.07.0900__create_user_table.sql
   V2026.05.07.0900__create_order_table.sql  (版本号重复)
```

## 文件组织

### 目录结构

```
migrations/
├── V2026.05.07.0900__create_user_table.sql
├── V2026.05.07.1430__add_user_phone_column.sql
├── V2026.05.08.0915__create_order_table.sql
└── V2026.05.10.1630__add_order_status_index.sql
```

### 模块化组织（可选）

对于大型项目，可以按模块组织迁移脚本：

```
migrations/
├── user/
│   ├── V2026.05.07.0900__create_user_table.sql
│   └── V2026.05.07.1430__add_user_phone_column.sql
├── order/
│   ├── V2026.05.08.0915__create_order_table.sql
│   └── V2026.05.10.1630__add_order_status_index.sql
└── product/
    └── V2026.06.15.1000__create_product_table.sql
```

## 最佳实践

### 1. 命名可读性

- 描述应清晰表达迁移脚本的目的
- 使用动词+名词的组合
- 避免使用缩写，除非是公认的缩写

```sql
✅ 优秀: V2026.05.07.0900__create_user_table.sql
✅ 良好: V2026.05.07.0900__add_user_phone_column.sql
❌ 不佳: V2026.05.07.0900__update.sql
❌ 不佳: V2026.05.07.0900__fix.sql
```

### 2. 原子性

- 每个迁移脚本应只做一件事
- 避免在一个脚本中执行多个不相关的操作

```sql
✅ 推荐: 
   V2026.05.07.0900__create_user_table.sql
   V2026.05.07.0910__create_order_table.sql

❌ 不推荐: 
   V2026.05.07.0900__create_user_and_order_tables.sql
```

### 3. 可重复性

- 迁移脚本应该是幂等的（可重复执行）
- 使用 IF EXISTS、IF NOT EXISTS 等条件判断

```sql
✅ 推荐:
CREATE TABLE IF NOT EXISTS user (
    id BIGINT PRIMARY KEY,
    username VARCHAR(50)
);

❌ 不推荐:
CREATE TABLE user (
    id BIGINT PRIMARY KEY,
    username VARCHAR(50)
);
```

### 4. 版本控制

- 迁移脚本一旦提交，不应修改
- 如需修改，应创建新的迁移脚本
- 使用回滚脚本处理错误迁移

## 工具支持

### Flyway 兼容性

本命名规范与 Flyway 迁移工具完全兼容：

- Flyway 默认支持 `V` 前缀的版本化迁移
- 双下划线 `__` 是 Flyway 的标准分隔符
- 时间戳版本号符合 Flyway 的版本排序规则

### 验证工具

使用项目提供的版本号冲突检测脚本：

```bash
# 检查版本号冲突
./scripts/check-version-conflicts.sh

# 或在 Windows PowerShell 中
.\scripts\check-version-conflicts.ps1
```

## 参考资源

- [Flyway 官方文档 - 命名规范](https://flywaydb.org/documentation/concepts/naming)
- [数据库迁移最佳实践](./version-increment-rules.md)
- [版本号冲突检测脚本使用指南](../../scripts/README.md)
