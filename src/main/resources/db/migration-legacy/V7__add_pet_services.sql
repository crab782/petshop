-- =============================================
-- 宠物服务平台 - 服务类别迁移脚本
-- 版本：V7__add_pet_services
-- 描述：添加宠物服务相关的服务类别（寄养、训练、出行、殡葬、其他）
-- =============================================

-- =============================================
-- 1. 插入顶级服务类别（父类别）
-- =============================================
INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '寄养服务', '/icons/boarding.svg', NULL, 1, 'active', '提供宠物寄养、托管服务，包括笼位寄养、VIP 单间及上门喂养'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '寄养服务' AND `parent_id` IS NULL
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '训练服务', '/icons/training.svg', NULL, 2, 'active', '提供宠物行为训练、服从性训练及上门训练服务'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '训练服务' AND `parent_id` IS NULL
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '出行服务', '/icons/transport.svg', NULL, 3, 'active', '提供宠物接送、代遛狗、上门喂养等出行相关服务'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '出行服务' AND `parent_id` IS NULL
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '殡葬服务', '/icons/memorial.svg', NULL, 4, 'active', '提供宠物安乐死、火化、纪念品制作及告别仪式服务'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '殡葬服务' AND `parent_id` IS NULL
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '其他服务', '/icons/other.svg', NULL, 5, 'active', '提供宠物摄影、配种、托管及其他定制服务'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '其他服务' AND `parent_id` IS NULL
);

-- =============================================
-- 2. 插入寄养服务子类别
-- =============================================
INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '普通笼位寄养', '/icons/cage-boarding.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '寄养服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       1, 'active', '标准笼位寄养服务，按天计费，提供基本饮食和照料'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '普通笼位寄养' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '寄养服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT 'VIP 单间寄养', '/icons/vip-boarding.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '寄养服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       2, 'active', '独立房间豪华寄养服务，提供更舒适的环境和个性化照料'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = 'VIP 单间寄养' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '寄养服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '上门喂养', '/icons/home-feeding.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '寄养服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       3, 'active', '专业人员上门服务，为宠物提供喂养、陪伴和基础照料，按次计费'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '上门喂养' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '寄养服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

-- =============================================
-- 3. 插入训练服务子类别
-- =============================================
INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '行为纠正', '/icons/behavior.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '训练服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       1, 'active', '纠正宠物不良行为习惯，如乱叫、攻击、破坏等'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '行为纠正' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '训练服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '幼犬训导', '/icons/puppy-training.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '训练服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       2, 'active', '针对幼犬的基础服从训练，包括定点排便、基本指令等'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '幼犬训导' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '训练服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '上门训练', '/icons/in-home-training.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '训练服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       3, 'active', '专业训导师上门服务，在熟悉环境中进行个性化训练'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '上门训练' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '训练服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

-- =============================================
-- 4. 插入出行服务子类别
-- =============================================
INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '专车接送', '/icons/pet-transport.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '出行服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       1, 'active', '宠物专用车辆接送服务，安全舒适，适用于就医、美容等场景'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '专车接送' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '出行服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '代遛狗', '/icons/dog-walking.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '出行服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       2, 'active', '专业人员上门提供遛狗服务，保证宠物运动量和户外活动'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '代遛狗' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '出行服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '代喂猫', '/icons/cat-feeding.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '出行服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       3, 'active', '专业人员上门提供喂猫服务，包括喂食、换水、清理猫砂等'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '代喂猫' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '出行服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

-- =============================================
-- 5. 插入殡葬服务子类别
-- =============================================
INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '安乐死服务', '/icons/euthanasia.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       1, 'active', '人道安乐死服务，减轻宠物痛苦，由专业兽医执行'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '安乐死服务' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '火化服务', '/icons/cremation.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       2, 'active', '宠物火化服务，提供单独火化和集体火化选项'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '火化服务' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '纪念品制作', '/icons/memorial-product.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       3, 'active', '宠物纪念品定制服务，如骨灰盒、爪印、毛发纪念瓶等'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '纪念品制作' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '告别仪式', '/icons/farewell.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       4, 'active', '宠物告别仪式服务，提供场地布置、仪式主持等'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '告别仪式' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '殡葬服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

-- =============================================
-- 6. 插入其他服务子类别
-- =============================================
INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '宠物摄影', '/icons/pet-photo.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       1, 'active', '专业宠物摄影服务，记录宠物美好瞬间'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '宠物摄影' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '宠物配种', '/icons/breeding.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       2, 'active', '宠物配种服务，提供优良品种配对'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '宠物配种' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '宠物托管', '/icons/pet-sitting.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       3, 'active', '长期宠物托管服务，适合长期出差或旅行'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '宠物托管' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

INSERT INTO `service_category` (`name`, `icon`, `parent_id`, `sort_order`, `status`, `description`) 
SELECT '其他定制服务', '/icons/custom.svg', 
       (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp),
       4, 'active', '根据客户需求提供的其他个性化定制服务'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `service_category` 
    WHERE `name` = '其他定制服务' AND `parent_id` = (SELECT id FROM (SELECT id FROM `service_category` WHERE `name` = '其他服务' AND `parent_id` IS NULL LIMIT 1) AS temp)
);

-- =============================================
-- 脚本完成
-- =============================================
