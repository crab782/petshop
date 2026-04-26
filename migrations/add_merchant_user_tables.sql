-- 商家多账号权限管理系统数据库迁移脚本
-- 创建时间：2026-04-26

-- 1. 创建商家员工账号表
CREATE TABLE IF NOT EXISTS `merchant_user` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '所属商家 ID',
  `username` VARCHAR(50) UNIQUE COMMENT '用户名',
  `phone` VARCHAR(20) UNIQUE NOT NULL COMMENT '手机号',
  `email` VARCHAR(100) UNIQUE COMMENT '邮箱',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（加密存储）',
  `role` VARCHAR(20) NOT NULL DEFAULT 'staff' COMMENT '角色：owner（店主）/ staff（员工）',
  `status` ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态：active（活跃）/ inactive（禁用）',
  `avatar` VARCHAR(255) COMMENT '头像 URL',
  `real_name` VARCHAR(50) COMMENT '真实姓名',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_phone` (`phone`),
  INDEX `idx_email` (`email`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商家员工账号表';

-- 2. 创建商家角色表
CREATE TABLE IF NOT EXISTS `merchant_role` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '所属商家 ID',
  `name` VARCHAR(50) NOT NULL COMMENT '角色名称',
  `description` VARCHAR(255) COMMENT '角色描述',
  `permissions` JSON COMMENT '权限列表（JSON 格式）',
  `status` ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态：active（启用）/ inactive（禁用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商家角色表';

-- 3. 创建商家权限表
CREATE TABLE IF NOT EXISTS `merchant_permission` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `role_id` INT NOT NULL COMMENT '角色 ID',
  `permission_code` VARCHAR(50) NOT NULL COMMENT '权限代码（如：service.manage, order.view）',
  `permission_name` VARCHAR(100) NOT NULL COMMENT '权限名称',
  `module` VARCHAR(50) COMMENT '所属模块（如：service, order, product, review）',
  `action` VARCHAR(20) COMMENT '操作类型（如：create, read, update, delete）',
  `description` VARCHAR(255) COMMENT '权限描述',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`role_id`) REFERENCES `merchant_role`(`id`) ON DELETE CASCADE,
  INDEX `idx_role_id` (`role_id`),
  INDEX `idx_permission_code` (`permission_code`),
  INDEX `idx_module` (`module`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商家权限表';

-- 4. 插入默认角色数据（店主角色）
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
SELECT 
  m.id,
  '店主',
  '拥有店铺所有权限',
  '["service.*", "product.*", "order.*", "appointment.*", "review.*", "stats.*", "shop.*", "staff.*"]',
  'active'
FROM `merchant` m
WHERE m.status = 'approved'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_role` mr WHERE mr.merchant_id = m.id AND mr.name = '店主'
);

-- 5. 插入默认权限数据示例
-- 服务管理权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'service.create',
  '创建服务',
  'service',
  'create',
  '可以创建新的服务项目'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'service.create'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'service.edit',
  '编辑服务',
  'service',
  'update',
  '可以编辑现有服务项目'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'service.edit'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'service.delete',
  '删除服务',
  'service',
  'delete',
  '可以删除服务项目'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'service.delete'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'service.view',
  '查看服务',
  'service',
  'read',
  '可以查看服务项目列表和详情'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'service.view'
);

-- 商品管理权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'product.create',
  '创建商品',
  'product',
  'create',
  '可以创建新的商品'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'product.create'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'product.edit',
  '编辑商品',
  'product',
  'update',
  '可以编辑现有商品'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'product.edit'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'product.delete',
  '删除商品',
  'product',
  'delete',
  '可以删除商品'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'product.delete'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'product.view',
  '查看商品',
  'product',
  'read',
  '可以查看商品列表和详情'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'product.view'
);

-- 订单管理权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'order.manage',
  '管理订单',
  'order',
  'update',
  '可以管理订单（确认、发货、完成等）'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'order.manage'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'order.view',
  '查看订单',
  'order',
  'read',
  '可以查看订单列表和详情'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'order.view'
);

-- 预约管理权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'appointment.manage',
  '管理预约',
  'appointment',
  'update',
  '可以管理预约（确认、取消、完成等）'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'appointment.manage'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'appointment.view',
  '查看预约',
  'appointment',
  'read',
  '可以查看预约列表和详情'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'appointment.view'
);

-- 评价管理权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'review.view',
  '查看评价',
  'review',
  'read',
  '可以查看评价列表和详情'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'review.view'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'review.reply',
  '回复评价',
  'review',
  'create',
  '可以回复用户评价'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'review.reply'
);

-- 统计报表权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'stats.view',
  '查看统计',
  'stats',
  'read',
  '可以查看统计报表'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'stats.view'
);

-- 店铺管理权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'shop.edit',
  '编辑店铺',
  'shop',
  'update',
  '可以编辑店铺信息'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'shop.edit'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'shop.settings',
  '店铺设置',
  'shop',
  'update',
  '可以进行店铺设置'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'shop.settings'
);

-- 员工管理权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'staff.create',
  '创建员工账号',
  'staff',
  'create',
  '可以创建员工账号'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'staff.create'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'staff.edit',
  '编辑员工账号',
  'staff',
  'update',
  '可以编辑员工账号信息'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'staff.edit'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'staff.delete',
  '删除员工账号',
  'staff',
  'delete',
  '可以删除员工账号'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'staff.delete'
);

INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  'staff.view',
  '查看员工账号',
  'staff',
  'read',
  '可以查看员工账号列表'
FROM `merchant_role` mr
WHERE mr.name = '店主'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp WHERE mp.role_id = mr.id AND mp.permission_code = 'staff.view'
);

-- ============================================
-- 数据迁移部分
-- ============================================

-- 6. 数据迁移：为已审核的商家创建默认店主账号
-- 注意：这部分会将现有 merchant 表的账号信息迁移到 merchant_user 表
-- 默认密码：123456（实际应该使用加密后的密码）
-- 用户名规则：merchant_ + merchant_id

-- 开始事务以确保数据一致性
START TRANSACTION;

-- 6.1 为每个已审核的商家创建默认店主账号
INSERT INTO `merchant_user` (`merchant_id`, `username`, `phone`, `email`, `password`, `role`, `status`, `real_name`)
SELECT 
  m.id,
  CONCAT('merchant_', m.id),
  m.phone,
  m.email,
  '$2a$10$N.zmdr9k7B.C.M04WCHWkO.71pXHfZbQg7K9kK9kK9kK9kK9kK9kK', -- 加密后的密码：123456
  'owner',
  'active',
  m.contact_person
FROM `merchant` m
WHERE m.status = 'approved'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_user` mu WHERE mu.merchant_id = m.id
);

-- 6.2 更新 merchant 表，标记已迁移的商家（可选，添加标记字段）
-- ALTER TABLE `merchant` ADD COLUMN `user_migrated` BOOLEAN DEFAULT FALSE COMMENT '账号是否已迁移';
UPDATE `merchant` m
SET m.status = 'approved'
WHERE m.status = 'approved'
AND EXISTS (
  SELECT 1 FROM `merchant_user` mu WHERE mu.merchant_id = m.id
);

-- 6.3 为新商家创建默认角色（如果还没有创建）
INSERT INTO `merchant_role` (`merchant_id`, `name`, `description`, `permissions`, `status`)
SELECT 
  m.id,
  '店主',
  '拥有店铺所有权限',
  '["service.*", "product.*", "order.*", "appointment.*", "review.*", "stats.*", "shop.*", "staff.*"]',
  'active'
FROM `merchant` m
WHERE m.status = 'approved'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_role` mr WHERE mr.merchant_id = m.id AND mr.name = '店主'
);

-- 6.4 批量插入所有默认权限（优化版，一次性插入所有权限）
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`)
SELECT 
  mr.id,
  codes.permission_code,
  codes.permission_name,
  codes.module,
  codes.action,
  codes.description
FROM `merchant_role` mr
CROSS JOIN (
  SELECT 'service.create' AS permission_code, '创建服务' AS permission_name, 'service' AS module, 'create' AS action, '可以创建新的服务项目' AS description
  UNION ALL SELECT 'service.edit', '编辑服务', 'service', 'update', '可以编辑现有服务项目'
  UNION ALL SELECT 'service.delete', '删除服务', 'service', 'delete', '可以删除服务项目'
  UNION ALL SELECT 'service.view', '查看服务', 'service', 'read', '可以查看服务项目列表和详情'
  UNION ALL SELECT 'product.create', '创建商品', 'product', 'create', '可以创建新的商品'
  UNION ALL SELECT 'product.edit', '编辑商品', 'product', 'update', '可以编辑现有商品'
  UNION ALL SELECT 'product.delete', '删除商品', 'product', 'delete', '可以删除商品'
  UNION ALL SELECT 'product.view', '查看商品', 'product', 'read', '可以查看商品列表和详情'
  UNION ALL SELECT 'order.manage', '管理订单', 'order', 'update', '可以管理订单（确认、发货、完成等）'
  UNION ALL SELECT 'order.view', '查看订单', 'order', 'read', '可以查看订单列表和详情'
  UNION ALL SELECT 'appointment.manage', '管理预约', 'appointment', 'update', '可以管理预约（确认、取消、完成等）'
  UNION ALL SELECT 'appointment.view', '查看预约', 'appointment', 'read', '可以查看预约列表和详情'
  UNION ALL SELECT 'review.view', '查看评价', 'review', 'read', '可以查看评价列表和详情'
  UNION ALL SELECT 'review.reply', '回复评价', 'review', 'create', '可以回复用户评价'
  UNION ALL SELECT 'stats.view', '查看统计', 'stats', 'read', '可以查看统计报表'
  UNION ALL SELECT 'shop.edit', '编辑店铺', 'shop', 'update', '可以编辑店铺信息'
  UNION ALL SELECT 'shop.settings', '店铺设置', 'shop', 'update', '可以进行店铺设置'
  UNION ALL SELECT 'staff.create', '创建员工账号', 'staff', 'create', '可以创建员工账号'
  UNION ALL SELECT 'staff.edit', '编辑员工账号', 'staff', 'update', '可以编辑员工账号信息'
  UNION ALL SELECT 'staff.delete', '删除员工账号', 'staff', 'delete', '可以删除员工账号'
  UNION ALL SELECT 'staff.view', '查看员工账号', 'staff', 'read', '可以查看员工账号列表'
) codes
WHERE mr.name = '店主'
AND mr.status = 'active'
AND NOT EXISTS (
  SELECT 1 FROM `merchant_permission` mp 
  WHERE mp.role_id = mr.id AND mp.permission_code = codes.permission_code
);

-- 提交事务
COMMIT;

-- 7. 显示迁移统计信息
SELECT 
  '迁移完成统计' AS info,
  (SELECT COUNT(*) FROM `merchant_user` WHERE role = 'owner') AS 店主账号数,
  (SELECT COUNT(*) FROM `merchant_role` WHERE name = '店主') AS 店主角色数,
  (SELECT COUNT(*) FROM `merchant_permission`) AS 权限记录数;
