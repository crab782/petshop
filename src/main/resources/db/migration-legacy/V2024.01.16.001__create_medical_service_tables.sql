-- =============================================
-- 宠物服务平台 - 兽医医疗服务系统迁移脚本
-- 版本: V2024.01.16.001
-- 描述: 创建兽医医疗服务相关的核心表：服务类别、宠物类型、科室及服务科室关联
-- =============================================

-- =============================================
-- 1. 创建服务类别表 (service_category)
-- =============================================
CREATE TABLE IF NOT EXISTS `service_category` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '服务类别ID',
    `name` VARCHAR(100) NOT NULL COMMENT '服务类别名称',
    `icon` VARCHAR(255) DEFAULT NULL COMMENT '类别图标URL',
    `parent_id` INT DEFAULT NULL COMMENT '父类别ID，自引用实现层级结构，NULL表示顶级类别',
    `sort_order` INT DEFAULT 0 COMMENT '排序顺序，数值越小越靠前',
    `status` ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态：active-启用，inactive-禁用',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_parent_id` (`parent_id`),
    
    CONSTRAINT `fk_category_parent` 
        FOREIGN KEY (`parent_id`) 
        REFERENCES `service_category`(`id`) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务类别表';

-- =============================================
-- 2. 创建宠物类型表 (pet_type)
-- =============================================
CREATE TABLE IF NOT EXISTS `pet_type` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '宠物类型ID',
    `name` VARCHAR(100) NOT NULL COMMENT '宠物类型名称',
    `icon` VARCHAR(255) DEFAULT NULL COMMENT '类型图标URL',
    `category` VARCHAR(50) DEFAULT NULL COMMENT '类型分类：cat-猫，dog-狗，exotic-异宠',
    `description` TEXT DEFAULT NULL COMMENT '类型描述',
    `status` ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态：active-启用，inactive-禁用',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE INDEX `uk_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='宠物类型表';

-- =============================================
-- 3. 创建科室表 (department)
-- =============================================
CREATE TABLE IF NOT EXISTS `department` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '科室ID',
    `name` VARCHAR(100) NOT NULL COMMENT '科室名称',
    `pet_type_id` INT DEFAULT NULL COMMENT '关联的宠物类型ID，NULL表示全科',
    `description` TEXT DEFAULT NULL COMMENT '科室描述',
    `icon` VARCHAR(255) DEFAULT NULL COMMENT '科室图标URL',
    `status` ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态：active-启用，inactive-禁用',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_pet_type_id` (`pet_type_id`),
    UNIQUE INDEX `uk_name_pet_type` (`name`, `pet_type_id`),
    
    CONSTRAINT `fk_department_pet_type` 
        FOREIGN KEY (`pet_type_id`) 
        REFERENCES `pet_type`(`id`) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科室表';

-- =============================================
-- 4. 创建服务科室关联表 (service_department)
-- =============================================
CREATE TABLE IF NOT EXISTS `service_department` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '关联ID',
    `service_id` INT NOT NULL COMMENT '服务ID，关联service表',
    `department_id` INT NOT NULL COMMENT '科室ID，关联department表',
    
    UNIQUE INDEX `uk_service_department` (`service_id`, `department_id`),
    INDEX `idx_department_id` (`department_id`),
    
    CONSTRAINT `fk_service_dept_service` 
        FOREIGN KEY (`service_id`) 
        REFERENCES `service`(`id`) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT `fk_service_dept_department` 
        FOREIGN KEY (`department_id`) 
        REFERENCES `department`(`id`) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务科室关联表';

-- =============================================
-- 5. 插入初始数据 - 服务类别
-- =============================================
INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`) VALUES
('美容洗护', '/icons/grooming.svg', NULL, 1, 'active'),
('医疗服务', '/icons/medical.svg', NULL, 2, 'active');

-- =============================================
-- 6. 插入初始数据 - 宠物类型
-- =============================================
INSERT INTO `pet_type` (`name`, `icon`, `category`, `description`, `status`) VALUES
('猫', '/icons/cat.svg', 'cat', '家猫及各类宠物猫', 'active'),
('狗', '/icons/dog.svg', 'dog', '各类宠物犬', 'active'),
('异宠-爬行类', '/icons/reptile.svg', 'exotic', '蜥蜴、蛇、龟等爬行类宠物', 'active'),
('异宠-小型萌宠', '/icons/small-pet.svg', 'exotic', '仓鼠、兔子、龙猫等小型宠物', 'active'),
('异宠-鸟类', '/icons/bird.svg', 'exotic', '鹦鹉、金丝雀等宠物鸟类', 'active'),
('异宠-水族', '/icons/fish.svg', 'exotic', '观赏鱼及其他水生宠物', 'active');

-- =============================================
-- 7. 插入初始数据 - 科室
-- =============================================
-- 按宠物类型划分的专科科室
INSERT INTO `department` (`name`, `pet_type_id`, `description`, `icon`, `status`) VALUES
('猫专科', (SELECT id FROM pet_type WHERE name = '猫' LIMIT 1), '专门针对猫科动物的诊疗科室', '/icons/cat-dept.svg', 'active'),
('犬专科', (SELECT id FROM pet_type WHERE name = '狗' LIMIT 1), '专门针对犬科动物的诊疗科室', '/icons/dog-dept.svg', 'active'),
('异宠专科', (SELECT id FROM pet_type WHERE category = 'exotic' LIMIT 1), '专门针对异宠的诊疗科室', '/icons/exotic-dept.svg', 'active');

-- 按专业划分的通用科室（pet_type_id 为 NULL 表示适用于所有宠物类型）
INSERT INTO `department` (`name`, `pet_type_id`, `description`, `icon`, `status`) VALUES
('内科', NULL, '宠物内科疾病诊疗', '/icons/internal.svg', 'active'),
('外科', NULL, '宠物外科手术及创伤治疗', '/icons/surgery.svg', 'active'),
('皮肤科', NULL, '宠物皮肤病诊疗', '/icons/dermatology.svg', 'active'),
('牙科', NULL, '宠物口腔及牙齿疾病诊疗', '/icons/dental.svg', 'active'),
('眼科', NULL, '宠物眼部疾病诊疗', '/icons/ophthalmology.svg', 'active'),
('急诊', NULL, '宠物急诊急救服务', '/icons/emergency.svg', 'active'),
('康复理疗', NULL, '宠物术后康复及物理治疗', '/icons/rehab.svg', 'active'),
('预防保健', NULL, '宠物疫苗接种及健康体检', '/icons/prevention.svg', 'active'),
('影像科', NULL, 'X光、B超、CT等影像检查', '/icons/imaging.svg', 'active'),
('检验科', NULL, '血液、尿液等实验室检验', '/icons/laboratory.svg', 'active'),
('全科诊疗', NULL, '综合诊疗科室，处理常见疾病', '/icons/general.svg', 'active');

-- =============================================
-- 8. 创建视图：服务科室关联详情视图
-- =============================================
CREATE OR REPLACE VIEW `v_service_department_detail` AS
SELECT 
    sd.id AS relation_id,
    sd.service_id,
    s.name AS service_name,
    s.price AS service_price,
    m.id AS merchant_id,
    m.name AS merchant_name,
    sd.department_id,
    d.name AS department_name,
    d.pet_type_id,
    pt.name AS pet_type_name,
    d.status AS department_status
FROM `service_department` sd
INNER JOIN `service` s ON sd.service_id = s.id
INNER JOIN `merchant` m ON s.merchant_id = m.id
INNER JOIN `department` d ON sd.department_id = d.id
LEFT JOIN `pet_type` pt ON d.pet_type_id = pt.id;

-- =============================================
-- 9. 创建存储过程：获取服务所属科室
-- =============================================
DELIMITER //

CREATE PROCEDURE `sp_get_service_departments`(
    IN p_service_id INT
)
BEGIN
    SELECT 
        d.id AS department_id,
        d.name AS department_name,
        d.description AS department_description,
        d.icon AS department_icon,
        d.pet_type_id,
        pt.name AS pet_type_name,
        pt.category AS pet_type_category
    FROM `service_department` sd
    INNER JOIN `department` d ON sd.department_id = d.id
    LEFT JOIN `pet_type` pt ON d.pet_type_id = pt.id
    WHERE sd.service_id = p_service_id
        AND d.status = 'active'
    ORDER BY d.name;
END//

DELIMITER ;

-- =============================================
-- 10. 创建存储过程：获取科室提供的服务
-- =============================================
DELIMITER //

CREATE PROCEDURE `sp_get_department_services`(
    IN p_department_id INT,
    IN p_merchant_id INT
)
BEGIN
    SELECT 
        s.id AS service_id,
        s.name AS service_name,
        s.description AS service_description,
        s.price AS service_price,
        s.duration AS service_duration,
        s.image AS service_image,
        sc.name AS category_name,
        sc.icon AS category_icon
    FROM `service_department` sd
    INNER JOIN `service` s ON sd.service_id = s.id
    LEFT JOIN `service_category` sc ON s.category_id = sc.id
    WHERE sd.department_id = p_department_id
        AND s.merchant_id = p_merchant_id
        AND s.status = 'enabled'
    ORDER BY s.price;
END//

DELIMITER ;
