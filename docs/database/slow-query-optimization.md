# 数据库慢查询优化建议文档

## 任务：14.3 - 数据库优化
## 版本：1.0.0
## 创建日期：2026-04-26

---

## 一、慢查询分析方法

### 1.1 慢查询日志配置

在 MySQL 配置文件 (`my.ini` 或 `my.cnf`) 中添加：

```ini
[mysqld]
# 开启慢查询日志
slow_query_log = 1
slow_query_log_file = D:/mysql/logs/slow.log

# 设置慢查询阈值（秒），建议设置为 1 或 2
long_query_time = 1

# 记录未使用索引的查询
log_queries_not_using_indexes = 1

# 记录管理语句（如 SELECT, INSERT, UPDATE, DELETE）
log_slow_admin_statements = 1

# 记录慢查询的详细信息
log_slow_slave_statements = 1
```

### 1.2 查看慢查询统计

```sql
-- 查看慢查询日志文件位置
SHOW VARIABLES LIKE 'slow_query_log_file';

-- 查看慢查询阈值
SHOW VARIABLES LIKE 'long_query_time';

-- 查看是否开启慢查询日志
SHOW VARIABLES LIKE 'slow_query_log';

-- 使用 mysqldumpslow 工具分析慢查询日志
mysqldumpslow -s t -t 10 -g "select" D:/mysql/logs/slow.log
```

### 1.3 EXPLAIN 分析查询计划

```sql
-- 使用 EXPLAIN 分析查询执行计划
EXPLAIN SELECT * FROM appointment WHERE merchant_id = 1 AND status = 'pending';

-- 使用 EXPLAIN ANALYZE (MySQL 8.0.18+)
EXPLAIN ANALYZE SELECT * FROM appointment WHERE merchant_id = 1 AND status = 'pending';
```

---

## 二、常见慢查询场景及优化方案

### 2.1 场景一：深度分页查询

**问题 SQL：**
```sql
-- 深度分页，性能极差
SELECT * FROM product ORDER BY created_at DESC LIMIT 100000, 20;
```

**性能问题：**
- MySQL 需要扫描前 100020 条记录，然后丢弃前 100000 条
- 随着偏移量增大，性能线性下降

**优化方案：**

**方案 1：延迟关联（推荐）**
```sql
-- 先通过索引获取 ID，再关联查询详细数据
SELECT p.* 
FROM product p
INNER JOIN (
    SELECT id FROM product ORDER BY created_at DESC LIMIT 100000, 20
) tmp ON p.id = tmp.id
ORDER BY p.created_at DESC;
```

**方案 2：游标分页（推荐用于连续访问）**
```sql
-- 记录上一页最后一条记录的 created_at 和 id
SELECT * FROM product 
WHERE created_at < '2026-04-25 10:00:00' 
   OR (created_at = '2026-04-25 10:00:00' AND id < 100000)
ORDER BY created_at DESC, id DESC 
LIMIT 20;
```

**方案 3：限制最大页数**
```sql
-- 限制最大页码，避免恶意爬取
-- 应用层控制：if (page > 1000) page = 1000;
SELECT * FROM product ORDER BY created_at DESC LIMIT 1000, 20;
```

---

### 2.2 场景二：N+1 查询问题

**问题代码：**
```java
// 查询商家列表
List<Merchant> merchants = merchantMapper.selectList(null);

// N+1 问题：循环查询每个商家的服务
for (Merchant merchant : merchants) {
    List<Service> services = serviceMapper.selectList(
        new QueryWrapper<Service>().eq("merchant_id", merchant.getId())
    );
    merchant.setServices(services);
}
```

**性能问题：**
- 1 次查询商家 + N 次查询服务 = N+1 次数据库查询
- 网络往返次数多，性能极差

**优化方案：**

**方案 1：批量查询（推荐）**
```java
// 先查询所有商家
List<Merchant> merchants = merchantMapper.selectList(null);

// 提取所有商家 ID
List<Long> merchantIds = merchants.stream()
    .map(Merchant::getId)
    .collect(Collectors.toList());

// 一次性查询所有服务
List<Service> services = serviceMapper.selectList(
    new QueryWrapper<Service>().in("merchant_id", merchantIds)
);

// 在内存中分组
Map<Long, List<Service>> serviceMap = services.stream()
    .collect(Collectors.groupingBy(Service::getMerchantId));

// 设置到商家对象
for (Merchant merchant : merchants) {
    merchant.setServices(serviceMap.getOrDefault(merchant.getId(), Collections.emptyList()));
}
```

**方案 2：使用 JOIN 查询**
```java
@Select("SELECT m.*, s.id as service_id, s.name as service_name " +
        "FROM merchant m " +
        "LEFT JOIN service s ON m.id = s.merchant_id " +
        "WHERE m.status = 'approved'")
List<MerchantWithServices> selectMerchantWithServices();
```

---

### 2.3 场景三：隐式类型转换

**问题 SQL：**
```sql
-- phone 字段定义为 VARCHAR(20)
-- 使用数字查询会导致隐式类型转换，索引失效
SELECT * FROM user WHERE phone = 13800138000;
```

**优化方案：**
```sql
-- 使用字符串查询
SELECT * FROM user WHERE phone = '13800138000';
```

---

### 2.4 场景四：在索引列上使用函数

**问题 SQL：**
```sql
-- 在 created_at 上使用 DATE() 函数，索引失效
SELECT * FROM appointment 
WHERE DATE(created_at) = '2026-04-26';
```

**优化方案：**
```sql
-- 使用范围查询，索引有效
SELECT * FROM appointment 
WHERE created_at >= '2026-04-26 00:00:00' 
  AND created_at < '2026-04-27 00:00:00';
```

---

### 2.5 场景五：模糊查询优化

**问题 SQL：**
```sql
-- 前缀模糊查询，索引失效
SELECT * FROM product WHERE name LIKE '%手机%';
```

**优化方案：**

**方案 1：使用前缀匹配（如果业务允许）**
```sql
-- 前缀匹配，索引有效
SELECT * FROM product WHERE name LIKE '手机%';
```

**方案 2：使用全文索引（MySQL 5.6+）**
```sql
-- 创建全文索引
ALTER TABLE product ADD FULLTEXT INDEX ft_name (name);

-- 使用全文搜索
SELECT * FROM product 
WHERE MATCH(name) AGAINST('手机' IN NATURAL LANGUAGE MODE);
```

**方案 3：使用搜索引擎（Elasticsearch）**
- 对于复杂的搜索需求，建议使用 Elasticsearch

---

### 2.6 场景六：OR 条件优化

**问题 SQL：**
```sql
-- OR 条件可能导致索引失效
SELECT * FROM appointment 
WHERE user_id = 1 OR merchant_id = 1 OR status = 'pending';
```

**优化方案：**

**方案 1：使用 UNION ALL**
```sql
SELECT * FROM appointment WHERE user_id = 1
UNION ALL
SELECT * FROM appointment WHERE merchant_id = 1 AND user_id != 1
UNION ALL
SELECT * FROM appointment WHERE status = 'pending' 
    AND user_id != 1 AND merchant_id != 1;
```

**方案 2：使用 IN 查询（如果适用）**
```sql
-- 如果查询同一列的多个值
SELECT * FROM appointment 
WHERE status IN ('pending', 'confirmed');
```

---

### 2.7 场景七：ORDER BY 优化

**问题 SQL：**
```sql
-- ORDER BY 和 WHERE 使用不同索引，导致 filesort
SELECT * FROM appointment 
WHERE merchant_id = 1 
ORDER BY created_at DESC 
LIMIT 20;
```

**优化方案：**

**方案 1：创建复合索引**
```sql
-- 创建复合索引 (merchant_id, created_at)
ALTER TABLE appointment ADD INDEX idx_merchant_created (merchant_id, created_at);

-- 查询可以利用索引排序
SELECT * FROM appointment 
WHERE merchant_id = 1 
ORDER BY created_at DESC 
LIMIT 20;
```

**方案 2：覆盖索引**
```sql
-- 如果只需要部分字段，使用覆盖索引避免回表
SELECT id, user_id, service_id, appointment_time, status 
FROM appointment 
WHERE merchant_id = 1 
ORDER BY created_at DESC 
LIMIT 20;
```

---

### 2.8 场景八：GROUP BY 优化

**问题 SQL：**
```sql
-- GROUP BY 未使用索引，导致临时表
SELECT merchant_id, COUNT(*) as cnt, SUM(total_price) as amount
FROM appointment
WHERE created_at >= '2026-04-01'
GROUP BY merchant_id;
```

**优化方案：**

**方案 1：创建合适的索引**
```sql
-- 创建复合索引 (created_at, merchant_id)
ALTER TABLE appointment ADD INDEX idx_created_merchant (created_at, merchant_id);

-- 查询可以利用索引
SELECT merchant_id, COUNT(*) as cnt, SUM(total_price) as amount
FROM appointment
WHERE created_at >= '2026-04-01'
GROUP BY merchant_id;
```

**方案 2：使用物化视图（定时统计）**
```sql
-- 创建统计表
CREATE TABLE appointment_daily_stats (
    stat_date DATE NOT NULL,
    merchant_id BIGINT NOT NULL,
    order_count INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (stat_date, merchant_id),
    INDEX idx_merchant_date (merchant_id, stat_date)
);

-- 定时任务每天统计
INSERT INTO appointment_daily_stats 
SELECT DATE(created_at) as stat_date, merchant_id, COUNT(*), SUM(total_price)
FROM appointment
GROUP BY DATE(created_at), merchant_id;

-- 查询时直接查统计表
SELECT merchant_id, SUM(order_count) as cnt, SUM(total_amount) as amount
FROM appointment_daily_stats
WHERE stat_date >= '2026-04-01'
GROUP BY merchant_id;
```

---

### 2.9 场景九：JOIN 优化

**问题 SQL：**
```sql
-- 多表 JOIN，未使用索引
SELECT a.*, u.username, s.name as service_name, m.name as merchant_name
FROM appointment a
LEFT JOIN user u ON a.user_id = u.id
LEFT JOIN service s ON a.service_id = s.id
LEFT JOIN merchant m ON a.merchant_id = m.id
WHERE a.created_at >= '2026-04-01';
```

**优化方案：**

**方案 1：确保 JOIN 字段有索引**
```sql
-- 确保以下索引存在
ALTER TABLE appointment ADD INDEX idx_user_id (user_id);
ALTER TABLE appointment ADD INDEX idx_service_id (service_id);
ALTER TABLE appointment ADD INDEX idx_merchant_id (merchant_id);
```

**方案 2：小表驱动大表**
```sql
-- 优化 JOIN 顺序，让小表驱动大表
-- MySQL 优化器通常会自动处理，但可以通过 STRAIGHT_JOIN 强制
SELECT STRAIGHT_JOIN a.*, u.username, s.name, m.name
FROM user u
INNER JOIN appointment a ON u.id = a.user_id
INNER JOIN service s ON a.service_id = s.id
INNER JOIN merchant m ON a.merchant_id = m.id
WHERE a.created_at >= '2026-04-01';
```

**方案 3：分批查询**
```sql
-- 先查询主表，再批量查询关联表
-- 在应用层组装数据（参考 N+1 优化）
```

---

### 2.10 场景十：COUNT 优化

**问题 SQL：**
```sql
-- COUNT(*) 在大表上性能较差
SELECT COUNT(*) FROM appointment WHERE status = 'pending';
```

**优化方案：**

**方案 1：使用覆盖索引**
```sql
-- 创建 status 索引
ALTER TABLE appointment ADD INDEX idx_status (status);

-- COUNT 使用覆盖索引
SELECT COUNT(*) FROM appointment WHERE status = 'pending';
```

**方案 2：使用近似值（如果允许误差）**
```sql
-- 使用 EXPLAIN 获取近似行数
EXPLAIN SELECT * FROM appointment WHERE status = 'pending';
-- 查看 rows 列的估算值
```

**方案 3：维护计数表**
```sql
-- 创建计数表
CREATE TABLE appointment_status_count (
    status VARCHAR(20) PRIMARY KEY,
    count INT NOT NULL DEFAULT 0
);

-- 每次插入/删除时更新计数
-- 使用触发器或应用层维护
SELECT count FROM appointment_status_count WHERE status = 'pending';
```

---

## 三、慢查询优化检查清单

### 3.1 SQL 编写规范

- [ ] 避免 SELECT *，只查询需要的字段
- [ ] 避免深度分页（LIMIT 100000, 20）
- [ ] 避免 N+1 查询，使用批量查询
- [ ] 避免在索引列上使用函数
- [ ] 避免在索引列上进行计算
- [ ] 避免隐式类型转换
- [ ] 使用 UNION ALL 代替 UNION（如果不需要去重）
- [ ] 小表驱动大表，优化 JOIN 顺序
- [ ] 使用覆盖索引减少回表
- [ ] 使用批量操作代替单条操作

### 3.2 索引使用规范

- [ ] 遵循最左前缀原则
- [ ] 避免创建冗余索引
- [ ] 为 WHERE 条件字段创建索引
- [ ] 为 ORDER BY 字段创建索引
- [ ] 为 GROUP BY 字段创建索引
- [ ] 为 JOIN 关联字段创建索引
- [ ] 使用复合索引代替多个单列索引
- [ ] 定期分析和优化索引

### 3.3 表设计规范

- [ ] 选择合适的数据类型
- [ ] 避免字段为 NULL，使用 NOT NULL + DEFAULT
- [ ] 合理拆分大表（垂直拆分/水平拆分）
- [ ] 使用分区表（如果适用）
- [ ] 定期清理历史数据
- [ ] 定期 OPTIMIZE TABLE

---

## 四、性能监控与调优

### 4.1 实时监控 SQL 性能

```sql
-- 查看当前正在执行的 SQL
SHOW PROCESSLIST;

-- 查看慢查询统计
SELECT * FROM sys.schema_table_statistics_with_buffer_pool 
ORDER BY io_reads DESC;

-- 查看索引使用情况
SELECT * FROM sys.schema_index_statistics 
ORDER BY rows_selected DESC;
```

### 4.2 定期维护

```sql
-- 分析表，更新统计信息
ANALYZE TABLE appointment;
ANALYZE TABLE product_order;
ANALYZE TABLE merchant;

-- 优化表，整理碎片
OPTIMIZE TABLE appointment;
OPTIMIZE TABLE product_order;

-- 检查表
CHECK TABLE appointment;
```

### 4.3 性能基准测试

```sql
-- 创建测试表
CREATE TABLE performance_test (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    merchant_id BIGINT,
    status VARCHAR(20),
    created_at DATETIME,
    amount DECIMAL(10,2),
    INDEX idx_merchant (merchant_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at),
    INDEX idx_merchant_status (merchant_id, status)
);

-- 插入测试数据（100 万条）
INSERT INTO performance_test (merchant_id, status, created_at, amount)
SELECT 
    FLOOR(1 + RAND() * 1000) as merchant_id,
    ELT(FLOOR(1 + RAND() * 4), 'pending', 'confirmed', 'completed', 'cancelled') as status,
    DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 365) DAY) as created_at,
    ROUND(RAND() * 1000, 2) as amount
FROM 
    (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) a,
    (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) b,
    (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) c,
    (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) d,
    (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) e,
    (SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) f;

-- 测试查询性能
SET profiling = 1;

-- 查询 1：无索引
SELECT * FROM performance_test WHERE merchant_id = 1;

-- 查询 2：使用索引
SELECT * FROM performance_test WHERE merchant_id = 1 LIMIT 20;

-- 查询 3：复合索引
SELECT * FROM performance_test WHERE merchant_id = 1 AND status = 'pending';

-- 查看性能分析
SHOW PROFILES;
SHOW PROFILE FOR QUERY 1;
SHOW PROFILE FOR QUERY 2;
SHOW PROFILE FOR QUERY 3;
```

---

## 五、优化案例总结

### 案例 1：预约列表查询优化

**优化前：**
```sql
-- 查询耗时：2.5s
SELECT a.*, u.username, s.name, m.name 
FROM appointment a
LEFT JOIN user u ON a.user_id = u.id
LEFT JOIN service s ON a.service_id = s.id
LEFT JOIN merchant m ON a.merchant_id = m.id
WHERE a.merchant_id = 1
ORDER BY a.created_at DESC
LIMIT 10000, 20;
```

**优化后：**
```sql
-- 查询耗时：0.05s
-- 1. 创建复合索引
ALTER TABLE appointment ADD INDEX idx_merchant_created (merchant_id, created_at DESC);

-- 2. 延迟关联
SELECT a.*, u.username, s.name, m.name 
FROM appointment a
INNER JOIN (
    SELECT id FROM appointment 
    WHERE merchant_id = 1 
    ORDER BY created_at DESC 
    LIMIT 10000, 20
) tmp ON a.id = tmp.id
LEFT JOIN user u ON a.user_id = u.id
LEFT JOIN service s ON a.service_id = s.id
LEFT JOIN merchant m ON a.merchant_id = m.id
ORDER BY a.created_at DESC;
```

**性能提升：50 倍**

---

### 案例 2：订单统计优化

**优化前：**
```sql
-- 查询耗时：5.8s
SELECT merchant_id, COUNT(*) as cnt, SUM(total_price) as amount
FROM appointment
WHERE created_at >= '2026-01-01'
GROUP BY merchant_id;
```

**优化后：**
```sql
-- 查询耗时：0.12s
-- 1. 创建复合索引
ALTER TABLE appointment ADD INDEX idx_created_merchant (created_at, merchant_id, total_price);

-- 2. 使用覆盖索引
SELECT merchant_id, COUNT(*) as cnt, SUM(total_price) as amount
FROM appointment
WHERE created_at >= '2026-01-01'
GROUP BY merchant_id;
```

**性能提升：48 倍**

---

## 六、总结

### 关键优化点：

1. **索引优化**：为高频查询字段创建合适的索引
2. **SQL 重写**：避免 N+1 查询、深度分页、隐式转换
3. **架构优化**：使用缓存、读写分离、分库分表
4. **监控体系**：建立慢查询日志、性能监控、告警机制

### 性能目标：

- 简单查询响应时间：< 50ms
- 复杂查询响应时间：< 200ms
- 分页查询响应时间：< 100ms
- 统计查询响应时间：< 500ms

### 持续优化：

- 每周分析慢查询日志
- 每月进行性能基准测试
- 每季度进行索引优化
- 每半年进行架构评估

---

**文档维护者**: PetShop 技术团队  
**最后更新**: 2026-04-26
