# 开放API平台快速部署指南

## 前置要求

- MySQL 8.0 或更高版本
- 数据库已创建（默认：cg）
- 数据库用户具有创建表和插入数据的权限

## 部署步骤

### 方法一：使用批处理脚本（Windows）

1. 打开 PowerShell 或命令提示符
2. 进入迁移目录：
   ```powershell
   cd e:\g\petshop\migrations\open-api-platform
   ```
3. 运行部署脚本：
   ```powershell
   .\deploy.bat
   ```
4. 根据提示输入数据库密码

### 方法二：使用 MySQL 命令行

1. 打开 PowerShell 或命令提示符
2. 执行迁移脚本：
   ```powershell
   mysql -h localhost -P 3306 -u root -p cg < e:\g\petshop\migrations\V20260427__create_open_api_platform_tables.sql
   ```

### 方法三：使用 MySQL Workbench

1. 打开 MySQL Workbench
2. 连接到数据库
3. 打开 SQL 脚本文件：`V20260427__create_open_api_platform_tables.sql`
4. 点击执行按钮

## 验证部署

### 1. 检查表是否创建成功

```sql
SHOW TABLES LIKE 'api_%';
SHOW TABLES LIKE 'webhook_%';
SHOW TABLES LIKE 'sdk_%';
```

预期结果：
```
api_application
api_key
api_permission
webhook_subscription
webhook_event
webhook_log
sdk_version
```

### 2. 检查初始数据

```sql
-- 检查API权限数据
SELECT permission_group, COUNT(*) as count 
FROM api_permission 
GROUP BY permission_group;

-- 检查SDK版本数据
SELECT sdk_language, version_number, is_latest, is_lts 
FROM sdk_version;
```

### 3. 检查表结构

```sql
DESC api_application;
DESC api_key;
DESC api_permission;
DESC webhook_subscription;
DESC webhook_event;
DESC webhook_log;
DESC sdk_version;
```

## 回滚脚本

如需回滚，执行以下SQL：

```sql
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS webhook_log;
DROP TABLE IF EXISTS webhook_event;
DROP TABLE IF EXISTS webhook_subscription;
DROP TABLE IF EXISTS api_key;
DROP TABLE IF EXISTS api_application;
DROP TABLE IF EXISTS api_permission;
DROP TABLE IF EXISTS sdk_version;

SET FOREIGN_KEY_CHECKS = 1;
```

## 配置建议

### 1. 数据库配置

在 `application.yml` 中添加：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/cg?useUnicode=true&characterEncoding=utf8mb4
    username: root
    password: 123456
```

### 2. MyBatis-Plus 配置

确保实体类使用正确的注解：

```java
@Data
@TableName("api_application")
public class ApiApplication {
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;
    
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
```

## 常见问题

### 1. 外键约束错误

**问题**：执行迁移时提示外键约束错误

**解决方案**：
- 确保先创建 `user` 和 `merchant` 表
- 或者临时禁用外键检查：
  ```sql
  SET FOREIGN_KEY_CHECKS = 0;
  -- 执行迁移脚本
  SET FOREIGN_KEY_CHECKS = 1;
  ```

### 2. 字符集错误

**问题**：提示字符集不兼容

**解决方案**：
- 确保数据库使用 utf8mb4 字符集：
  ```sql
  ALTER DATABASE cg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  ```

### 3. 权限不足

**问题**：提示权限不足

**解决方案**：
- 使用 root 用户或具有足够权限的用户
- 或者授予用户创建表的权限：
  ```sql
  GRANT ALL PRIVILEGES ON cg.* TO 'your_user'@'localhost';
  FLUSH PRIVILEGES;
  ```

## 下一步

1. 创建对应的实体类（Entity）
2. 创建 Mapper 接口
3. 创建 Service 层
4. 创建 Controller 层
5. 实现 API 认证和授权逻辑
6. 实现 Webhook 推送逻辑

## 技术支持

如有问题，请参考：
- [表结构说明文档](./README.md)
- [项目规则文档](../../.trae/rules/project_rules.md)
