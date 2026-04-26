-- ============================================================
-- 宠物医疗 HIS 系统 - 主迁移文件
-- 创建日期：2026-04-26
-- 版本：1.0.0
-- 字符集：utf8mb4
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 执行各模块迁移脚本
SOURCE his_medical_records.sql;
SOURCE his_examination.sql;
SOURCE his_surgery.sql;
SOURCE his_drug_management.sql;
SOURCE his_treatment.sql;

-- ============================================================
-- 基础数据初始化
-- ============================================================

-- 1. 初始化药品分类数据
INSERT INTO `drug_category` (`category_code`, `category_name`, `level`, `sort_order`) VALUES
('CAT001', '抗微生物药', 1, 1),
('CAT002', '抗寄生虫药', 1, 2),
('CAT003', '麻醉药', 1, 3),
('CAT004', '镇痛药', 1, 4),
('CAT005', '解热镇痛抗炎药', 1, 5),
('CAT006', '心血管系统药', 1, 6),
('CAT007', '呼吸系统药', 1, 7),
('CAT008', '消化系统药', 1, 8),
('CAT009', '泌尿系统药', 1, 9),
('CAT010', '生殖系统药', 1, 10),
('CAT011', '皮质激素类', 1, 11),
('CAT012', '维生素类', 1, 12),
('CAT013', '营养补充剂', 1, 13),
('CAT014', '外用药品', 1, 14),
('CAT015', '消毒防腐药', 1, 15),
('CAT016', '生物制品', 1, 16),
('CAT017', '中成药', 1, 17),
('CAT018', '其他药品', 1, 18);

-- 2. 初始化检查项目分类
INSERT INTO `examination_item` (`item_code`, `item_name`, `category`, `subcategory`, `price`, `status`) VALUES
('LAB001', '血常规', 'lab', '血液学', 50.00, 'active'),
('LAB002', '尿常规', 'lab', '尿液学', 40.00, 'active'),
('LAB003', '粪便常规', 'lab', '粪便学', 30.00, 'active'),
('LAB004', '肝功能', 'lab', '生化', 120.00, 'active'),
('LAB005', '肾功能', 'lab', '生化', 100.00, 'active'),
('LAB006', '血糖', 'lab', '生化', 30.00, 'active'),
('LAB007', '总蛋白', 'lab', '生化', 40.00, 'active'),
('LAB008', '白蛋白', 'lab', '生化', 40.00, 'active'),
('LAB009', '电解质', 'lab', '生化', 80.00, 'active'),
('LAB010', '凝血功能', 'lab', '凝血', 100.00, 'active'),
('IMG001', 'X 光检查（单部位）', 'imaging', 'X 光', 150.00, 'active'),
('IMG002', 'X 光检查（多部位）', 'imaging', 'X 光', 250.00, 'active'),
('IMG003', 'B 超检查（单部位）', 'imaging', '超声', 200.00, 'active'),
('IMG004', 'B 超检查（多部位）', 'imaging', '超声', 350.00, 'active'),
('IMG005', '心电图', 'imaging', '功能', 120.00, 'active'),
('PAT001', '组织病理学检查', 'pathology', '病理', 300.00, 'active'),
('PAT002', '细胞学检查', 'pathology', '病理', 150.00, 'active');

-- 3. 初始化治疗项目
INSERT INTO `treatment_item` (`item_code`, `item_name`, `category`, `price`, `duration`, `status`) VALUES
('TRT001', '静脉注射', 'injection', 30.00, 15, 'active'),
('TRT002', '肌肉注射', 'injection', 20.00, 10, 'active'),
('TRT003', '皮下注射', 'injection', 20.00, 10, 'active'),
('TRT004', '静脉输液', 'infusion', 80.00, 60, 'active'),
('TRT005', '皮下补液', 'infusion', 60.00, 45, 'active'),
('TRT006', '雾化治疗', 'physical', 100.00, 30, 'active'),
('TRT007', '氧气治疗', 'physical', 50.00, 60, 'active'),
('TRT008', '物理降温', 'physical', 40.00, 20, 'active'),
('TRT009', '伤口处理', 'nursing', 50.00, 30, 'active'),
('TRT010', '换药', 'nursing', 30.00, 20, 'active'),
('TRT011', '针灸治疗', 'rehabilitation', 150.00, 40, 'active'),
('TRT012', '理疗', 'rehabilitation', 120.00, 30, 'active');

-- 4. 初始化手术室
INSERT INTO `operating_room` (`room_code`, `room_name`, `room_type`, `floor`, `status`, `merchant_id`) VALUES
('OR001', '第一手术室', 'sterile', 2, 'available', 1),
('OR002', '第二手术室', 'sterile', 2, 'available', 1),
('OR003', '急诊手术室', 'emergency', 1, 'available', 1),
('OR004', '普通手术室', 'general', 2, 'available', 1);

-- ============================================================
-- 视图创建
-- ============================================================

-- 1. 药品库存视图
CREATE OR REPLACE VIEW `v_drug_inventory_summary` AS
SELECT 
    d.id AS drug_id,
    d.drug_code,
    d.drug_name,
    d.specification,
    d.unit,
    d.category_id,
    dc.category_name,
    d.merchant_id,
    SUM(di.current_quantity) AS total_quantity,
    SUM(di.available_quantity) AS available_quantity,
    SUM(di.locked_quantity) AS locked_quantity,
    MIN(di.expiry_date) AS nearest_expiry_date,
    d.min_stock,
    d.alert_stock,
    CASE 
        WHEN SUM(di.available_quantity) <= 0 THEN 'out_of_stock'
        WHEN SUM(di.available_quantity) <= d.min_stock THEN 'below_minimum'
        WHEN SUM(di.available_quantity) <= d.alert_stock THEN 'below_alert'
        ELSE 'normal'
    END AS stock_status
FROM drug d
LEFT JOIN drug_category dc ON d.category_id = dc.id
LEFT JOIN drug_inventory di ON d.id = di.drug_id AND di.quality_status = 'qualified'
WHERE d.status = 'active'
GROUP BY d.id, d.drug_code, d.drug_name, d.specification, d.unit, d.category_id, dc.category_name, d.merchant_id, d.min_stock, d.alert_stock;

-- 2. 病历综合视图
CREATE OR REPLACE VIEW `v_medical_record_summary` AS
SELECT 
    mr.id AS record_id,
    mr.record_no,
    mr.pet_id,
    p.name AS pet_name,
    p.type AS pet_type,
    p.breed AS pet_breed,
    p.age AS pet_age,
    mr.user_id,
    u.username AS owner_name,
    u.phone AS owner_phone,
    mr.merchant_id,
    m.name AS merchant_name,
    mr.visit_type,
    mr.chief_complaint,
    mr.initial_diagnosis,
    mr.status AS record_status,
    mr.attending_doctor,
    mr.created_at AS visit_date,
    (SELECT COUNT(*) FROM consultation_record cr WHERE cr.record_id = mr.id) AS consultation_count,
    (SELECT COUNT(*) FROM prescription p WHERE p.record_id = mr.id) AS prescription_count,
    (SELECT COUNT(*) FROM examination_order eo WHERE eo.record_id = mr.id) AS examination_count
FROM medical_record mr
LEFT JOIN pet p ON mr.pet_id = p.id
LEFT JOIN user u ON mr.user_id = u.id
LEFT JOIN merchant m ON mr.merchant_id = m.id;

-- 3. 处方综合视图
CREATE OR REPLACE VIEW `v_prescription_summary` AS
SELECT 
    p.id AS prescription_id,
    p.prescription_no,
    p.record_id,
    p.merchant_id,
    p.pet_id,
    pet.name AS pet_name,
    p.prescription_type,
    p.diagnosis,
    p.total_amount,
    p.status,
    p.prescribed_by,
    doc.name AS doctor_name,
    p.created_at AS prescription_date,
    COUNT(pi.id) AS item_count,
    SUM(pi.total_price) AS calculated_total
FROM prescription p
LEFT JOIN pet pet ON p.pet_id = pet.id
LEFT JOIN (SELECT id, name FROM merchant WHERE id IN (SELECT id FROM merchant)) doc ON p.prescribed_by = doc.id
LEFT JOIN prescription_item pi ON p.id = pi.prescription_id
GROUP BY p.id, p.prescription_no, p.record_id, p.merchant_id, p.pet_id, pet.name, p.prescription_type, p.diagnosis, p.total_amount, p.status, p.prescribed_by, doc.name, p.created_at;

-- 4. 住院患者视图
CREATE OR REPLACE VIEW `v_hospitalization_summary` AS
SELECT 
    h.id AS hospitalization_id,
    h.admission_no,
    h.pet_id,
    pet.name AS pet_name,
    pet.type AS pet_type,
    h.owner_name,
    h.owner_phone,
    h.merchant_id,
    h.admission_date,
    h.admission_diagnosis,
    h.ward_type,
    h.bed_no,
    h.nursing_level,
    h.attending_doctor,
    h.status,
    h.total_cost,
    h.paid_amount,
    h.balance,
    DATEDIFF(NOW(), h.admission_date) AS hospitalization_days
FROM hospitalization h
LEFT JOIN pet pet ON h.pet_id = pet.id
WHERE h.status IN ('admitted', 'hospitalized');

-- 5. 检查申请视图
CREATE OR REPLACE VIEW `v_examination_order_summary` AS
SELECT 
    eo.id AS order_id,
    eo.order_no,
    eo.record_id,
    eo.pet_id,
    pet.name AS pet_name,
    eo.merchant_id,
    eo.examination_type,
    eo.priority,
    eo.status,
    eo.ordered_by,
    eo.performed_by,
    eo.created_at,
    COUNT(eoi.id) AS item_count,
    SUM(eoi.total_price) AS total_amount
FROM examination_order eo
LEFT JOIN pet pet ON eo.pet_id = pet.id
LEFT JOIN examination_order_item eoi ON eo.id = eoi.order_id
GROUP BY eo.id, eo.order_no, eo.record_id, eo.pet_id, pet.name, eo.merchant_id, eo.examination_type, eo.priority, eo.status, eo.ordered_by, eo.performed_by, eo.created_at;

-- ============================================================
-- 存储过程
-- ============================================================

-- 1. 更新药品库存
DELIMITER //
CREATE PROCEDURE `sp_update_drug_inventory`(
    IN p_inventory_id BIGINT,
    IN p_quantity_change INT,
    IN p_transaction_type VARCHAR(20),
    IN p_operator_id BIGINT,
    IN p_note TEXT
)
BEGIN
    DECLARE v_current_quantity INT;
    DECLARE v_drug_id BIGINT;
    DECLARE v_merchant_id BIGINT;
    DECLARE v_transaction_no VARCHAR(32);
    
    -- 生成交易编号
    SET v_transaction_no = CONCAT('TXN', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s'), FLOOR(RAND() * 1000000));
    
    -- 获取当前库存信息
    SELECT current_quantity, drug_id, merchant_id 
    INTO v_current_quantity, v_drug_id, v_merchant_id
    FROM drug_inventory 
    WHERE id = p_inventory_id;
    
    -- 更新库存
    UPDATE drug_inventory 
    SET current_quantity = current_quantity + p_quantity_change,
        available_quantity = available_quantity + p_quantity_change,
        updated_at = NOW()
    WHERE id = p_inventory_id;
    
    -- 插入库存流水
    INSERT INTO drug_inventory_transaction (
        transaction_no, merchant_id, inventory_id, drug_id, 
        transaction_type, quantity_before, quantity_change, quantity_after,
        operator_id, note
    ) VALUES (
        v_transaction_no, v_merchant_id, p_inventory_id, v_drug_id,
        p_transaction_type, v_current_quantity, p_quantity_change, v_current_quantity + p_quantity_change,
        p_operator_id, p_note
    );
END //
DELIMITER ;

-- 2. 创建近效期药品预警
DELIMITER //
CREATE PROCEDURE `sp_check_drug_expiry`(
    IN p_merchant_id BIGINT,
    IN p_warning_days INT
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_inventory_id BIGINT;
    DECLARE v_drug_id BIGINT;
    DECLARE v_expiry_date DATE;
    DECLARE v_quantity INT;
    DECLARE v_days_to_expiry INT;
    DECLARE v_warning_level VARCHAR(20);
    
    DECLARE cur CURSOR FOR 
        SELECT id, drug_id, expiry_date, current_quantity
        FROM drug_inventory
        WHERE merchant_id = p_merchant_id
          AND quality_status = 'qualified'
          AND current_quantity > 0
          AND expiry_date <= DATE_ADD(NOW(), INTERVAL p_warning_days DAY);
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN cur;
    
    read_loop: LOOP
        FETCH cur INTO v_inventory_id, v_drug_id, v_expiry_date, v_quantity;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        SET v_days_to_expiry = DATEDIFF(v_expiry_date, NOW());
        
        -- 确定预警级别
        CASE 
            WHEN v_days_to_expiry <= 7 THEN SET v_warning_level = 'critical';
            WHEN v_days_to_expiry <= 15 THEN SET v_warning_level = 'high';
            WHEN v_days_to_expiry <= 30 THEN SET v_warning_level = 'medium';
            ELSE SET v_warning_level = 'low';
        END CASE;
        
        -- 插入或更新预警记录
        INSERT INTO drug_expiry_warning (
            merchant_id, inventory_id, drug_id, expiry_date,
            current_quantity, days_to_expiry, warning_level, warning_status
        ) VALUES (
            p_merchant_id, v_inventory_id, v_drug_id, v_expiry_date,
            v_quantity, v_days_to_expiry, v_warning_level, 'pending'
        )
        ON DUPLICATE KEY UPDATE
            days_to_expiry = v_days_to_expiry,
            warning_level = v_warning_level,
            updated_at = NOW();
    END LOOP;
    
    CLOSE cur;
END //
DELIMITER ;

-- ============================================================
-- 触发器
-- ============================================================

-- 1. 药品库存变更触发器
DELIMITER //
CREATE TRIGGER `trg_drug_inventory_update`
AFTER UPDATE ON drug_inventory
FOR EACH ROW
BEGIN
    -- 如果库存变化，记录日志（可根据需要扩展）
    IF OLD.current_quantity != NEW.current_quantity THEN
        -- 可在此添加自动创建预警的逻辑
        IF NEW.expiry_date <= DATE_ADD(NOW(), INTERVAL 30 DAY) AND NEW.quality_status = 'qualified' THEN
            -- 近效期药品，可触发预警
            UPDATE drug_inventory 
            SET note = CONCAT(IFNULL(note, ''), ' 近效期预警')
            WHERE id = NEW.id;
        END IF;
    END IF;
END //
DELIMITER ;

-- 2. 处方状态变更触发器
DELIMITER //
CREATE TRIGGER `trg_prescription_status_change`
AFTER UPDATE ON prescription
FOR EACH ROW
BEGIN
    -- 当处方状态变为已发药时，更新药品库存
    IF OLD.status != 'dispensed' AND NEW.status = 'dispensed' THEN
        -- 锁定库存转为实际出库（具体逻辑需在业务层实现）
        UPDATE prescription
        SET dispensed_at = NOW()
        WHERE id = NEW.id;
    END IF;
END //
DELIMITER ;

-- ============================================================
-- 完成提示
-- ============================================================

SET FOREIGN_KEY_CHECKS = 1;

SELECT 'HIS 系统数据库迁移完成！' AS status;
SELECT 'Created tables: medical_record, consultation_record, diagnosis, prescription, examination_item, examination_order, surgery_appointment, drug, drug_inventory, hospitalization, etc.' AS info;
