-- =============================================
-- 宠物服务平台 - 排班表和时间段表迁移脚本
-- 版本: V2024.01.15.001
-- 描述: 创建商家排班表和时间槽表，用于管理服务预约时间
-- =============================================

-- =============================================
-- 1. 创建排班表 (schedule)
-- =============================================
CREATE TABLE IF NOT EXISTS `schedule` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '排班ID',
    `merchant_id` INT NOT NULL COMMENT '商家ID，关联merchant表',
    `service_id` INT NOT NULL COMMENT '服务ID，关联service表',
    `schedule_date` DATE NOT NULL COMMENT '排班日期',
    `status` ENUM('active', 'inactive', 'cancelled') DEFAULT 'active' COMMENT '排班状态：active-有效，inactive-无效，cancelled-已取消',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_merchant_date` (`merchant_id`, `schedule_date`),
    INDEX `idx_service` (`service_id`),
    
    CONSTRAINT `fk_schedule_merchant` 
        FOREIGN KEY (`merchant_id`) 
        REFERENCES `merchant`(`id`) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT `fk_schedule_service` 
        FOREIGN KEY (`service_id`) 
        REFERENCES `service`(`id`) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    UNIQUE KEY `uk_merchant_service_date` (`merchant_id`, `service_id`, `schedule_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商家排班表';

-- =============================================
-- 2. 创建时间段表 (time_slot)
-- =============================================
CREATE TABLE IF NOT EXISTS `time_slot` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '时间段ID',
    `schedule_id` INT NOT NULL COMMENT '排班ID，关联schedule表',
    `start_time` TIME NOT NULL COMMENT '开始时间，如08:00:00',
    `end_time` TIME NOT NULL COMMENT '结束时间，如09:00:00',
    `total_slots` INT NOT NULL DEFAULT 5 COMMENT '总号源数',
    `available_slots` INT NOT NULL DEFAULT 5 COMMENT '可用号源数',
    `status` ENUM('available', 'full', 'closed') DEFAULT 'available' COMMENT '时间段状态：available-可预约，full-已满，closed-已关闭',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_schedule` (`schedule_id`),
    INDEX `idx_schedule_start_time` (`schedule_id`, `start_time`),
    
    CONSTRAINT `fk_time_slot_schedule` 
        FOREIGN KEY (`schedule_id`) 
        REFERENCES `schedule`(`id`) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT `chk_available_slots` 
        CHECK (`available_slots` >= 0 AND `available_slots` <= `total_slots`),
    
    CONSTRAINT `chk_time_range` 
        CHECK (`start_time` < `end_time`),
    
    UNIQUE KEY `uk_schedule_time` (`schedule_id`, `start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='时间段表';

-- =============================================
-- 3. 创建触发器：自动更新时间段状态
-- =============================================
DELIMITER //

CREATE TRIGGER `trg_time_slot_status_update` 
BEFORE UPDATE ON `time_slot`
FOR EACH ROW
BEGIN
    IF NEW.available_slots = 0 THEN
        SET NEW.status = 'full';
    ELSEIF NEW.available_slots > 0 AND NEW.status = 'full' THEN
        SET NEW.status = 'available';
    END IF;
END//

DELIMITER ;

-- =============================================
-- 4. 创建触发器：插入时间段时自动设置状态
-- =============================================
DELIMITER //

CREATE TRIGGER `trg_time_slot_status_insert` 
BEFORE INSERT ON `time_slot`
FOR EACH ROW
BEGIN
    IF NEW.available_slots = 0 THEN
        SET NEW.status = 'full';
    END IF;
END//

DELIMITER ;

-- =============================================
-- 5. 创建视图：商家排班详情视图
-- =============================================
CREATE OR REPLACE VIEW `v_schedule_detail` AS
SELECT 
    s.id AS schedule_id,
    s.merchant_id,
    m.name AS merchant_name,
    s.service_id,
    sv.name AS service_name,
    sv.price AS service_price,
    sv.duration AS service_duration,
    s.schedule_date,
    s.status AS schedule_status,
    COUNT(ts.id) AS total_time_slots,
    SUM(CASE WHEN ts.status = 'available' THEN 1 ELSE 0 END) AS available_time_slots,
    SUM(CASE WHEN ts.status = 'full' THEN 1 ELSE 0 END) AS full_time_slots,
    SUM(ts.total_slots) AS total_appointment_slots,
    SUM(ts.available_slots) AS available_appointment_slots
FROM `schedule` s
LEFT JOIN `merchant` m ON s.merchant_id = m.id
LEFT JOIN `service` sv ON s.service_id = sv.id
LEFT JOIN `time_slot` ts ON s.id = ts.schedule_id
GROUP BY s.id, s.merchant_id, m.name, s.service_id, sv.name, sv.price, sv.duration, s.schedule_date, s.status;

-- =============================================
-- 6. 创建视图：时间段详情视图
-- =============================================
CREATE OR REPLACE VIEW `v_time_slot_detail` AS
SELECT 
    ts.id AS time_slot_id,
    ts.schedule_id,
    s.merchant_id,
    m.name AS merchant_name,
    s.service_id,
    sv.name AS service_name,
    s.schedule_date,
    ts.start_time,
    ts.end_time,
    ts.total_slots,
    ts.available_slots,
    (ts.total_slots - ts.available_slots) AS booked_slots,
    ts.status,
    CASE 
        WHEN ts.status = 'available' THEN '可预约'
        WHEN ts.status = 'full' THEN '已满'
        WHEN ts.status = 'closed' THEN '已关闭'
    END AS status_text
FROM `time_slot` ts
INNER JOIN `schedule` s ON ts.schedule_id = s.id
INNER JOIN `merchant` m ON s.merchant_id = m.id
INNER JOIN `service` sv ON s.service_id = sv.id;

-- =============================================
-- 7. 创建存储过程：批量生成排班时间段
-- =============================================
DELIMITER //

CREATE PROCEDURE `sp_generate_time_slots`(
    IN p_schedule_id INT,
    IN p_start_time TIME,
    IN p_end_time TIME,
    IN p_slot_duration INT,
    IN p_total_slots INT
)
BEGIN
    DECLARE v_current_start TIME;
    DECLARE v_current_end TIME;
    DECLARE v_done INT DEFAULT FALSE;
    
    SET v_current_start = p_start_time;
    
    WHILE v_current_start < p_end_time DO
        SET v_current_end = ADDTIME(v_current_start, SEC_TO_TIME(p_slot_duration * 60));
        
        IF v_current_end <= p_end_time THEN
            INSERT INTO `time_slot` (
                schedule_id, 
                start_time, 
                end_time, 
                total_slots, 
                available_slots, 
                status
            ) VALUES (
                p_schedule_id, 
                v_current_start, 
                v_current_end, 
                p_total_slots, 
                p_total_slots, 
                'available'
            );
        END IF;
        
        SET v_current_start = v_current_end;
    END WHILE;
END//

DELIMITER ;

-- =============================================
-- 8. 创建存储过程：获取可用时间段
-- =============================================
DELIMITER //

CREATE PROCEDURE `sp_get_available_time_slots`(
    IN p_merchant_id INT,
    IN p_service_id INT,
    IN p_date DATE
)
BEGIN
    SELECT 
        ts.id AS time_slot_id,
        ts.schedule_id,
        ts.start_time,
        ts.end_time,
        ts.total_slots,
        ts.available_slots,
        ts.status
    FROM `time_slot` ts
    INNER JOIN `schedule` s ON ts.schedule_id = s.id
    WHERE s.merchant_id = p_merchant_id
        AND s.service_id = p_service_id
        AND s.schedule_date = p_date
        AND s.status = 'active'
        AND ts.status = 'available'
        AND ts.available_slots > 0
    ORDER BY ts.start_time;
END//

DELIMITER ;

-- =============================================
-- 9. 创建存储过程：预约时间段
-- =============================================
DELIMITER //

CREATE PROCEDURE `sp_book_time_slot`(
    IN p_time_slot_id INT,
    OUT p_result INT,
    OUT p_message VARCHAR(255)
)
BEGIN
    DECLARE v_available_slots INT;
    DECLARE v_status VARCHAR(20);
    
    START TRANSACTION;
    
    SELECT available_slots, status 
    INTO v_available_slots, v_status
    FROM `time_slot` 
    WHERE id = p_time_slot_id
    FOR UPDATE;
    
    IF v_available_slots IS NULL THEN
        SET p_result = -1;
        SET p_message = '时间段不存在';
        ROLLBACK;
    ELSEIF v_available_slots <= 0 THEN
        SET p_result = -2;
        SET p_message = '该时间段已无可用号源';
        ROLLBACK;
    ELSE
        UPDATE `time_slot` 
        SET available_slots = available_slots - 1
        WHERE id = p_time_slot_id;
        
        SET p_result = 1;
        SET p_message = '预约成功';
        COMMIT;
    END IF;
END//

DELIMITER ;

-- =============================================
-- 10. 创建存储过程：取消预约时间段
-- =============================================
DELIMITER //

CREATE PROCEDURE `sp_cancel_time_slot_booking`(
    IN p_time_slot_id INT,
    OUT p_result INT,
    OUT p_message VARCHAR(255)
)
BEGIN
    DECLARE v_available_slots INT;
    DECLARE v_total_slots INT;
    
    START TRANSACTION;
    
    SELECT available_slots, total_slots 
    INTO v_available_slots, v_total_slots
    FROM `time_slot` 
    WHERE id = p_time_slot_id
    FOR UPDATE;
    
    IF v_available_slots IS NULL THEN
        SET p_result = -1;
        SET p_message = '时间段不存在';
        ROLLBACK;
    ELSEIF v_available_slots >= v_total_slots THEN
        SET p_result = -2;
        SET p_message = '该时间段无已预约记录';
        ROLLBACK;
    ELSE
        UPDATE `time_slot` 
        SET available_slots = available_slots + 1
        WHERE id = p_time_slot_id;
        
        SET p_result = 1;
        SET p_message = '取消预约成功';
        COMMIT;
    END IF;
END//

DELIMITER ;
