# 编码规范文档

## 目录

- [概述](#概述)
- [Java 编码规范](#java-编码规范)
- [SQL 编码规范](#sql-编码规范)
- [迁移脚本编写规范](#迁移脚本编写规范)
- [前端编码规范](#前端编码规范)
- [Git 提交规范](#git-提交规范)

## 概述

本文档定义了宠物服务平台项目的编码规范，旨在提高代码质量、可维护性和团队协作效率。所有开发人员应遵循本规范进行开发。

### 规范原则

1. **一致性**：保持代码风格统一
2. **可读性**：代码应易于理解和维护
3. **简洁性**：避免过度复杂的实现
4. **安全性**：遵循安全最佳实践
5. **性能**：考虑性能优化

## Java 编码规范

### 命名规范

#### 包命名

- 使用小写字母
- 使用有意义的名称
- 遵循域名反转规则

```java
// 正确
package com.petshop.controller;
package com.petshop.service.impl;
package com.petshop.entity;

// 错误
package com.PetShop.Controller;
package com.petshop.ctrl;
```

#### 类命名

- 使用大驼峰命名法（PascalCase）
- 类名应为名词
- 接口名可为形容词或名词

```java
// 正确
public class UserController {}
public class UserService {}
public interface UserRepository {}
public class OrderServiceImpl {}

// 错误
public class userController {}
public class user_service {}
public class OrderImpl {}
```

#### 方法命名

- 使用小驼峰命名法（camelCase）
- 方法名应为动词或动词短语
- 使用有意义的方法名

```java
// 正确
public User getUserById(Long id) {}
public void createUser(User user) {}
public boolean isUserActive(Long userId) {}
public List<Order> findOrdersByUserId(Long userId) {}

// 错误
public User GetUserById(Long id) {}
public void create(User user) {}
public boolean check(Long userId) {}
```

#### 变量命名

- 使用小驼峰命名法（camelCase）
- 变量名应为名词
- 避免使用单字母变量（循环变量除外）

```java
// 正确
String userName;
int orderCount;
List<Product> productList;
User currentUser;

// 错误
String UserName;
int oc;
List<Product> pl;
User u;
```

#### 常量命名

- 使用全大写字母
- 单词之间用下划线分隔

```java
// 正确
public static final int MAX_RETRY_COUNT = 3;
public static final String DEFAULT_CHARSET = "UTF-8";
public static final long TOKEN_EXPIRATION = 86400000L;

// 错误
public static final int maxRetryCount = 3;
public static final String defaultcharset = "UTF-8";
```

#### 枚举命名

- 枚举类使用大驼峰命名法
- 枚举值使用全大写字母和下划线

```java
// 正确
public enum UserStatus {
    ACTIVE,
    INACTIVE,
    BANNED
}

public enum OrderStatus {
    PENDING,
    PAID,
    SHIPPED,
    COMPLETED,
    CANCELLED
}
```

### 注释规范

#### 类注释

```java
/**
 * 用户服务实现类
 * 
 * 提供用户的增删改查、登录注册等功能
 * 
 * @author 开发者姓名
 * @version 1.0.0
 * @since 2024-01-01
 */
@Service
public class UserServiceImpl implements UserService {
    // ...
}
```

#### 方法注释

```java
/**
 * 根据用户ID获取用户信息
 * 
 * @param userId 用户ID，不能为null
 * @return 用户信息
 * @throws UserNotFoundException 用户不存在时抛出
 * @throws IllegalArgumentException 用户ID为null时抛出
 */
public User getUserById(Long userId) throws UserNotFoundException {
    if (userId == null) {
        throw new IllegalArgumentException("用户ID不能为null");
    }
    
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new UserNotFoundException("用户不存在: " + userId));
    
    return user;
}
```

#### 行内注释

```java
// 检查用户是否已激活
if (user.getStatus() == UserStatus.ACTIVE) {
    // 执行激活用户的业务逻辑
    processActiveUser(user);
}

// TODO: 需要优化查询性能，考虑使用缓存
List<Order> orders = orderRepository.findByUserId(userId);

// FIXME: 这里可能存在并发问题，需要加锁
updateUserBalance(userId, amount);
```

#### 复杂逻辑注释

```java
/**
 * 计算订单折扣
 * 
 * 折扣规则：
 * 1. 新用户首单享受 10% 折扣
 * 2. 订单金额 >= 500 元享受 5% 折扣
 * 3. VIP 用户额外享受 3% 折扣
 * 4. 折扣上限为 20%
 */
public BigDecimal calculateDiscount(Order order, User user) {
    BigDecimal discount = BigDecimal.ZERO;
    
    // 新用户首单折扣
    if (user.getOrderCount() == 0) {
        discount = discount.add(new BigDecimal("0.10"));
    }
    
    // 订单金额折扣
    if (order.getTotalAmount().compareTo(new BigDecimal("500")) >= 0) {
        discount = discount.add(new BigDecimal("0.05"));
    }
    
    // VIP 用户折扣
    if (user.isVip()) {
        discount = discount.add(new BigDecimal("0.03"));
    }
    
    // 折扣上限 20%
    if (discount.compareTo(new BigDecimal("0.20")) > 0) {
        discount = new BigDecimal("0.20");
    }
    
    return discount;
}
```

### 代码格式

#### 缩进和空格

- 使用 4 个空格缩进（不使用 Tab）
- 运算符两侧各加一个空格
- 逗号后加一个空格

```java
// 正确
public void calculate(int a, int b, int c) {
    int result = a + b * c;
    if (result > 100) {
        System.out.println("Result is large");
    }
}

// 错误
public void calculate(int a,int b,int c){
    int result=a+b*c;
    if(result>100){
        System.out.println("Result is large");
    }
}
```

#### 大括号

- 左大括号不换行
- 右大括号独占一行
- 即使只有一行代码，也使用大括号

```java
// 正确
if (condition) {
    doSomething();
}

for (int i = 0; i < 10; i++) {
    process(i);
}

// 错误
if (condition)
{
    doSomething();
}

if (condition) doSomething();
```

#### 空行

- 方法之间空一行
- 逻辑块之间空一行
- 导入语句和类定义之间空一行

```java
import com.petshop.entity.User;
import com.petshop.repository.UserRepository;

@Service
public class UserServiceImpl implements UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }
    
    public User createUser(User user) {
        validateUser(user);
        return userRepository.save(user);
    }
    
    private void validateUser(User user) {
        if (user == null) {
            throw new IllegalArgumentException("用户不能为null");
        }
    }
}
```

### 最佳实践

#### 避免魔法数字

```java
// 错误
if (user.getStatus() == 1) {
    // ...
}

// 正确
public static final int USER_STATUS_ACTIVE = 1;

if (user.getStatus() == USER_STATUS_ACTIVE) {
    // ...
}

// 更好：使用枚举
public enum UserStatus {
    ACTIVE(1),
    INACTIVE(0);
    
    private final int code;
    
    UserStatus(int code) {
        this.code = code;
    }
    
    public int getCode() {
        return code;
    }
}

if (user.getStatus() == UserStatus.ACTIVE.getCode()) {
    // ...
}
```

#### 使用 Optional 避免 NPE

```java
// 错误
public User getUserById(Long id) {
    return userRepository.findById(id);
}

// 正确
public Optional<User> getUserById(Long id) {
    return userRepository.findById(id);
}

// 使用
Optional<User> userOpt = userService.getUserById(userId);
if (userOpt.isPresent()) {
    User user = userOpt.get();
    // ...
}

// 或使用 orElse
User user = userService.getUserById(userId)
    .orElseThrow(() -> new UserNotFoundException("用户不存在"));
```

#### 使用 Stream API

```java
// 错误
List<String> names = new ArrayList<>();
for (User user : users) {
    if (user.isActive()) {
        names.add(user.getName());
    }
}

// 正确
List<String> names = users.stream()
    .filter(User::isActive)
    .map(User::getName)
    .collect(Collectors.toList());
```

#### 异常处理

```java
// 错误
try {
    // ...
} catch (Exception e) {
    e.printStackTrace();
}

// 正确
try {
    // ...
} catch (SQLException e) {
    log.error("数据库操作失败", e);
    throw new DataAccessException("数据库操作失败", e);
} catch (IOException e) {
    log.error("IO操作失败", e);
    throw new BusinessException("文件处理失败", e);
}
```

## SQL 编码规范

### 命名规范

#### 表命名

- 使用小写字母
- 使用下划线分隔单词
- 使用名词复数形式
- 避免使用保留字

```sql
-- 正确
CREATE TABLE users (
    id BIGINT PRIMARY KEY,
    username VARCHAR(50)
);

CREATE TABLE order_items (
    id BIGINT PRIMARY KEY,
    order_id BIGINT
);

-- 错误
CREATE TABLE User (
    id BIGINT PRIMARY KEY
);

CREATE TABLE orderItem (
    id BIGINT PRIMARY KEY
);
```

#### 字段命名

- 使用小写字母
- 使用下划线分隔单词
- 使用有意义的名称

```sql
-- 正确
CREATE TABLE users (
    id BIGINT PRIMARY KEY,
    user_name VARCHAR(50),
    created_at TIMESTAMP,
    is_active TINYINT
);

-- 错误
CREATE TABLE users (
    ID BIGINT PRIMARY KEY,
    UserName VARCHAR(50),
    CreatedAt TIMESTAMP
);
```

#### 索引命名

- 主键索引：`pk_表名`
- 唯一索引：`uk_表名_字段名`
- 普通索引：`idx_表名_字段名`

```sql
-- 主键
ALTER TABLE users ADD PRIMARY KEY (id);

-- 唯一索引
CREATE UNIQUE INDEX uk_users_email ON users(email);

-- 普通索引
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_orders_user_id ON orders(user_id);
```

### 注释规范

#### 表注释

```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY COMMENT '用户ID',
    username VARCHAR(50) COMMENT '用户名',
    email VARCHAR(100) COMMENT '邮箱地址',
    phone VARCHAR(20) COMMENT '手机号码',
    status TINYINT DEFAULT 1 COMMENT '状态：1-正常，0-禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

#### 字段注释

```sql
ALTER TABLE users 
ADD COLUMN nickname VARCHAR(100) COMMENT '用户昵称';

ALTER TABLE orders 
MODIFY COLUMN status TINYINT COMMENT '订单状态：1-待支付，2-已支付，3-已发货，4-已完成，5-已取消';
```

### 性能优化

#### 索引优化

```sql
-- 为经常查询的字段创建索引
CREATE INDEX idx_users_phone ON users(phone);

-- 为外键创建索引
CREATE INDEX idx_orders_user_id ON orders(user_id);

-- 复合索引（遵循最左前缀原则）
CREATE INDEX idx_orders_user_status ON orders(user_id, status);

-- 避免在低选择性字段创建索引
-- 错误：性别字段只有两个值，不适合创建索引
-- CREATE INDEX idx_users_gender ON users(gender);
```

#### 查询优化

```sql
-- 避免 SELECT *
-- 错误
SELECT * FROM users WHERE id = 1;

-- 正确
SELECT id, username, email FROM users WHERE id = 1;

-- 使用 LIMIT 限制结果集
SELECT * FROM orders WHERE user_id = 1 ORDER BY created_at DESC LIMIT 10;

-- 避免在 WHERE 子句中使用函数
-- 错误
SELECT * FROM users WHERE DATE(created_at) = '2024-01-01';

-- 正确
SELECT * FROM users WHERE created_at >= '2024-01-01 00:00:00' AND created_at < '2024-01-02 00:00:00';

-- 使用 EXISTS 代替 IN
-- 错误
SELECT * FROM users WHERE id IN (SELECT user_id FROM orders);

-- 正确
SELECT * FROM users u WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);
```

#### 分页优化

```sql
-- 传统分页（性能差）
SELECT * FROM orders ORDER BY id LIMIT 10000, 20;

-- 优化分页（使用 WHERE 条件）
SELECT * FROM orders WHERE id > 10000 ORDER BY id LIMIT 20;

-- 延迟关联
SELECT o.* FROM orders o
INNER JOIN (SELECT id FROM orders ORDER BY id LIMIT 10000, 20) t
ON o.id = t.id;
```

## 迁移脚本编写规范

### 命名规范

Flyway 迁移脚本命名格式：

```
V<版本号>__<描述>.sql
```

示例：

```
V1__Initial_schema.sql
V2__Add_user_table.sql
V2.1__Add_user_email_column.sql
V3__Add_product_table.sql
V4__Add_order_table.sql
V5__Add_index_to_orders.sql
```

**规则**：

- 版本号必须唯一且递增
- 版本号和描述之间用双下划线 `__` 分隔
- 描述使用下划线分隔单词
- 文件编码必须为 UTF-8

### 幂等性

迁移脚本应具有幂等性，可以重复执行而不产生副作用。

```sql
-- 创建表（如果不存在）
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL
);

-- 添加列（如果不存在）
SET @dbname = DATABASE();
SET @tablename = 'users';
SET @columnname = 'email';
SET @preparedStatement = (SELECT IF(
    (
        SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = @dbname
        AND TABLE_NAME = @tablename
        AND COLUMN_NAME = @columnname
    ) > 0,
    'SELECT 1',
    CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(100)')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- 创建索引（如果不存在）
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
```

### 事务管理

每个迁移脚本应包含在事务中，确保原子性。

```sql
-- 开始事务
START TRANSACTION;

-- 迁移操作
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 创建索引
CREATE INDEX idx_orders_user_id ON orders(user_id);

-- 提交事务
COMMIT;
```

### 回滚脚本

为每个迁移脚本准备对应的回滚脚本。

```sql
-- 迁移脚本：V5__Add_order_table.sql
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL
);

-- 回滚脚本：U5__Add_order_table.sql
DROP TABLE IF EXISTS orders;
```

### 最佳实践

#### 1. 分离数据和结构

```sql
-- 结构迁移：V1__Create_user_table.sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100)
);

-- 数据迁移：V2__Insert_default_users.sql
INSERT INTO users (username, email) VALUES ('admin', 'admin@example.com');
```

#### 2. 避免长时间运行的迁移

```sql
-- 错误：一次性插入大量数据
INSERT INTO logs (message, created_at)
SELECT message, created_at FROM temp_logs;

-- 正确：分批插入
INSERT INTO logs (message, created_at)
SELECT message, created_at FROM temp_logs LIMIT 1000;

-- 重复执行直到完成
```

#### 3. 添加适当的索引

```sql
-- 迁移脚本：V3__Add_indexes.sql

-- 为外键添加索引
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- 为查询频繁的字段添加索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_products_category_id ON products(category_id);
```

## 前端编码规范

### TypeScript/Vue 规范

#### 组件命名

```vue
<!-- 正确：使用 PascalCase -->
<UserProfile />
<OrderList />
<ProductCard />

<!-- 错误：使用 kebab-case -->
<user-profile />
<order-list />
```

#### 组件结构

```vue
<template>
  <div class="user-profile">
    <h2>{{ userName }}</h2>
    <p>{{ userEmail }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { User } from '@/types/user'

const props = defineProps<{
  user: User
}>()

const userName = computed(() => props.user.name)
const userEmail = computed(() => props.user.email)
</script>

<style scoped>
.user-profile {
  padding: 20px;
}
</style>
```

#### 变量命名

```typescript
// 正确：使用 camelCase
const userName = ref<string>('')
const isLoading = ref<boolean>(false)
const userList = ref<User[]>([])

// 常量使用 UPPER_SNAKE_CASE
const MAX_RETRY_COUNT = 3
const API_BASE_URL = 'https://api.example.com'

// 接口使用 PascalCase
interface UserInfo {
  id: number
  name: string
  email: string
}

// 类型别名使用 PascalCase
type UserStatus = 'active' | 'inactive' | 'banned'
```

### API 调用规范

```typescript
// api/user.ts
import request from '@/utils/request'
import type { User, ApiResponse } from '@/types'

export const userApi = {
  getUserById(id: number): Promise<ApiResponse<User>> {
    return request.get(`/api/users/${id}`)
  },
  
  createUser(user: User): Promise<ApiResponse<User>> {
    return request.post('/api/users', user)
  },
  
  updateUser(id: number, user: Partial<User>): Promise<ApiResponse<User>> {
    return request.put(`/api/users/${id}`, user)
  },
  
  deleteUser(id: number): Promise<ApiResponse<void>> {
    return request.delete(`/api/users/${id}`)
  }
}
```

## Git 提交规范

### 提交信息格式

```
<类型>(<模块>): <简短描述>

<详细描述>

<页脚>
```

### 提交类型

| 类型 | 说明 | 示例 |
|------|------|------|
| feat | 新功能 | feat(api): 添加用户登录接口 |
| fix | 修复 bug | fix(ui): 修复订单列表渲染问题 |
| docs | 文档更新 | docs: 更新 API 文档 |
| style | 代码格式化 | style(ui): 优化按钮样式 |
| refactor | 重构代码 | refactor(api): 重构用户服务层代码 |
| perf | 性能优化 | perf(api): 优化查询性能 |
| test | 添加或修改测试 | test(api): 添加用户服务单元测试 |
| chore | 构建过程或辅助工具变动 | chore(config): 更新 Maven 依赖版本 |
| revert | 回滚提交 | revert: 回滚用户登录接口 |

### 提交示例

#### 新功能

```
feat(api): 添加用户注册功能

- 添加用户注册接口
- 实现手机号验证逻辑
- 添加密码加密存储
- 创建用户实体和 DTO

相关Issue: #123
```

#### Bug 修复

```
fix(ui): 修复商家端登录页面样式问题

- 修复登录表单对齐问题
- 优化按钮响应式布局
- 调整错误提示样式

影响浏览器：Chrome, Firefox
```

#### 文档更新

```
docs: 更新 API 文档

- 添加用户接口文档
- 更新订单接口文档
- 添加接口调用示例
```

### 分支命名规范

| 分支类型 | 命名格式 | 示例 |
|---------|---------|------|
| 主分支 | main | main |
| 开发分支 | develop | develop |
| 功能分支 | feature/功能名称 | feature/user-login |
| 修复分支 | fix/bug描述 | fix/order-render |
| 发布分支 | release/版本号 | release/1.0.0 |
| 热修复分支 | hotfix/版本号 | hotfix/1.0.1 |

## 代码审查清单

在进行代码审查时，请检查以下事项：

### Java 代码

- [ ] 命名规范符合要求
- [ ] 注释清晰完整
- [ ] 代码格式正确
- [ ] 没有魔法数字
- [ ] 异常处理得当
- [ ] 没有内存泄漏风险
- [ ] 线程安全
- [ ] 性能优化

### SQL 代码

- [ ] 表和字段命名规范
- [ ] 索引合理
- [ ] 查询优化
- [ ] 没有 SQL 注入风险
- [ ] 事务处理正确

### 前端代码

- [ ] 组件命名规范
- [ ] TypeScript 类型定义完整
- [ ] API 调用规范
- [ ] 状态管理合理
- [ ] 样式规范

### Git 提交

- [ ] 提交信息格式正确
- [ ] 提交粒度合理
- [ ] 没有提交敏感信息
- [ ] 分支命名规范

## 参考资料

- [阿里巴巴 Java 开发手册](https://github.com/alibaba/p3c)
- [Google Java Style Guide](https://google.github.io/styleguide/javaguide.html)
- [MySQL 官方文档](https://dev.mysql.com/doc/)
- [Vue.js 风格指南](https://vuejs.org/style-guide/)
- [TypeScript 编码规范](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [Flyway 官方文档](https://flywaydb.org/documentation/)
