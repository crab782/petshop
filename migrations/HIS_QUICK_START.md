# HIS 系统数据库快速使用指南

## 快速开始

### 1. 环境要求
- MySQL 8.0+
- 可用磁盘空间：至少 1GB
- 内存：建议 4GB 以上

### 2. 数据库创建

```powershell
# 登录 MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE petshop_his 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

# 授权（可选）
GRANT ALL PRIVILEGES ON petshop_his.* TO 'petshop'@'localhost' IDENTIFIED BY 'your_password';
FLUSH PRIVILEGES;
```

### 3. 执行迁移

```powershell
# 方式一：使用命令行
cd e:\g\petshop\migrations
mysql -u root -p petshop_his < his_main.sql

# 方式二：使用 MySQL Workbench
# 打开 SQL 脚本文件，选择 petshop_his schema，执行
```

### 4. 验证安装

```sql
USE petshop_his;

-- 查看创建的表
SHOW TABLES;

-- 应该看到 44 张表
-- medical_record, diagnosis, prescription, drug, hospitalization, etc.

-- 查看基础数据
SELECT * FROM drug_category LIMIT 5;
SELECT * FROM examination_item LIMIT 5;
SELECT * FROM treatment_item LIMIT 5;
```

---

## 常用 SQL 操作

### 病历管理

```sql
-- 创建新病历
INSERT INTO medical_record (
    record_no, pet_id, user_id, merchant_id,
    visit_type, chief_complaint, attending_doctor
) VALUES (
    CONCAT('MR', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s')),
    1,  -- pet_id
    1,  -- user_id
    1,  -- merchant_id
    'initial',
    '发烧、呕吐',
    1   -- doctor_id
);

-- 查询病历详情
SELECT 
    mr.record_no,
    p.name AS pet_name,
    u.username AS owner_name,
    mr.chief_complaint,
    mr.created_at
FROM medical_record mr
LEFT JOIN pet p ON mr.pet_id = p.id
LEFT JOIN user u ON mr.user_id = u.id
WHERE mr.id = 1;

-- 创建诊断
INSERT INTO diagnosis (
    record_id, diagnosis_type, diagnosis_code,
    diagnosis_name, is_primary, doctor_id
) VALUES (
    1, 'initial', 'A01',
    '急性胃肠炎', TRUE, 1
);
```

### 处方管理

```sql
-- 创建处方
INSERT INTO prescription (
    prescription_no, record_id, merchant_id, pet_id,
    prescription_type, diagnosis, prescribed_by
) VALUES (
    CONCAT('RX', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s')),
    1, 1, 1,
    'medicine',
    '急性胃肠炎',
    1
);

-- 添加处方药品
INSERT INTO prescription_item (
    prescription_id, item_type, item_id,
    item_name, quantity, unit_price,
    usage, dosage, frequency
) VALUES (
    1, 'medicine', 100,
    '阿莫西林胶囊', 10, 5.00,
    '口服', '1 粒', '每日 3 次'
);

-- 更新处方状态
UPDATE prescription 
SET status = 'approved', approved_by = 2, approved_at = NOW()
WHERE id = 1;
```

### 药品库存管理

```sql
-- 药品入库
INSERT INTO drug_inbound (
    inbound_no, merchant_id, inbound_type,
    supplier_id, total_amount, status
) VALUES (
    CONCAT('IN', DATE_FORMAT(NOW(), '%Y%m%d')),
    1, 'purchase',
    1, 10000.00, 'pending'
);

-- 添加入库明细
INSERT INTO drug_inbound_item (
    inbound_id, drug_id, batch_no,
    production_date, expiry_date,
    quantity, unit_cost
) VALUES (
    1, 1, '20260101',
    '2026-01-01', '2028-01-01',
    100, 3.50
);

-- 更新库存（使用存储过程）
CALL sp_update_drug_inventory(
    1,              -- inventory_id
    100,            -- quantity_change
    'inbound',      -- transaction_type
    1,              -- operator_id
    '采购入库'      -- note
);

-- 查询药品库存
SELECT 
    d.drug_code,
    d.drug_name,
    d.specification,
    SUM(di.current_quantity) AS total_stock,
    SUM(di.available_quantity) AS available,
    MIN(di.expiry_date) AS nearest_expiry
FROM drug d
LEFT JOIN drug_inventory di ON d.id = di.drug_id
WHERE d.merchant_id = 1
GROUP BY d.id;
```

### 检查检验

```sql
-- 创建检查申请
INSERT INTO examination_order (
    order_no, record_id, merchant_id, pet_id,
    examination_type, priority, ordered_by
) VALUES (
    CONCAT('EO', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s')),
    1, 1, 1,
    'lab', 'routine',
    1
);

-- 添加检查项目
INSERT INTO examination_order_item (
    order_id, item_id, item_code,
    item_name, unit_price, quantity
) VALUES (
    1, 1, 'LAB001',
    '血常规', 50.00, 1
);

-- 录入检查结果
INSERT INTO examination_result (
    order_item_id, order_id, item_id,
    result_value, result_numeric,
    abnormal_flag, unit
) VALUES (
    1, 1, 1,
    '白细胞偏高', 15.5,
    'high', '10^9/L'
);
```

### 住院管理

```sql
-- 办理住院
INSERT INTO hospitalization (
    admission_no, record_id, merchant_id, pet_id,
    owner_name, owner_phone,
    admission_date, admission_diagnosis,
    ward_type, bed_no, nursing_level,
    attending_doctor, deposit_amount
) VALUES (
    CONCAT('AD', DATE_FORMAT(NOW(), '%Y%m%d')),
    1, 1, 1,
    '张三', '13800138000',
    NOW(), '急性胃肠炎',
    'general', '101', 'level2',
    1, 2000.00
);

-- 开立住院医嘱
INSERT INTO hospitalization_order (
    admission_id, order_type, order_category,
    order_content, drug_name, dosage,
    usage, frequency, start_time,
    ordered_by
) VALUES (
    1, 'long_term', 'drug',
    '0.9% 氯化钠注射液 100ml + 头孢曲松 1.0g 静滴',
    '头孢曲松', '1.0g',
    '静脉滴注', '每日 1 次',
    NOW(),
    1
);

-- 记录护理记录
INSERT INTO nursing_record (
    record_no, admission_id, record_id,
    merchant_id, pet_id, nursing_type,
    nursing_level, record_time,
    vital_signs, nursing_measures,
    nurse_id
) VALUES (
    CONCAT('NR', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s')),
    1, 1,
    1, 1, 'routine',
    'level2', NOW(),
    '{"temperature": 39.5, "pulse": 120, "respiratory": 30}',
    '物理降温，密切观察体温变化',
    10
);
```

### 统计查询

```sql
-- 今日就诊统计
SELECT 
    COUNT(*) AS total_visits,
    SUM(CASE WHEN visit_type = 'initial' THEN 1 ELSE 0 END) AS initial_visits,
    SUM(CASE WHEN visit_type = 'follow_up' THEN 1 ELSE 0 END) AS follow_up_visits
FROM medical_record
WHERE DATE(created_at) = CURDATE()
  AND merchant_id = 1;

-- 药品库存预警
SELECT 
    d.drug_code,
    d.drug_name,
    d.specification,
    SUM(di.available_quantity) AS current_stock,
    d.min_stock,
    d.alert_stock,
    CASE 
        WHEN SUM(di.available_quantity) <= 0 THEN '缺货'
        WHEN SUM(di.available_quantity) <= d.min_stock THEN '低于最低库存'
        WHEN SUM(di.available_quantity) <= d.alert_stock THEN '低于预警线'
        ELSE '正常'
    END AS stock_status
FROM drug d
LEFT JOIN drug_inventory di ON d.id = di.drug_id
WHERE d.status = 'active'
GROUP BY d.id
HAVING current_stock <= d.alert_stock;

-- 近效期药品查询
SELECT 
    d.drug_name,
    d.specification,
    di.batch_no,
    di.expiry_date,
    di.current_quantity,
    DATEDIFF(di.expiry_date, NOW()) AS days_to_expiry
FROM drug_inventory di
LEFT JOIN drug d ON di.drug_id = d.id
WHERE di.merchant_id = 1
  AND di.expiry_date <= DATE_ADD(NOW(), INTERVAL 90 DAY)
  AND di.quality_status = 'qualified'
  AND di.current_quantity > 0
ORDER BY di.expiry_date;

-- 住院患者统计
SELECT 
    COUNT(*) AS total_patients,
    SUM(CASE WHEN ward_type = 'general' THEN 1 ELSE 0 END) AS general_ward,
    SUM(CASE WHEN ward_type = 'icu' THEN 1 ELSE 0 END) AS icu_patients,
    AVG(total_cost) AS avg_cost
FROM hospitalization
WHERE status IN ('admitted', 'hospitalized')
  AND merchant_id = 1;
```

---

## 存储过程使用

### 更新药品库存

```sql
-- 入库
CALL sp_update_drug_inventory(
    1,              -- inventory_id
    100,            -- 增加 100 个
    'inbound',      -- 入库类型
    1,              -- 操作人 ID
    '采购入库'      -- 备注
);

-- 出库
CALL sp_update_drug_inventory(
    1,              -- inventory_id
    -5,             -- 减少 5 个
    'prescription', -- 出库类型（处方发药）
    1,              -- 操作人 ID
    '处方发药'      -- 备注
);
```

### 近效期预警检查

```sql
-- 检查未来 90 天内过期的药品
CALL sp_check_drug_expiry(
    1,    -- merchant_id
    90    -- warning_days
);

-- 查看预警结果
SELECT * FROM drug_expiry_warning
WHERE merchant_id = 1 
  AND warning_status = 'pending'
ORDER BY 
  CASE warning_level
    WHEN 'critical' THEN 1
    WHEN 'high' THEN 2
    WHEN 'medium' THEN 3
    WHEN 'low' THEN 4
  END;
```

---

## 视图使用

```sql
-- 药品库存汇总
SELECT * FROM v_drug_inventory_summary
WHERE merchant_id = 1
  AND stock_status != 'normal';

-- 病历汇总
SELECT * FROM v_medical_record_summary
WHERE user_id = 1
ORDER BY visit_date DESC;

-- 处方汇总
SELECT * FROM v_prescription_summary
WHERE merchant_id = 1
  AND prescription_date >= DATE_SUB(NOW(), INTERVAL 7 DAY);

-- 住院患者汇总
SELECT * FROM v_hospitalization_summary
WHERE merchant_id = 1;

-- 检查申请汇总
SELECT * FROM v_examination_order_summary
WHERE status = 'pending';
```

---

## 数据导入导出

### 导出药品数据

```powershell
# 导出药品信息
mysqldump -u root -p petshop_his drug > drug_backup.sql

# 导出为 CSV
SELECT * FROM drug 
INTO OUTFILE 'C:/drug_export.csv'
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n';
```

### 导入基础数据

```sql
-- 导入药品数据
LOAD DATA INFILE 'C:/drug_import.csv'
INTO TABLE drug
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;
```

---

## 性能调优

### 慢查询日志

```sql
-- 开启慢查询日志
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;  -- 超过 2 秒的查询

-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query_log_file';
```

### 索引优化

```sql
-- 分析查询
EXPLAIN SELECT * FROM medical_record
WHERE pet_id = 1 
  AND created_at >= '2026-01-01';

-- 添加索引（如需要）
CREATE INDEX idx_pet_created ON medical_record(pet_id, created_at);
```

---

## 故障排查

### 常见问题

**问题 1**: 外键约束错误
```sql
-- 查看外键约束
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'petshop_his';
```

**问题 2**: 死锁检测
```sql
-- 查看当前锁
SELECT * FROM information_schema.INNODB_TRX;

-- 查看锁等待
SELECT * FROM information_schema.INNODB_LOCK_WAITS;
```

**问题 3**: 表空间不足
```sql
-- 查看表大小
SELECT 
    table_name,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.TABLES
WHERE table_schema = 'petshop_his'
ORDER BY (data_length + index_length) DESC;
```

---

## 备份恢复

### 备份脚本（PowerShell）

```powershell
# backup_his.ps1
$backupDir = "E:\backups\his"
$date = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = "$backupDir\petshop_his_$date.sql"

mysqldump -u root -p'your_password' `
  --single-transaction `
  --routines `
  --triggers `
  petshop_his > $backupFile

# 保留最近 30 天的备份
Get-ChildItem $backupDir -Filter "*.sql" | 
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) } |
  Remove-Item
```

### 恢复数据库

```powershell
# 恢复备份
mysql -u root -p petshop_his < E:\backups\his\petshop_his_20260426_120000.sql
```

---

## 下一步

1. **阅读完整文档**: 查看 `HIS_DATABASE_README.md`
2. **开发后端接口**: 创建 Spring Boot Entity 和 Repository
3. **开发前端页面**: 商家端 HIS 功能模块
4. **集成测试**: 验证业务流程

---

**快速使用指南结束**
