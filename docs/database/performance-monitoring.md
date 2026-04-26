# ================================================================
# 数据库性能监控配置
# Database Performance Monitoring Configuration
# 
# 任务：14.3 - 数据库优化
# 版本：1.0.0
# 创建日期：2026-04-26
# 说明：配置数据库性能监控和慢查询日志
# ================================================================

## 一、MySQL 慢查询日志配置

### 1.1 MySQL 配置文件 (my.ini / my.cnf)

```ini
[mysqld]
# ==================== 慢查询日志配置 ====================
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

# 最小记录行数（0 表示记录所有）
min_examined_row_limit = 0

# ==================== 二进制日志配置 ====================
# 开启二进制日志
log_bin = D:/mysql/logs/mysql-bin.log
binlog_format = ROW
expire_logs_days = 7
max_binlog_size = 100M

# ==================== 错误日志配置 ====================
log_error = D:/mysql/logs/error.log

# ==================== 通用查询日志（可选，性能影响较大） ====================
# general_log = 0
# general_log_file = D:/mysql/logs/general.log

# ==================== 性能相关配置 ====================
# 最大连接数
max_connections = 200

# 连接超时时间
connect_timeout = 10

# 等待超时时间
wait_timeout = 28800
interactive_timeout = 28800

# 表缓存
table_open_cache = 2000
table_definition_cache = 2000

# 排序缓存
sort_buffer_size = 2M
read_buffer_size = 2M
read_rnd_buffer_size = 8M
join_buffer_size = 4M

# 线程缓存
thread_cache_size = 64

# 查询缓存（MySQL 5.7 及以下版本）
# query_cache_type = 1
# query_cache_size = 128M
# query_cache_min_res_unit = 2k

# InnoDB 相关配置
innodb_buffer_pool_size = 2G
innodb_buffer_pool_instances = 4
innodb_log_file_size = 256M
innodb_log_buffer_size = 16M
innodb_flush_log_at_trx_commit = 1
innodb_lock_wait_timeout = 50
innodb_file_per_table = 1

# ==================== 监控相关 ====================
# 性能模式
performance_schema = ON
performance_schema_instrument = '%=on'

# 统计信息持久化
persisted_globals_load = ON
```

---

## 二、数据库监控 SQL 脚本

### 2.1 查看当前慢查询统计

```sql
-- 查看慢查询日志配置
SHOW VARIABLES LIKE 'slow_query_log%';
SHOW VARIABLES LIKE 'long_query_time';
SHOW VARIABLES LIKE 'log_queries_not_using_indexes';

-- 查看慢查询数量
SHOW GLOBAL STATUS LIKE 'Slow_queries';

-- 查看当前正在执行的查询
SHOW PROCESSLIST;

-- 查看当前连接数
SHOW STATUS LIKE 'Threads_connected';
SHOW VARIABLES LIKE 'max_connections';
```

### 2.2 分析慢查询日志

```bash
# 使用 mysqldumpslow 工具分析慢查询日志

# 按查询时间排序，显示前 10 条
mysqldumpslow -s t -t 10 D:/mysql/logs/slow.log

# 按返回记录集大小排序
mysqldumpslow -s r -t 10 D:/mysql/logs/slow.log

# 按锁定时间排序
mysqldumpslow -s l -t 10 D:/mysql/logs/slow.log

# 只查看 SELECT 查询
mysqldumpslow -s t -t 10 -g "select" D:/mysql/logs/slow.log

# 包含详细信息的分析
mysqldumpslow -s t -t 20 -a D:/mysql/logs/slow.log
```

### 2.3 使用 performance_schema 分析

```sql
-- 启用 performance_schema 中的事件统计
UPDATE performance_schema.setup_consumers SET ENABLED = 'YES' WHERE NAME LIKE '%statements%';
UPDATE performance_schema.setup_instruments SET ENABLED = 'YES' WHERE NAME LIKE '%statements%';

-- 查看最慢的 SQL 语句
SELECT 
    DIGEST_TEXT AS query,
    COUNT_STAR AS executions,
    ROUND(SUM_TIMER_WAIT / 1000000000000, 2) AS total_latency_sec,
    ROUND(AVG_TIMER_WAIT / 1000000000000, 2) AS avg_latency_sec,
    ROUND(MAX_TIMER_WAIT / 1000000000000, 2) AS max_latency_sec,
    SUM_ROWS_EXAMINED AS rows_examined,
    SUM_ROWS_SENT AS rows_sent,
    SUM_CREATED_TMP_DISK_TABLES AS tmp_disk_tables,
    SUM_SORT_MERGE_PASSES AS sort_merge_passes
FROM performance_schema.events_statements_summary_by_digest
ORDER BY SUM_TIMER_WAIT DESC
LIMIT 20;

-- 查看使用临时表的 SQL
SELECT 
    DIGEST_TEXT AS query,
    SUM_CREATED_TMP_TABLES AS tmp_tables,
    SUM_CREATED_TMP_DISK_TABLES AS tmp_disk_tables
FROM performance_schema.events_statements_summary_by_digest
WHERE SUM_CREATED_TMP_DISK_TABLES > 0
ORDER BY SUM_CREATED_TMP_DISK_TABLES DESC
LIMIT 20;

-- 查看全表扫描的 SQL
SELECT 
    DIGEST_TEXT AS query,
    SUM_ROWS_EXAMINED AS rows_examined,
    SUM_ROWS_SENT AS rows_sent
FROM performance_schema.events_statements_summary_by_digest
WHERE SUM_SELECT_SCAN > 0
ORDER BY SUM_ROWS_EXAMINED DESC
LIMIT 20;
```

### 2.4 索引使用情况分析

```sql
-- 查看表的索引使用情况
SELECT 
    TABLE_SCHEMA,
    TABLE_NAME,
    INDEX_NAME,
    SEQ_IN_INDEX,
    COLUMN_NAME,
    CARDINALITY,
    SUB_PART,
    NULLABLE
FROM INFORMATION_SCHEMA.STATISTICS
WHERE TABLE_SCHEMA = 'petshop'
ORDER BY TABLE_NAME, INDEX_NAME;

-- 查看未使用的索引
SELECT 
    OBJECT_SCHEMA,
    OBJECT_NAME,
    INDEX_NAME,
    COUNT_STAR,
    SUM_TIMER_WAIT
FROM performance_schema.table_io_waits_summary_by_index_usage
WHERE COUNT_STAR = 0
  AND OBJECT_SCHEMA = 'petshop'
  AND INDEX_NAME != 'PRIMARY';

-- 查看索引使用统计
SELECT 
    OBJECT_SCHEMA AS database_name,
    OBJECT_NAME AS table_name,
    INDEX_NAME,
    COUNT_STAR AS access_count,
    ROUND(SUM_TIMER_WAIT / 1000000000000, 2) AS total_latency_sec,
    ROUND(AVG_TIMER_WAIT / 1000000000000, 2) AS avg_latency_sec
FROM performance_schema.table_io_waits_summary_by_index_usage
WHERE OBJECT_SCHEMA = 'petshop'
ORDER BY COUNT_STAR DESC
LIMIT 20;
```

### 2.5 表空间分析

```sql
-- 查看表空间大小
SELECT 
    TABLE_SCHEMA AS database_name,
    TABLE_NAME,
    ENGINE,
    ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS total_size_mb,
    ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_size_mb,
    ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_size_mb,
    TABLE_ROWS,
    DATA_FREE,
    CREATE_TIME,
    UPDATE_TIME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'petshop'
ORDER BY total_size_mb DESC
LIMIT 20;

-- 查看表碎片
SELECT 
    TABLE_SCHEMA,
    TABLE_NAME,
    ENGINE,
    ROUND(DATA_FREE / 1024 / 1024, 2) AS free_space_mb,
    ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS total_size_mb,
    ROUND(DATA_FREE / (DATA_LENGTH + INDEX_LENGTH) * 100, 2) AS fragmentation_percent
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'petshop'
  AND DATA_FREE > 0
ORDER BY fragmentation_percent DESC;
```

---

## 三、数据库性能监控脚本

### 3.1 实时监控脚本 (monitor_db.sh / monitor_db.ps1)

```powershell
# PowerShell 版本
# monitor_db.ps1

$mysqlHost = "localhost"
$mysqlPort = "3306"
$mysqlUser = "root"
$mysqlPassword = "123456"
$mysqlDatabase = "petshop"

# 查询当前连接数
$connectionQuery = "SHOW STATUS LIKE 'Threads_connected';"
$connections = mysql -h$mysqlHost -P$mysqlPort -u$mysqlUser -p$mysqlPassword -N -e "$connectionQuery"

# 查询慢查询数量
$slowQueryQuery = "SHOW GLOBAL STATUS LIKE 'Slow_queries';"
$slowQueries = mysql -h$mysqlHost -P$mysqlPort -u$mysqlUser -p$mysqlPassword -N -e "$slowQueryQuery"

# 查询当前活动连接
$processQuery = "SELECT COUNT(*) FROM INFORMATION_SCHEMA.PROCESSLIST WHERE COMMAND != 'Sleep';"
$activeConnections = mysql -h$mysqlHost -P$mysqlPort -u$mysqlUser -p$mysqlPassword -N -e "$processQuery" $mysqlDatabase

Write-Host "=== PetShop 数据库监控 ==="
Write-Host "时间：$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host "当前连接数：$connections"
Write-Host "活动连接数：$activeConnections"
Write-Host "慢查询总数：$slowQueries"
Write-Host ""

# 检查是否超过阈值
if ([int]$connections -gt 150) {
    Write-Warning "连接数超过阈值 (150)！"
}

if ([int]$activeConnections -gt 50) {
    Write-Warning "活动连接数超过阈值 (50)！"
}
```

### 3.2 定时统计脚本

```sql
-- 创建统计表
CREATE TABLE IF NOT EXISTS db_performance_stats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stat_time DATETIME NOT NULL,
    threads_connected INT,
    threads_running INT,
    threads_created INT,
    connections INT,
    aborted_connects INT,
    slow_queries INT,
    questions INT,
    queries INT,
    com_select INT,
    com_insert INT,
    com_update INT,
    com_delete INT,
    bytes_received BIGINT,
    bytes_sent BIGINT,
    created_tmp_disk_tables INT,
    created_tmp_tables INT,
    sort_merge_passes INT,
    sort_rows INT,
    table_locks_waited INT,
    innodb_buffer_pool_reads BIGINT,
    innodb_buffer_pool_read_requests BIGINT,
    innodb_rows_read BIGINT,
    innodb_rows_inserted BIGINT,
    innodb_rows_updated BIGINT,
    innodb_rows_deleted BIGINT,
    INDEX idx_stat_time (stat_time)
);

-- 创建存储过程收集统计信息
DELIMITER $$

CREATE PROCEDURE collect_db_stats()
BEGIN
    INSERT INTO db_performance_stats (
        stat_time,
        threads_connected,
        threads_running,
        slow_queries,
        questions,
        queries,
        com_select,
        com_insert,
        com_update,
        com_delete,
        bytes_received,
        bytes_sent,
        created_tmp_disk_tables,
        created_tmp_tables,
        innodb_buffer_pool_reads,
        innodb_buffer_pool_read_requests,
        innodb_rows_read,
        innodb_rows_inserted,
        innodb_rows_updated,
        innodb_rows_deleted
    )
    SELECT 
        NOW(),
        SUM(CASE WHEN VARIABLE_NAME = 'Threads_connected' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Threads_running' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Slow_queries' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Questions' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Queries' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Com_select' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Com_insert' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Com_update' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Com_delete' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Bytes_received' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Bytes_sent' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Created_tmp_disk_tables' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Created_tmp_tables' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Innodb_buffer_pool_reads' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Innodb_buffer_pool_read_requests' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Innodb_rows_read' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Innodb_rows_inserted' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Innodb_rows_updated' THEN VARIABLE_VALUE ELSE 0 END),
        SUM(CASE WHEN VARIABLE_NAME = 'Innodb_rows_deleted' THEN VARIABLE_VALUE ELSE 0 END)
    FROM INFORMATION_SCHEMA.GLOBAL_STATUS;
END$$

DELIMITER ;

-- 创建事件定时收集（每 5 分钟）
CREATE EVENT IF NOT EXISTS collect_db_stats_event
ON SCHEDULE EVERY 5 MINUTE
DO CALL collect_db_stats();
```

---

## 四、数据库性能优化建议

### 4.1 日常维护

1. **每天检查慢查询日志**
   - 分析新增的慢查询
   - 优化执行时间超过 1 秒的查询

2. **每周检查索引使用情况**
   - 删除未使用的索引
   - 添加缺失的索引
   - 优化复合索引顺序

3. **每月进行表维护**
   - ANALYZE TABLE 更新统计信息
   - OPTIMIZE TABLE 整理碎片
   - CHECK TABLE 检查表健康状态

### 4.2 性能基准

- 简单查询响应时间：< 50ms
- 复杂查询响应时间：< 200ms
- 分页查询响应时间：< 100ms
- 统计查询响应时间：< 500ms
- 慢查询比例：< 1%
- 索引命中率：> 95%

### 4.3 告警阈值

- 连接数使用率：> 80% 警告，> 95% 严重
- 慢查询速率：> 1 次/秒 警告
- CPU 使用率：> 80% 警告，> 95% 严重
- 内存使用率：> 85% 警告
- 磁盘使用率：> 85% 警告
- 主从复制延迟：> 60 秒 警告

---

**文档维护者**: PetShop 技术团队  
**最后更新**: 2026-04-26
