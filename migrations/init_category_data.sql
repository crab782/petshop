-- ============================================================
-- 默认数据初始化脚本：分类系统增强
-- 文件: init_category_data.sql
-- 说明: 初始化分类、宠物类型、配送方式、交易模式、推荐场景数据
-- 注意: 请先执行 enhance_category_system.sql 迁移脚本
-- ============================================================

-- ============================================================
-- 1. 一级分类数据 (10个主分类)
-- ============================================================

INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `icon`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(NULL, 1, '主粮', 'staple_food', '/icons/category/staple.svg', 1, 1, NOW(), NOW()),
(NULL, 1, '零食', 'snack', '/icons/category/snack.svg', 2, 1, NOW(), NOW()),
(NULL, 1, '用品', 'supplies', '/icons/category/supplies.svg', 3, 1, NOW(), NOW()),
(NULL, 1, '玩具', 'toy', '/icons/category/toy.svg', 4, 1, NOW(), NOW()),
(NULL, 1, '服饰', 'clothing', '/icons/category/clothing.svg', 5, 1, NOW(), NOW()),
(NULL, 1, '窝具', 'bedding', '/icons/category/bedding.svg', 6, 1, NOW(), NOW()),
(NULL, 1, '出行', 'travel', '/icons/category/travel.svg', 7, 1, NOW(), NOW()),
(NULL, 1, '清洁', 'cleaning', '/icons/category/cleaning.svg', 8, 1, NOW(), NOW()),
(NULL, 1, '医疗', 'medical', '/icons/category/medical.svg', 9, 1, NOW(), NOW()),
(NULL, 1, '智能', 'smart', '/icons/category/smart.svg', 10, 1, NOW(), NOW());


-- ============================================================
-- 2. 二级分类数据 (各主分类下的子分类)
-- ============================================================

-- 主粮子分类 (parent_id=1, code='staple_food')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(1, 2, '猫粮', 'cat_food', 1, 1, NOW(), NOW()),
(1, 2, '狗粮', 'dog_food', 2, 1, NOW(), NOW()),
(1, 2, '通用粮', 'general_food', 3, 1, NOW(), NOW());

-- 零食子分类 (parent_id=2, code='snack')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(2, 2, '猫零食', 'cat_snack', 1, 1, NOW(), NOW()),
(2, 2, '狗零食', 'dog_snack', 2, 1, NOW(), NOW()),
(2, 2, '磨牙棒', 'teething_stick', 3, 1, NOW(), NOW());

-- 用品子分类 (parent_id=3, code='supplies')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(3, 2, '食具水具', 'tableware', 1, 1, NOW(), NOW()),
(3, 2, '猫砂', 'cat_litter', 2, 1, NOW(), NOW()),
(3, 2, '猫砂盆', 'litter_box', 3, 1, NOW(), NOW()),
(3, 2, '牵引绳', 'leash', 4, 1, NOW(), NOW());

-- 玩具子分类 (parent_id=4, code='toy')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(4, 2, '猫玩具', 'cat_toy', 1, 1, NOW(), NOW()),
(4, 2, '狗玩具', 'dog_toy', 2, 1, NOW(), NOW()),
(4, 2, '互动玩具', 'interactive_toy', 3, 1, NOW(), NOW());

-- 服饰子分类 (parent_id=5, code='clothing')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(5, 2, '猫服饰', 'cat_clothing', 1, 1, NOW(), NOW()),
(5, 2, '狗服饰', 'dog_clothing', 2, 1, NOW(), NOW()),
(5, 2, '配饰', 'accessories', 3, 1, NOW(), NOW());

-- 窝具子分类 (parent_id=6, code='bedding')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(6, 2, '猫窝', 'cat_bed', 1, 1, NOW(), NOW()),
(6, 2, '狗窝', 'dog_bed', 2, 1, NOW(), NOW()),
(6, 2, '垫子', 'mat', 3, 1, NOW(), NOW());

-- 出行子分类 (parent_id=7, code='travel')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(7, 2, '航空箱', 'carrier', 1, 1, NOW(), NOW()),
(7, 2, '外出包', 'travel_bag', 2, 1, NOW(), NOW()),
(7, 2, '车载用品', 'car_accessories', 3, 1, NOW(), NOW());

-- 清洁子分类 (parent_id=8, code='cleaning')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(8, 2, '洗护用品', 'grooming', 1, 1, NOW(), NOW()),
(8, 2, '除臭剂', 'deodorant', 2, 1, NOW(), NOW()),
(8, 2, '湿巾', 'wet_wipes', 3, 1, NOW(), NOW());

-- 医疗子分类 (parent_id=9, code='medical')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(9, 2, '驱虫药', 'deworming', 1, 1, NOW(), NOW()),
(9, 2, '保健品', 'health_care', 2, 1, NOW(), NOW()),
(9, 2, '常备药', 'medicine', 3, 1, NOW(), NOW());

-- 智能子分类 (parent_id=10, code='smart')
INSERT INTO `category` (`parent_id`, `level`, `name`, `code`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
(10, 2, '智能喂食器', 'smart_feeder', 1, 1, NOW(), NOW()),
(10, 2, '智能饮水机', 'smart_fountain', 2, 1, NOW(), NOW()),
(10, 2, '智能猫砂盆', 'smart_litter_box', 3, 1, NOW(), NOW()),
(10, 2, '监控设备', 'monitoring', 4, 1, NOW(), NOW());


-- ============================================================
-- 3. 宠物类型数据 (8种)
-- ============================================================

INSERT INTO `pet_type` (`name`, `code`, `icon`, `special_requirements`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
('猫科', 'feline', '/icons/pet/cat.svg', '{"temperature":"20-26°C","diet_requirement":"高蛋白","common_diseases":["肾病","糖尿病","猫传腹"]}', 1, 1, NOW(), NOW()),
('犬科', 'canine', '/icons/pet/dog.svg', '{"exercise_requirement":"每日遛弯","diet_requirement":"均衡营养","common_diseases":["皮肤病","关节病"]}', 2, 1, NOW(), NOW()),
('啮齿类', 'rodent', '/icons/pet/rodent.svg', '{"cage_requirement":"宽敞通风","diet_requirement":"干草为主","common_diseases":["牙齿过长","消化道疾病"]}', 3, 1, NOW(), NOW()),
('鸟类', 'bird', '/icons/pet/bird.svg', '{"environment_requirement":"安静温暖","diet_requirement":"种子+水果","common_diseases":["羽毛脱落","呼吸道感染"]}', 4, 1, NOW(), NOW()),
('爬行类', 'reptile', '/icons/pet/reptile.svg', '{"temperature":"25-35°C","humidity":"60-80%","diet_requirement":"活饵/蔬菜","common_diseases":["蜕皮异常","呼吸道感染"]}', 5, 1, NOW(), NOW()),
('水生类', 'aquatic', '/icons/pet/aquatic.svg', '{"water_temperature":"22-28°C","ph_value":"6.5-7.5","diet_requirement":"鱼粮/活饵","common_diseases":["白点病","烂尾病"]}', 6, 1, NOW(), NOW()),
('昆虫类', 'insect', '/icons/pet/insect.svg', '{"temperature":"25-30°C","humidity":"50-70%","diet_requirement":"水果/专用饲料","common_diseases":["蜕皮困难","寄生虫"]}', 7, 1, NOW(), NOW()),
('异宠', 'exotic', '/icons/pet/exotic.svg', '{"special_note":"需专业指导","diet_requirement":"依种类而定","common_diseases":["营养不良","应激反应"]}', 8, 1, NOW(), NOW());


-- ============================================================
-- 4. 配送方式数据 (5种)
-- ============================================================

INSERT INTO `delivery_method` (`name`, `code`, `description`, `buyer_operation`, `seller_operation`, `platform_responsibility`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
('快递发货', 'express', '通过快递物流配送，适用于普通商品', '签收后验货，有问题及时联系客服', '打包发货，填写物流单号', '提供物流跟踪服务，协调物流纠纷', 1, 1, NOW(), NOW()),
('同城配送', 'city_delivery', '当日或次日同城送达，适用于同城交易', '保持电话畅通，准备接收商品', '安排配送员或闪送', '协调配送时效，处理配送纠纷', 2, 1, NOW(), NOW()),
('上门自提', 'pickup', '买家到指定地点自提商品', '按约定时间地点自提，当面验货', '准备商品，等待买家自提', '提供自提点信息，协调自提时间', 3, 1, NOW(), NOW()),
('上门送猫', 'home_delivery_cat', '卖家或专人将猫送到买家指定地点', '准备接收宠物，检查健康状态', '安全运输宠物，确保健康', '监督运输过程，保障宠物安全', 4, 1, NOW(), NOW()),
('约见交付', 'meetup', '买卖双方约定地点当面交付', '按时到达约定地点，当面验货验收', '按时到达约定地点，配合验货', '提供交易保障，处理交易纠纷', 5, 1, NOW(), NOW());


-- ============================================================
-- 5. 交易模式数据 (8种)
-- ============================================================

INSERT INTO `trade_mode` (`name`, `code`, `description`, `workflow_config`, `sort_order`, `enabled`, `created_at`, `updated_at`) VALUES
('个人繁殖者', 'individual_breeder', '个人家庭繁殖出售宠物', '{"steps":["发布宠物信息","平台审核","买家浏览下单","确认订单","交付宠物","交易完成","评价"],"requirements":["实名认证","宠物健康证明"]}', 1, 1, NOW(), NOW()),
('专业猫舍', 'professional_cattery', '专业猫舍出售纯种猫/狗', '{"steps":["猫舍资质认证","发布宠物信息","买家浏览下单","签订购买协议","交付宠物","售后跟踪","评价"],"requirements":["猫舍营业执照","血统证书","疫苗接种证明"]}', 2, 1, NOW(), NOW()),
('宠物店零售', 'pet_shop_retail', '宠物店线下门店零售', '{"steps":["门店入驻","商品上架","买家下单","门店发货/自提","交易完成","评价"],"requirements":["营业执照","门店地址"]}', 3, 1, NOW(), NOW()),
('救助领养', 'rescue_adoption', '救助站或个人发布待领养宠物', '{"steps":["发布领养信息","平台审核","申请领养","审核领养资格","签订领养协议","交付宠物","回访跟踪"],"requirements":["领养审核","回访义务"]}', 4, 1, NOW(), NOW()),
('代购跨境', 'cross_border', '跨境代购宠物或宠物用品', '{"steps":["买家下单","代购采购","国际运输","海关清关","国内配送","签收验货","交易完成"],"requirements":["海关合规","检疫证明"]}', 5, 1, NOW(), NOW()),
('宠物拍卖', 'pet_auction', '通过拍卖方式出售高价值宠物', '{"steps":["发布拍卖信息","设置起拍价","竞拍出价","拍卖成交","付款","交付宠物","交易完成"],"requirements":["保证金","验宠报告"]}', 6, 1, NOW(), NOW()),
('宠物配对', 'pet_matching', '为宠物寻找配对对象', '{"steps":["发布配对信息","匹配对象","双方确认","安排配对","完成配对","评价"],"requirements":["健康证明","血统证明"]}', 7, 1, NOW(), NOW()),
('紧急转让', 'urgent_transfer', '因特殊情况紧急转让宠物', '{"steps":["发布转让信息","说明紧急原因","买家联系","快速交付","交易完成"],"requirements":["真实情况说明","快速交接"]}', 8, 1, NOW(), NOW());


-- ============================================================
-- 6. 推荐场景数据 (4种)
-- ============================================================

INSERT INTO `product_recommendation` (`scenario`, `name`, `description`, `trigger_condition`, `product_ids`, `discount_price`, `enabled`, `created_at`, `updated_at`) VALUES
('adopt_cat_essentials', '接猫必备包', '新手接猫必备用品套餐，包含猫粮、猫砂盆、食碗水碗等基础用品', '{"trigger_type":"action","trigger_action":"adopt_cat","time_window":"7d"}', '[1, 2, 3, 4, 5]', 199.00, 1, NOW(), NOW()),
('vaccine_package', '疫苗套餐', '猫咪/狗狗疫苗接种套餐，包含疫苗注射服务和术后护理用品', '{"trigger_type":"pet_age","trigger_condition":"age_months>=2","reminder":"vaccine_due"}', '[6, 7, 8]', 150.00, 1, NOW(), NOW()),
('deworming', '驱虫套餐', '定期驱虫用品套餐，包含体内体外驱虫药', '{"trigger_type":"pet_age","trigger_condition":"last_deworming_days>=90","reminder":"deworming_due"}', '[9, 10, 11]', 120.00, 1, NOW(), NOW()),
('insurance', '保险服务', '宠物医疗保险服务，覆盖常见疾病和意外', '{"trigger_type":"pet_type","trigger_condition":"any","recommended_for":"all_pets"}', '[12]', 399.00, 1, NOW(), NOW());


-- ============================================================
-- 数据初始化完成
-- ============================================================
