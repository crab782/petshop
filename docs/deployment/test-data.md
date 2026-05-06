# 测试数据准备文档

## 目录

- [概述](#概述)
- [测试数据脚本](#测试数据脚本)
- [数据导入方法](#数据导入方法)
- [数据清理方法](#数据清理方法)
- [测试数据管理最佳实践](#测试数据管理最佳实践)

## 概述

测试数据是开发和测试过程中不可或缺的一部分。本文档提供了测试数据的准备、导入和管理方法，确保开发和测试环境的数据一致性和可重复性。

### 测试数据分类

| 数据类型 | 用途 | 说明 |
|---------|------|------|
| 基础数据 | 系统运行必需 | 用户角色、系统配置等 |
| 业务数据 | 功能测试 | 商品、订单、用户等 |
| 边界数据 | 边界测试 | 极限值、特殊字符等 |
| 性能数据 | 性能测试 | 大量数据用于压力测试 |

### 测试数据文件位置

```
migrations/
├── test-data/
│   ├── base-data.sql           # 基础数据
│   ├── user-data.sql           # 用户数据
│   ├── product-data.sql        # 商品数据
│   ├── order-data.sql          # 订单数据
│   ├── performance-data.sql    # 性能测试数据
│   └── clean-data.sql          # 数据清理脚本
```

## 测试数据脚本

### 基础数据 (base-data.sql)

```sql
-- ============================================
-- 基础数据脚本
-- 包含：角色、权限、系统配置等
-- ============================================

USE petshop;

-- 清空现有数据
TRUNCATE TABLE roles;
TRUNCATE TABLE permissions;

-- 插入角色数据
INSERT INTO roles (id, name, description, created_at, updated_at) VALUES
(1, 'ADMIN', '系统管理员', NOW(), NOW()),
(2, 'MERCHANT', '商家', NOW(), NOW()),
(3, 'USER', '普通用户', NOW(), NOW());

-- 插入权限数据
INSERT INTO permissions (id, name, description, created_at, updated_at) VALUES
(1, 'user:read', '查看用户', NOW(), NOW()),
(2, 'user:write', '编辑用户', NOW(), NOW()),
(3, 'product:read', '查看商品', NOW(), NOW()),
(4, 'product:write', '编辑商品', NOW(), NOW()),
(5, 'order:read', '查看订单', NOW(), NOW()),
(6, 'order:write', '编辑订单', NOW(), NOW());

-- 插入角色权限关联
INSERT INTO role_permissions (role_id, permission_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6),
(2, 3), (2, 4), (2, 5), (2, 6),
(3, 1), (3, 3), (3, 5);

-- 插入系统配置
INSERT INTO system_config (config_key, config_value, description, created_at, updated_at) VALUES
('site.name', '宠物服务平台', '网站名称', NOW(), NOW()),
('site.logo', '/images/logo.png', '网站Logo', NOW(), NOW()),
('order.auto_cancel_minutes', '30', '订单自动取消时间（分钟）', NOW(), NOW()),
('order.auto_complete_days', '7', '订单自动完成时间（天）', NOW(), NOW());
```

### 用户数据 (user-data.sql)

```sql
-- ============================================
-- 用户数据脚本
-- 包含：用户、用户详情、地址等
-- ============================================

USE petshop;

-- 清空现有用户数据
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE users;
TRUNCATE TABLE user_details;
TRUNCATE TABLE user_addresses;
TRUNCATE TABLE user_roles;
SET FOREIGN_KEY_CHECKS = 1;

-- 插入管理员用户
INSERT INTO users (id, username, password, email, phone, status, created_at, updated_at) VALUES
(1, 'admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'admin@petshop.com', '13800138000', 1, NOW(), NOW()),
(2, 'merchant1', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'merchant1@petshop.com', '13800138001', 1, NOW(), NOW()),
(3, 'merchant2', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'merchant2@petshop.com', '13800138002', 1, NOW(), NOW()),
(4, 'user1', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'user1@petshop.com', '13800138003', 1, NOW(), NOW()),
(5, 'user2', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'user2@petshop.com', '13800138004', 1, NOW(), NOW()),
(6, 'user3', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'user3@petshop.com', '13800138005', 1, NOW(), NOW());

-- 插入用户详情
INSERT INTO user_details (user_id, nickname, avatar, gender, birthday, bio, created_at, updated_at) VALUES
(1, '系统管理员', '/avatars/admin.png', 1, '1990-01-01', '系统管理员账号', NOW(), NOW()),
(2, '宠物店A', '/avatars/merchant1.png', 0, '1985-05-15', '专业宠物用品店', NOW(), NOW()),
(3, '宠物店B', '/avatars/merchant2.png', 0, '1988-08-20', '优质宠物服务', NOW(), NOW()),
(4, '张三', '/avatars/user1.png', 1, '1995-03-10', '爱宠人士', NOW(), NOW()),
(5, '李四', '/avatars/user2.png', 2, '1998-07-25', '猫奴一枚', NOW(), NOW()),
(6, '王五', '/avatars/user3.png', 1, '1992-11-30', '狗狗爱好者', NOW(), NOW());

-- 插入用户角色关联
INSERT INTO user_roles (user_id, role_id) VALUES
(1, 1),
(2, 2),
(3, 2),
(4, 3),
(5, 3),
(6, 3);

-- 插入用户地址
INSERT INTO user_addresses (id, user_id, receiver_name, receiver_phone, province, city, district, detail_address, is_default, created_at, updated_at) VALUES
(1, 4, '张三', '13800138003', '北京市', '北京市', '朝阳区', '建国路88号', 1, NOW(), NOW()),
(2, 4, '张三', '13800138003', '北京市', '北京市', '海淀区', '中关村大街1号', 0, NOW(), NOW()),
(3, 5, '李四', '13800138004', '上海市', '上海市', '浦东新区', '陆家嘴环路1000号', 1, NOW(), NOW()),
(4, 6, '王五', '13800138005', '广东省', '广州市', '天河区', '天河路385号', 1, NOW(), NOW());
```

### 商品数据 (product-data.sql)

```sql
-- ============================================
-- 商品数据脚本
-- 包含：分类、商品、SKU等
-- ============================================

USE petshop;

-- 清空现有商品数据
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
TRUNCATE TABLE product_skus;
TRUNCATE TABLE product_images;
SET FOREIGN_KEY_CHECKS = 1;

-- 插入商品分类
INSERT INTO categories (id, name, parent_id, level, sort_order, status, created_at, updated_at) VALUES
(1, '宠物食品', 0, 1, 1, 1, NOW(), NOW()),
(2, '宠物用品', 0, 1, 2, 1, NOW(), NOW()),
(3, '宠物服饰', 0, 1, 3, 1, NOW(), NOW()),
(4, '宠物玩具', 0, 1, 4, 1, NOW(), NOW()),
(5, '狗粮', 1, 2, 1, 1, NOW(), NOW()),
(6, '猫粮', 1, 2, 2, 1, NOW(), NOW()),
(7, '宠物零食', 1, 2, 3, 1, NOW(), NOW()),
(8, '狗窝', 2, 2, 1, 1, NOW(), NOW()),
(9, '猫砂盆', 2, 2, 2, 1, NOW(), NOW()),
(10, '牵引绳', 2, 2, 3, 1, NOW(), NOW());

-- 插入商品
INSERT INTO products (id, merchant_id, category_id, name, subtitle, price, original_price, stock, sales, description, status, created_at, updated_at) VALUES
(1, 2, 5, '皇家狗粮 成犬通用型', '法国进口 优质营养', 299.00, 399.00, 500, 1250, '皇家狗粮，专为成犬设计，营养均衡，口感极佳。', 1, NOW(), NOW()),
(2, 2, 5, '渴望狗粮 六种鱼配方', '加拿大进口 天然无谷', 599.00, 699.00, 300, 890, '渴望六种鱼配方，富含Omega-3，呵护爱犬皮毛健康。', 1, NOW(), NOW()),
(3, 2, 6, '皇家猫粮 室内成猫', '法国进口 控制体重', 268.00, 328.00, 400, 1100, '专为室内猫设计，帮助控制体重，减少毛球形成。', 1, NOW(), NOW()),
(4, 3, 6, '渴望猫粮 鸡肉配方', '加拿大进口 高蛋白', 528.00, 628.00, 250, 780, '高蛋白鸡肉配方，满足猫咪肉食天性。', 1, NOW(), NOW()),
(5, 3, 7, 'ZEAL狗零食 鹿肉条', '新西兰进口 天然健康', 88.00, 108.00, 1000, 3500, '纯天然鹿肉制作，无添加剂，健康美味。', 1, NOW(), NOW()),
(6, 3, 8, '豪华狗窝 大型犬专用', '舒适保暖 可拆洗', 299.00, 399.00, 150, 450, '加厚保暖设计，可拆洗外套，适合大型犬。', 1, NOW(), NOW()),
(7, 2, 9, '自动猫砂盆 智能清理', '解放双手 除臭杀菌', 1299.00, 1599.00, 50, 120, '智能感应自动清理，活性炭除臭，UV杀菌。', 1, NOW(), NOW()),
(8, 2, 10, '反光牵引绳 中大型犬', '夜间安全 舒适耐用', 68.00, 88.00, 800, 2100, '高反光设计，夜间遛狗更安全，舒适手柄。', 1, NOW(), NOW());

-- 插入商品SKU
INSERT INTO product_skus (id, product_id, sku_code, specs, price, stock, created_at, updated_at) VALUES
(1, 1, 'SKU001-1', '2kg', 299.00, 300, NOW(), NOW()),
(2, 1, 'SKU001-2', '5kg', 599.00, 200, NOW(), NOW()),
(3, 2, 'SKU002-1', '2kg', 599.00, 150, NOW(), NOW()),
(4, 2, 'SKU002-2', '5kg', 1299.00, 150, NOW(), NOW()),
(5, 3, 'SKU003-1', '2kg', 268.00, 200, NOW(), NOW()),
(6, 3, 'SKU003-2', '4kg', 498.00, 200, NOW(), NOW()),
(7, 4, 'SKU004-1', '2kg', 528.00, 125, NOW(), NOW()),
(8, 4, 'SKU004-2', '5kg', 1199.00, 125, NOW(), NOW());

-- 插入商品图片
INSERT INTO product_images (id, product_id, image_url, sort_order, created_at) VALUES
(1, 1, '/images/products/1-1.jpg', 1, NOW()),
(2, 1, '/images/products/1-2.jpg', 2, NOW()),
(3, 1, '/images/products/1-3.jpg', 3, NOW()),
(4, 2, '/images/products/2-1.jpg', 1, NOW()),
(5, 2, '/images/products/2-2.jpg', 2, NOW()),
(6, 3, '/images/products/3-1.jpg', 1, NOW()),
(7, 4, '/images/products/4-1.jpg', 1, NOW()),
(8, 5, '/images/products/5-1.jpg', 1, NOW());
```

### 订单数据 (order-data.sql)

```sql
-- ============================================
-- 订单数据脚本
-- 包含：订单、订单项、支付记录等
-- ============================================

USE petshop;

-- 清空现有订单数据
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE orders;
TRUNCATE TABLE order_items;
TRUNCATE TABLE payments;
SET FOREIGN_KEY_CHECKS = 1;

-- 插入订单
INSERT INTO orders (id, order_no, user_id, merchant_id, status, total_amount, pay_amount, receiver_name, receiver_phone, receiver_address, created_at, updated_at) VALUES
(1, 'ORD202401150001', 4, 2, 4, 598.00, 598.00, '张三', '13800138003', '北京市朝阳区建国路88号', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 'ORD202401150002', 5, 2, 3, 268.00, 268.00, '李四', '13800138004', '上海市浦东新区陆家嘴环路1000号', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 'ORD202401150003', 6, 3, 2, 1299.00, 1299.00, '王五', '13800138005', '广东省广州市天河区天河路385号', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 'ORD202401150004', 4, 3, 1, 88.00, 88.00, '张三', '13800138003', '北京市朝阳区建国路88号', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, 'ORD202401150005', 5, 2, 1, 599.00, 599.00, '李四', '13800138004', '上海市浦东新区陆家嘴环路1000号', NOW(), NOW());

-- 插入订单项
INSERT INTO order_items (id, order_id, product_id, sku_id, product_name, sku_specs, price, quantity, total_amount, created_at) VALUES
(1, 1, 1, 1, '皇家狗粮 成犬通用型', '2kg', 299.00, 2, 598.00, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 2, 3, 5, '皇家猫粮 室内成猫', '2kg', 268.00, 1, 268.00, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, 3, 7, NULL, '自动猫砂盆 智能清理', '标准版', 1299.00, 1, 1299.00, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 4, 5, NULL, 'ZEAL狗零食 鹿肉条', '100g', 88.00, 1, 88.00, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, 5, 2, 3, '渴望狗粮 六种鱼配方', '2kg', 599.00, 1, 599.00, NOW());

-- 插入支付记录
INSERT INTO payments (id, order_id, payment_no, payment_method, amount, status, paid_at, created_at, updated_at) VALUES
(1, 1, 'PAY202401150001', 'alipay', 598.00, 1, DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 2, 'PAY202401150002', 'wechat', 268.00, 1, DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, 3, 'PAY202401150003', 'alipay', 1299.00, 1, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY));
```

### 性能测试数据 (performance-data.sql)

```sql
-- ============================================
-- 性能测试数据脚本
-- 用于生成大量测试数据
-- ============================================

USE petshop;

-- 生成大量用户数据（10万用户）
DELIMITER //
CREATE PROCEDURE generate_users(IN num_users INT)
BEGIN
    DECLARE i INT DEFAULT 1;
    WHILE i <= num_users DO
        INSERT INTO users (username, password, email, phone, status, created_at, updated_at)
        VALUES (
            CONCAT('user', i),
            '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH',
            CONCAT('user', i, '@test.com'),
            CONCAT('138', LPAD(i, 8, '0')),
            1,
            NOW(),
            NOW()
        );
        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

-- 执行存储过程生成10万用户
CALL generate_users(100000);

-- 生成大量商品数据（1万商品）
DELIMITER //
CREATE PROCEDURE generate_products(IN num_products INT)
BEGIN
    DECLARE i INT DEFAULT 1;
    WHILE i <= num_products DO
        INSERT INTO products (merchant_id, category_id, name, price, stock, sales, status, created_at, updated_at)
        VALUES (
            FLOOR(2 + RAND() * 2),
            FLOOR(5 + RAND() * 6),
            CONCAT('测试商品', i),
            ROUND(50 + RAND() * 500, 2),
            FLOOR(RAND() * 1000),
            FLOOR(RAND() * 5000),
            1,
            NOW(),
            NOW()
        );
        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

-- 执行存储过程生成1万商品
CALL generate_products(10000);

-- 生成大量订单数据（50万订单）
DELIMITER //
CREATE PROCEDURE generate_orders(IN num_orders INT)
BEGIN
    DECLARE i INT DEFAULT 1;
    WHILE i <= num_orders DO
        INSERT INTO orders (order_no, user_id, merchant_id, status, total_amount, pay_amount, created_at, updated_at)
        VALUES (
            CONCAT('ORD', DATE_FORMAT(NOW(), '%Y%m%d'), LPAD(i, 6, '0')),
            FLOOR(4 + RAND() * 100000),
            FLOOR(2 + RAND() * 2),
            FLOOR(1 + RAND() * 5),
            ROUND(50 + RAND() * 1000, 2),
            ROUND(50 + RAND() * 1000, 2),
            DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 365) DAY),
            DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 365) DAY)
        );
        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

-- 执行存储过程生成50万订单
CALL generate_orders(500000);

-- 删除存储过程
DROP PROCEDURE IF EXISTS generate_users;
DROP PROCEDURE IF EXISTS generate_products;
DROP PROCEDURE IF EXISTS generate_orders;
```

### 数据清理脚本 (clean-data.sql)

```sql
-- ============================================
-- 数据清理脚本
-- 清空所有测试数据
-- ============================================

USE petshop;

-- 禁用外键检查
SET FOREIGN_KEY_CHECKS = 0;

-- 清空业务数据表
TRUNCATE TABLE payments;
TRUNCATE TABLE order_items;
TRUNCATE TABLE orders;
TRUNCATE TABLE product_images;
TRUNCATE TABLE product_skus;
TRUNCATE TABLE products;
TRUNCATE TABLE user_addresses;
TRUNCATE TABLE user_details;
TRUNCATE TABLE user_roles;
TRUNCATE TABLE users;
TRUNCATE TABLE categories;

-- 清空基础数据表
TRUNCATE TABLE role_permissions;
TRUNCATE TABLE permissions;
TRUNCATE TABLE roles;
TRUNCATE TABLE system_config;

-- 启用外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- 重置自增ID
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE products AUTO_INCREMENT = 1;
ALTER TABLE orders AUTO_INCREMENT = 1;
ALTER TABLE categories AUTO_INCREMENT = 1;
```

## 数据导入方法

### 方式一：使用 MySQL 命令行

```powershell
# 导入单个文件
mysql -u root -p petshop < migrations\test-data\base-data.sql

# 导入多个文件
Get-Content migrations\test-data\base-data.sql, migrations\test-data\user-data.sql | mysql -u root -p petshop

# 导入所有测试数据
Get-ChildItem migrations\test-data\*.sql | Where-Object { $_.Name -ne 'clean-data.sql' -and $_.Name -ne 'performance-data.sql' } | ForEach-Object {
    Write-Host "Importing $($_.Name)..."
    mysql -u root -p petshop < $_.FullName
}
```

### 方式二：使用 MySQL Workbench

1. 打开 MySQL Workbench
2. 连接到数据库
3. 选择 `Server` -> `Data Import`
4. 选择 `Import from Self-Contained File`
5. 选择 SQL 文件
6. 点击 `Start Import`

### 方式三：使用 Navicat

1. 打开 Navicat
2. 连接到数据库
3. 右键点击数据库 -> `运行 SQL 文件`
4. 选择 SQL 文件
5. 点击 `开始`

### 方式四：使用 DBeaver

1. 打开 DBeaver
2. 连接到数据库
3. 右键点击数据库 -> `工具` -> `执行脚本`
4. 选择 SQL 文件
5. 点击 `执行`

### 方式五：通过应用程序导入

创建数据导入工具类：

```java
@Service
public class DataImportService {
    
    @Value("classpath:test-data/")
    private Resource testDataFolder;
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    public void importTestData(String fileName) {
        try {
            Resource resource = new ClassPathResource("test-data/" + fileName);
            String sql = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            jdbcTemplate.execute(sql);
        } catch (IOException e) {
            throw new RuntimeException("Failed to import test data: " + fileName, e);
        }
    }
    
    public void importAllTestData() {
        importTestData("base-data.sql");
        importTestData("user-data.sql");
        importTestData("product-data.sql");
        importTestData("order-data.sql");
    }
}
```

## 数据清理方法

### 方式一：使用 SQL 脚本

```powershell
# 执行清理脚本
mysql -u root -p petshop < migrations\test-data\clean-data.sql
```

### 方式二：使用 MySQL 命令

```powershell
# 连接 MySQL
mysql -u root -p petshop
```

```sql
-- 删除特定表的数据
DELETE FROM orders WHERE user_id > 3;
DELETE FROM users WHERE id > 3;

-- 清空表
TRUNCATE TABLE orders;
TRUNCATE TABLE products;

-- 重置自增ID
ALTER TABLE orders AUTO_INCREMENT = 1;
```

### 方式三：通过应用程序清理

```java
@Service
public class DataCleanupService {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    public void cleanAllData() {
        jdbcTemplate.execute("SET FOREIGN_KEY_CHECKS = 0");
        jdbcTemplate.execute("TRUNCATE TABLE payments");
        jdbcTemplate.execute("TRUNCATE TABLE order_items");
        jdbcTemplate.execute("TRUNCATE TABLE orders");
        jdbcTemplate.execute("TRUNCATE TABLE products");
        jdbcTemplate.execute("TRUNCATE TABLE users");
        jdbcTemplate.execute("SET FOREIGN_KEY_CHECKS = 1");
    }
    
    public void cleanTestDataByDate(LocalDate beforeDate) {
        String sql = "DELETE FROM orders WHERE created_at < ?";
        jdbcTemplate.update(sql, beforeDate);
    }
}
```

## 测试数据管理最佳实践

### 1. 数据版本控制

- 将测试数据脚本纳入 Git 版本控制
- 使用有意义的文件命名
- 记录数据变更历史

### 2. 数据隔离

- 开发环境和测试环境使用不同的数据库
- 不同开发人员使用独立的数据库实例
- 避免共享测试数据

### 3. 数据生成策略

- 使用固定种子生成随机数据，确保可重复性
- 避免硬编码敏感信息（如真实手机号、邮箱）
- 使用 Faker 库生成测试数据

### 4. 数据维护

- 定期清理过期测试数据
- 监控数据库大小
- 建立数据备份机制

### 5. 性能考虑

- 大批量数据导入时禁用索引和外键检查
- 使用事务批量提交
- 考虑使用 LOAD DATA INFILE 提高导入速度

### 6. 安全考虑

- 测试数据不应包含真实用户信息
- 密码使用固定加密值
- 敏感配置使用环境变量

## 测试数据检查清单

在准备测试数据时，请确认以下事项：

- [ ] 测试数据脚本已准备好
- [ ] 数据符合业务规则
- [ ] 外键关系正确
- [ ] 数据量满足测试需求
- [ ] 数据已导入数据库
- [ ] 数据验证通过
- [ ] 清理脚本已准备好

## 下一步

测试数据准备完成后，请继续阅读：

- [测试环境部署文档](./test-environment.md) - 部署到测试环境
- [生产环境部署文档](./production-deployment.md) - 部署到生产环境
- [编码规范文档](./coding-standards.md) - 了解编码规范

## 参考资料

- [MySQL 8.0 数据导入导出](https://dev.mysql.com/doc/refman/8.0/en/load-data.html)
- [TestContainers - 测试数据库管理](https://www.testcontainers.org/)
- [Faker - 测试数据生成库](https://github.com/DiUS/java-faker)
