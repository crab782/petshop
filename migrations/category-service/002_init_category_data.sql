-- =====================================================
-- 类目与服务目录管理系统 - 初始化数据
-- 创建时间：2026-04-26
-- 说明：插入一级类目数据
-- 使用方法：mysql -u root -p < 002_init_category_data.sql
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 服务一级类目数据
-- =====================================================
INSERT INTO `service_category` (`id`, `parent_id`, `level`, `name`, `icon`, `description`, `sort_order`, `status`, `is_leaf`) VALUES
(1, 0, 1, '美容', '/icons/service/grooming.svg', '宠物美容服务，包括洗澡、修剪、造型设计等', 1, 'enabled', 0),
(2, 0, 1, '医疗', '/icons/service/medical.svg', '宠物医疗服务，包括诊疗、疫苗、体检、手术等', 2, 'enabled', 0),
(3, 0, 1, '训练', '/icons/service/training.svg', '宠物行为训练，包括基础训练、技能训练、矫正训练等', 3, 'enabled', 0),
(4, 0, 1, '寄养', '/icons/service/boarding.svg', '宠物寄养服务，包括日托、长期寄养、VIP 寄养等', 4, 'enabled', 0),
(5, 0, 1, '殡葬', '/icons/service/funeral.svg', '宠物殡葬服务，包括火化、安葬、纪念等', 5, 'enabled', 0),
(6, 0, 1, '其他', '/icons/service/other.svg', '其他宠物服务', 6, 'enabled', 0);

-- =====================================================
-- 2. 商品一级类目数据
-- =====================================================
INSERT INTO `product_category` (`id`, `parent_id`, `level`, `name`, `icon`, `description`, `sort_order`, `status`, `is_leaf`) VALUES
(101, 0, 1, '食品', '/icons/product/food.svg', '宠物食品，包括主粮、零食、营养品等', 1, 'enabled', 0),
(102, 0, 1, '药品', '/icons/product/medicine.svg', '宠物药品，包括处方药、非处方药、保健品等', 2, 'enabled', 0),
(103, 0, 1, '活体', '/icons/product/live.svg', '活体宠物，包括猫、狗、小宠等', 3, 'enabled', 0),
(104, 0, 1, '智能设备', '/icons/product/smart.svg', '宠物智能设备，包括喂食器、饮水机、智能猫砂盆等', 4, 'enabled', 0),
(105, 0, 1, '洗护用品', '/icons/product/cleaning.svg', '宠物洗护用品，包括香波、护毛素、清洁剂等', 5, 'enabled', 0),
(106, 0, 1, '玩具用品', '/icons/product/toys.svg', '宠物玩具用品，包括玩具、窝垫、牵引绳等', 6, 'enabled', 0),
(107, 0, 1, '其他', '/icons/product/other.svg', '其他宠物商品', 7, 'enabled', 0);

-- =====================================================
-- 3. 服务类目准入规则示例数据
-- =====================================================
INSERT INTO `category_access_rule` (`category_type`, `category_id`, `rule_type`, `rule_name`, `rule_description`, `required_materials`, `is_mandatory`, `sort_order`, `status`) VALUES
-- 医疗服务类目的准入规则
('service', 2, 'qualification', '动物诊疗许可证', '从事宠物医疗服务必须持有动物诊疗许可证', '["动物诊疗许可证扫描件", "兽医执业资格证书"]', 1, 1, 'enabled'),
('service', 2, 'qualification', '兽医执业资格', '提供服务的人员必须持有兽医执业资格证书', '["兽医执业资格证书扫描件"]', 1, 2, 'enabled'),

-- 殡葬服务类目的准入规则
('service', 5, 'qualification', '动物无害化处理资质', '从事宠物殡葬服务需要无害化处理资质', '["动物无害化处理资质证明", "环保证明"]', 1, 1, 'enabled'),

-- 寄养服务类目的准入规则
('service', 4, 'qualification', '寄养场所证明', '提供寄养服务需要有固定场所', '["场所照片", "营业执照"]', 1, 1, 'enabled');

-- =====================================================
-- 4. 服务类目属性示例数据
-- =====================================================
INSERT INTO `category_attribute` (`category_type`, `category_id`, `attribute_name`, `attribute_type`, `attribute_values`, `default_value`, `is_required`, `is_searchable`, `sort_order`, `status`) VALUES
-- 美容服务属性
('service', 1, '宠物体型', 'select', '["小型犬", "中型犬", "大型犬", "超大型犬", "猫"]', NULL, 1, 1, 1, 'enabled'),
('service', 1, '毛发长度', 'select', '["短毛", "中毛", "长毛"]', NULL, 0, 0, 2, 'enabled'),
('service', 1, '服务包含', 'checkbox', '["洗澡", "剪毛", "修甲", "洁耳", "挤肛门腺"]', NULL, 0, 0, 3, 'enabled'),

-- 医疗服务属性
('service', 2, '科室类型', 'select', '["全科", "内科", "外科", "皮肤科", "眼科", "骨科"]', NULL, 1, 1, 1, 'enabled'),
('service', 2, '医师级别', 'select', '["助理医师", "执业医师", "主治医师", "专家"]', NULL, 0, 1, 2, 'enabled'),

-- 训练服务属性
('service', 3, '训练类型', 'select', '["基础训练", "技能训练", "行为矫正", "护卫训练"]', NULL, 1, 1, 1, 'enabled'),
('service', 3, '训练周期', 'select', '["7 天", "15 天", "30 天", "60 天", "90 天"]', NULL, 0, 0, 2, 'enabled'),

-- 寄养服务属性
('service', 4, '寄养环境', 'select', '["普通间", "标准间", "VIP 间", "豪华间"]', NULL, 1, 1, 1, 'enabled'),
('service', 4, '是否提供监控', 'checkbox', '["24 小时监控", "定时视频"]', NULL, 0, 0, 2, 'enabled');

-- =====================================================
-- 5. 服务模板示例数据
-- =====================================================
INSERT INTO `service_template` (`template_name`, `category_id`, `description`, `base_price`, `base_duration`, `template_type`, `status`) VALUES
-- 美容服务模板
('宠物基础美容套餐', 1, '包含洗澡、吹干、基础修剪', 88.00, 60, 'standard', 'enabled'),
('宠物精致美容套餐', 1, '包含洗澡、造型修剪、修甲、洁耳', 168.00, 90, 'standard', 'enabled'),
('SPA 护理套餐', 1, '包含 SPA 浴、护毛、按摩', 288.00, 120, 'custom', 'enabled'),

-- 医疗服务模板
('宠物基础体检', 2, '包含体温、体重、听诊、触诊', 50.00, 30, 'standard', 'enabled'),
('宠物全面体检', 2, '包含血常规、生化、X 光、B 超', 580.00, 120, 'standard', 'enabled'),
('疫苗接种套餐', 2, '包含三联疫苗 + 狂犬疫苗', 180.00, 20, 'standard', 'enabled'),

-- 训练服务模板
('基础服从训练', 3, '包含坐下、握手、等待等基础指令', 1500.00, 1800, 'standard', 'enabled'),
('行为矫正训练', 3, '纠正吠叫、扑人、乱咬等不良行为', 2000.00, 2400, 'custom', 'enabled');

-- =====================================================
-- 6. 服务模板服务项示例数据
-- =====================================================
INSERT INTO `service_template_item` (`template_id`, `item_name`, `item_description`, `price_adjustment`, `duration_adjustment`, `is_optional`, `sort_order`, `status`) VALUES
-- 基础美容套餐服务项
(1, '洗澡', '使用专业宠物香波', 0.00, 0, 0, 1, 'enabled'),
(1, '吹干', '专业吹水机吹干', 0.00, 0, 0, 2, 'enabled'),
(1, '基础修剪', '简单修剪毛发', 0.00, 0, 0, 3, 'enabled'),
(1, '修甲', '修剪指甲', 10.00, 10, 1, 4, 'enabled'),
(1, '洁耳', '清洁耳道', 15.00, 10, 1, 5, 'enabled'),

-- 精致美容套餐服务项
(2, '洗澡', '使用专业宠物香波', 0.00, 0, 0, 1, 'enabled'),
(2, '造型修剪', '根据品种修剪造型', 0.00, 30, 0, 2, 'enabled'),
(2, '修甲', '修剪指甲并打磨', 0.00, 10, 0, 3, 'enabled'),
(2, '洁耳', '深度清洁耳道', 0.00, 10, 0, 4, 'enabled'),
(2, '挤肛门腺', '清理肛门腺', 20.00, 10, 1, 5, 'enabled'),

-- 基础体检服务项
(4, '体温测量', '测量体温', 0.00, 5, 0, 1, 'enabled'),
(4, '体重测量', '测量体重', 0.00, 2, 0, 2, 'enabled'),
(4, '听诊', '心肺听诊', 0.00, 10, 0, 3, 'enabled'),
(4, '触诊', '全身触诊', 0.00, 10, 0, 4, 'enabled'),
(4, '皮肤检查', '皮肤状况检查', 0.00, 5, 1, 5, 'enabled');

-- =====================================================
-- 7. 商品类目准入规则示例数据
-- =====================================================
INSERT INTO `category_access_rule` (`category_type`, `category_id`, `rule_type`, `rule_name`, `rule_description`, `required_materials`, `is_mandatory`, `sort_order`, `status`) VALUES
-- 药品类目准入规则
('product', 102, 'qualification', '药品经营许可证', '销售宠物药品必须持有药品经营许可证', '["药品经营许可证扫描件", "GSP 认证证书"]', 1, 1, 'enabled'),
('product', 102, 'qualification', '兽药产品批准文号', '销售的药品必须有兽药产品批准文号', '["兽药产品批准文号批件"]', 1, 2, 'enabled'),

-- 活体类目准入规则
('product', 103, 'qualification', '动物检疫合格证明', '销售活体宠物必须提供检疫合格证明', '["动物检疫合格证明", "免疫证明"]', 1, 1, 'enabled'),
('product', 103, 'brand', '品种认证', '纯种宠物需提供品种认证', '["血统证书", "芯片证明"]', 0, 2, 'enabled');

-- =====================================================
-- 8. 商品类目属性示例数据
-- =====================================================
INSERT INTO `category_attribute` (`category_type`, `category_id`, `attribute_name`, `attribute_type`, `attribute_values`, `default_value`, `is_required`, `is_searchable`, `sort_order`, `status`) VALUES
-- 食品类目属性
('product', 101, '适用阶段', 'select', '["幼年期", "成年期", "老年期", "全阶段"]', NULL, 1, 1, 1, 'enabled'),
('product', 101, '适用宠物', 'select', '["狗", "猫", "小宠", "通用"]', NULL, 1, 1, 2, 'enabled'),
('product', 101, '配方类型', 'select', '["天然粮", "商品粮", "处方粮", "无谷粮"]', NULL, 0, 1, 3, 'enabled'),

-- 药品类目属性
('product', 102, '药品类型', 'select', '["处方药", "非处方药", "保健品", "外用药"]', NULL, 1, 1, 1, 'enabled'),
('product', 102, '适用症状', 'checkbox', '["感冒发烧", "消化不良", "皮肤病", "寄生虫", "外伤"]', NULL, 0, 1, 2, 'enabled'),

-- 智能设备属性
('product', 104, '设备类型', 'select', '["自动喂食器", "自动饮水机", "智能猫砂盆", "智能玩具", "监控设备"]', NULL, 1, 1, 1, 'enabled'),
('product', 104, '连接方式', 'select', '["WiFi", "蓝牙", "Zigbee", "有线"]', NULL, 0, 0, 2, 'enabled');

SET FOREIGN_KEY_CHECKS = 1;

SELECT '========================================' AS '';
SELECT '✓ 类目与服务目录管理系统初始化数据插入完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '插入的数据:' AS '';
SELECT '  服务一级类目：6 条' AS '';
SELECT '  商品一级类目：7 条' AS '';
SELECT '  服务类目准入规则：4 条' AS '';
SELECT '  服务类目属性：9 条' AS '';
SELECT '  服务模板：8 条' AS '';
SELECT '  模板服务项：14 条' AS '';
SELECT '  商品类目准入规则：4 条' AS '';
SELECT '  商品类目属性：7 条' AS '';
SELECT '========================================' AS '';
