-- 商家多账号权限管理系统测试数据脚本
-- 创建时间：2026-04-26
-- 用途：创建测试商家账号、员工账号、角色和权限分配
-- 注意：此脚本应在 add_merchant_user_tables.sql 执行后运行

-- ============================================
-- 测试数据说明
-- ============================================
-- 1. 创建 3 个测试商家（已审核）
-- 2. 为每个商家创建店主账号和员工账号
-- 3. 创建自定义角色（店长、客服、库管）
-- 4. 分配不同的权限组合
-- 5. 所有测试账号的默认密码：123456

-- ============================================
-- 准备测试数据
-- ============================================

-- 开始事务
START TRANSACTION;

-- ============================================
-- 1. 创建测试商家
-- ============================================

-- 测试商家 1：宠物美容店
INSERT INTO `merchant` (`id`, `name`, `contact_person`, `phone`, `email`, `password`, `address`, `logo`, `status`)
VALUES (
  9001,
  '汪星人美容护理中心',
  '张三',
  '13800138001',
  'zhangsan@petshop.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK',
  '北京市朝阳区建国路 1 号',
  '/images/merchant/merchant_9001.jpg',
  'approved'
) ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- 测试商家 2：宠物医院
INSERT INTO `merchant` (`id`, `name`, `contact_person`, `phone`, `email`, `password`, `address`, `logo`, `status`)
VALUES (
  9002,
  '喵星人宠物医院',
  '李四',
  '13800138002',
  'lisi@petshop.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK',
  '上海市浦东新区世纪大道 2 号',
  '/images/merchant/merchant_9002.jpg',
  'approved'
) ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- 测试商家 3：宠物用品店
INSERT INTO `merchant` (`id`, `name`, `contact_person`, `phone`, `email`, `password`, `address`, `logo`, `status`)
VALUES (
  9003,
  '萌宠乐园用品店',
  '王五',
  '13800138003',
  'wangwu@petshop.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK',
  '广州市天河区天河路 3 号',
  '/images/merchant/merchant_9003.jpg',
  'approved'
) ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

SELECT '已创建 3 个测试商家' AS status;

-- ============================================
-- 2. 创建商家员工账号
-- ============================================

-- 商家 9001 - 店主账号
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`, `avatar`)
VALUES (
  9001,
  'zhangsan_owner',
  '13800138001',
  'zhangsan@petshop.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'owner',
  'active',
  '张三',
  '/avatars/zhangsan.jpg'
) ON DUPLICATE KEY UPDATE `username` = VALUES(`username`);

-- 商家 9001 - 员工账号（美容师）
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`)
VALUES (
  9001,
  'zhangsan_staff1',
  '13800138101',
  'staff1@merchant9001.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'staff',
  'active',
  '赵六'
);

-- 商家 9001 - 员工账号（前台）
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`)
VALUES (
  9001,
  'zhangsan_staff2',
  '13800138102',
  'staff2@merchant9001.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'staff',
  'active',
  '钱七'
);

-- 商家 9002 - 店主账号
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`, `avatar`)
VALUES (
  9002,
  'lisi_owner',
  '13800138002',
  'lisi@petshop.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'owner',
  'active',
  '李四',
  '/avatars/lisi.jpg'
) ON DUPLICATE KEY UPDATE `username` = VALUES(`username`);

-- 商家 9002 - 员工账号（兽医）
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`)
VALUES (
  9002,
  'lisi_staff1',
  '13800138201',
  'staff1@merchant9002.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'staff',
  'active',
  '孙八'
);

-- 商家 9002 - 员工账号（护士）
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`)
VALUES (
  9002,
  'lisi_staff2',
  '13800138202',
  'staff2@merchant9002.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'staff',
  'inactive',
  '周九'
);

-- 商家 9003 - 店主账号
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`, `avatar`)
VALUES (
  9003,
  'wangwu_owner',
  '13800138003',
  'wangwu@petshop.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'owner',
  'active',
  '王五',
  '/avatars/wangwu.jpg'
) ON DUPLICATE KEY UPDATE `username` = VALUES(`username`);

-- 商家 9003 - 员工账号（销售）
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`)
VALUES (
  9003,
  'wangwu_staff1',
  '13800138301',
  'staff1@merchant9003.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'staff',
  'active',
  '吴十'
);

-- 商家 9003 - 员工账号（库管）
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`)
VALUES (
  9003,
  'wangwu_staff2',
  '13800138302',
  'staff2@merchant9003.com',
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 123456
  'staff',
  'active',
  '郑十一'
);

SELECT '已创建 9 个员工账号（3 个店主 + 6 个员工）' AS status;

-- ============================================
-- 3. 创建自定义角色
-- ============================================

-- 商家 9001 - 店长角色（拥有除员工管理外的所有权限）
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
VALUES (
  9001,
  '店长',
  '拥有除员工管理外的所有权限',
  '["service.*", "product.*", "order.*", "appointment.*", "review.*", "stats.*", "shop.view"]',
  'active'
);

-- 商家 9001 - 客服角色（仅处理订单和预约）
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
VALUES (
  9001,
  '客服',
  '负责订单和预约处理',
  '["order.view", "order.manage", "appointment.view", "appointment.manage", "review.view", "review.reply"]',
  'active'
);

-- 商家 9002 - 店长角色
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
VALUES (
  9002,
  '店长',
  '拥有除员工管理外的所有权限',
  '["service.*", "product.*", "order.*", "appointment.*", "review.*", "stats.*", "shop.view"]',
  'active'
);

-- 商家 9002 - 兽医角色（仅管理医疗服务）
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
VALUES (
  9002,
  '兽医',
  '仅管理医疗服务和预约',
  '["service.view", "service.create", "service.edit", "appointment.view", "appointment.manage", "review.view", "review.reply"]',
  'active'
);

-- 商家 9003 - 店长角色
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
VALUES (
  9003,
  '店长',
  '拥有除员工管理外的所有权限',
  '["service.*", "product.*", "order.*", "appointment.*", "review.*", "stats.*", "shop.view"]',
  'active'
);

-- 商家 9003 - 库管角色（仅管理商品）
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
VALUES (
  9003,
  '库管',
  '负责商品管理和订单发货',
  '["product.*", "order.view", "order.manage"]',
  'active'
);

-- 商家 9003 - 销售角色（仅查看和销售）
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
VALUES (
  9003,
  '销售',
  '仅查看商品和处理销售',
  '["product.view", "order.view", "order.manage", "appointment.view"]',
  'active'
);

SELECT '已创建 7 个自定义角色' AS status;

-- ============================================
-- 4. 为自定义角色分配权限
-- ============================================

-- 获取角色 ID（使用变量）
SET @role_9001_manager = (SELECT id FROM `merchant_role` WHERE merchant_id = 9001 AND name = '店长');
SET @role_9001_service = (SELECT id FROM `merchant_role` WHERE merchant_id = 9001 AND name = '客服');
SET @role_9002_manager = (SELECT id FROM `merchant_role` WHERE merchant_id = 9002 AND name = '店长');
SET @role_9002_doctor = (SELECT id FROM `merchant_role` WHERE merchant_id = 9002 AND name = '兽医');
SET @role_9003_manager = (SELECT id FROM `merchant_role` WHERE merchant_id = 9003 AND name = '店长');
SET @role_9003_keeper = (SELECT id FROM `merchant_role` WHERE merchant_id = 9003 AND name = '库管');
SET @role_9003_sales = (SELECT id FROM `merchant_role` WHERE merchant_id = 9003 AND name = '销售');

-- 为店长角色分配完整权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT @role_9001_manager, permission_code, permission_name, module, action, description FROM (
  SELECT 'service.create' AS permission_code, '创建服务' AS permission_name, 'service' AS module, 'create' AS action, '可以创建新的服务项目' AS description
  UNION ALL SELECT 'service.edit', '编辑服务', 'service', 'update', '可以编辑现有服务项目'
  UNION ALL SELECT 'service.delete', '删除服务', 'service', 'delete', '可以删除服务项目'
  UNION ALL SELECT 'service.view', '查看服务', 'service', 'read', '可以查看服务项目列表和详情'
  UNION ALL SELECT 'product.create', '创建商品', 'product', 'create', '可以创建新的商品'
  UNION ALL SELECT 'product.edit', '编辑商品', 'product', 'update', '可以编辑现有商品'
  UNION ALL SELECT 'product.delete', '删除商品', 'product', 'delete', '可以删除商品'
  UNION ALL SELECT 'product.view', '查看商品', 'product', 'read', '可以查看商品列表和详情'
  UNION ALL SELECT 'order.manage', '管理订单', 'order', 'update', '可以管理订单'
  UNION ALL SELECT 'order.view', '查看订单', 'order', 'read', '可以查看订单列表和详情'
  UNION ALL SELECT 'appointment.manage', '管理预约', 'appointment', 'update', '可以管理预约'
  UNION ALL SELECT 'appointment.view', '查看预约', 'appointment', 'read', '可以查看预约列表和详情'
  UNION ALL SELECT 'review.view', '查看评价', 'review', 'read', '可以查看评价列表和详情'
  UNION ALL SELECT 'review.reply', '回复评价', 'review', 'create', '可以回复用户评价'
  UNION ALL SELECT 'stats.view', '查看统计', 'stats', 'read', '可以查看统计报表'
  UNION ALL SELECT 'shop.edit', '编辑店铺', 'shop', 'update', '可以编辑店铺信息'
  UNION ALL SELECT 'shop.settings', '店铺设置', 'shop', 'update', '可以进行店铺设置'
) AS perms
ON DUPLICATE KEY UPDATE `permission_name` = VALUES(`permission_name`);

-- 为客服角色分配权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT @role_9001_service, permission_code, permission_name, module, action, description FROM (
  SELECT 'order.view' AS permission_code, '查看订单' AS permission_name, 'order' AS module, 'read' AS action, '可以查看订单列表和详情' AS description
  UNION ALL SELECT 'order.manage', '管理订单', 'order', 'update', '可以管理订单'
  UNION ALL SELECT 'appointment.view', '查看预约', 'appointment', 'read', '可以查看预约列表和详情'
  UNION ALL SELECT 'appointment.manage', '管理预约', 'appointment', 'update', '可以管理预约'
  UNION ALL SELECT 'review.view', '查看评价', 'review', 'read', '可以查看评价列表和详情'
  UNION ALL SELECT 'review.reply', '回复评价', 'review', 'create', '可以回复用户评价'
) AS perms
ON DUPLICATE KEY UPDATE `permission_name` = VALUES(`permission_name`);

-- 为兽医角色分配权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT @role_9002_doctor, permission_code, permission_name, module, action, description FROM (
  SELECT 'service.view' AS permission_code, '查看服务' AS permission_name, 'service' AS module, 'read' AS action, '可以查看服务项目列表和详情' AS description
  UNION ALL SELECT 'service.create', '创建服务', 'service', 'create', '可以创建新的服务项目'
  UNION ALL SELECT 'service.edit', '编辑服务', 'service', 'update', '可以编辑现有服务项目'
  UNION ALL SELECT 'appointment.view', '查看预约', 'appointment', 'read', '可以查看预约列表和详情'
  UNION ALL SELECT 'appointment.manage', '管理预约', 'appointment', 'update', '可以管理预约'
  UNION ALL SELECT 'review.view', '查看评价', 'review', 'read', '可以查看评价列表和详情'
  UNION ALL SELECT 'review.reply', '回复评价', 'review', 'create', '可以回复用户评价'
) AS perms
ON DUPLICATE KEY UPDATE `permission_name` = VALUES(`permission_name`);

-- 为库管角色分配权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT @role_9003_keeper, permission_code, permission_name, module, action, description FROM (
  SELECT 'product.view' AS permission_code, '查看商品' AS permission_name, 'product' AS module, 'read' AS action, '可以查看商品列表和详情' AS description
  UNION ALL SELECT 'product.create', '创建商品', 'product', 'create', '可以创建新的商品'
  UNION ALL SELECT 'product.edit', '编辑商品', 'product', 'update', '可以编辑现有商品'
  UNION ALL SELECT 'product.delete', '删除商品', 'product', 'delete', '可以删除商品'
  UNION ALL SELECT 'order.view', '查看订单', 'order', 'read', '可以查看订单列表和详情'
  UNION ALL SELECT 'order.manage', '管理订单', 'order', 'update', '可以管理订单'
) AS perms
ON DUPLICATE KEY UPDATE `permission_name` = VALUES(`permission_name`);

-- 为销售角色分配权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT @role_9003_sales, permission_code, permission_name, module, action, description FROM (
  SELECT 'product.view' AS permission_code, '查看商品' AS permission_name, 'product' AS module, 'read' AS action, '可以查看商品列表和详情' AS description
  UNION ALL SELECT 'order.view', '查看订单', 'order', 'read', '可以查看订单列表和详情'
  UNION ALL SELECT 'order.manage', '管理订单', 'order', 'update', '可以管理订单'
  UNION ALL SELECT 'appointment.view', '查看预约', 'appointment', 'read', '可以查看预约列表和详情'
) AS perms
ON DUPLICATE KEY UPDATE `permission_name` = VALUES(`permission_name`);

SELECT '已为自定义角色分配权限' AS status;

-- 提交事务
COMMIT;

-- ============================================
-- 测试数据统计
-- ============================================
SELECT 
  '测试数据统计' AS info,
  (SELECT COUNT(*) FROM `merchant_user`) AS 员工账号总数,
  (SELECT COUNT(*) FROM `merchant_user` WHERE role = 'owner') AS 店主账号数,
  (SELECT COUNT(*) FROM `merchant_user` WHERE role = 'staff') AS 员工账号数,
  (SELECT COUNT(*) FROM `merchant_role`) AS 角色总数,
  (SELECT COUNT(*) FROM `merchant_permission`) AS 权限记录总数;

-- ============================================
-- 测试账号清单
-- ============================================
SELECT 
  '测试账号清单' AS info,
  mu.username AS 用户名,
  mu.real_name AS 真实姓名,
  m.name AS 商家名称,
  mu.role AS 角色,
  mu.status AS 状态,
  '123456' AS 默认密码
FROM `merchant_user` mu
JOIN `merchant` m ON mu.merchant_id = m.id
ORDER BY m.id, mu.role DESC, mu.id;

-- ============================================
-- 测试角色清单
-- ============================================
SELECT 
  '测试角色清单' AS info,
  m.name AS 商家名称,
  mr.name AS 角色名称,
  mr.description AS 角色描述,
  mr.status AS 状态,
  (SELECT COUNT(*) FROM `merchant_permission` mp WHERE mp.role_id = mr.id) AS 权限数量
FROM `merchant_role` mr
JOIN `merchant` m ON mr.merchant_id = m.id
ORDER BY m.id, mr.id;

-- ============================================
-- 测试完成提示
-- ============================================
SELECT 
  '============================================' AS message,
  '测试数据创建完成！' AS message2,
  '测试商家数：3' AS message3,
  '测试员工账号数：9（含 3 个店主）' AS message4,
  '测试角色数：7' AS message5,
  '所有账号默认密码：123456' AS message6,
  '============================================' AS message7;
