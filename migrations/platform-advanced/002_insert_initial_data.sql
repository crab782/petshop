-- =====================================================
-- 平台端高级管理系统 - 初始化数据脚本
-- 创建时间：2026-04-26
-- 描述：插入角色权限、平台设置默认值等初始化数据
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 一、插入默认管理员账号
-- =====================================================

-- 插入超级管理员账号（密码：admin123，使用 BCrypt 加密）
INSERT INTO `operation_user` (`username`, `password`, `real_name`, `employee_id`, `email`, `phone`, `department`, `position`, `entry_date`, `status`) 
VALUES 
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8QeI3CkG9bXl5vK8jZP.L4RqYzT6G', '系统管理员', 'EMP001', 'admin@petshop.com', '13800138000', '技术部', 'CTO', '2026-01-01', 'active'),
('zhangsan', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8QeI3CkG9bXl5vK8jZP.L4RqYzT6G', '张三', 'EMP002', 'zhangsan@petshop.com', '13800138001', '运营部', '运营总监', '2026-01-02', 'active'),
('lisi', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8QeI3CkG9bXl5vK8jZP.L4RqYzT6G', '李四', 'EMP003', 'lisi@petshop.com', '13800138002', '客服部', '客服主管', '2026-01-03', 'active');

-- =====================================================
-- 二、插入角色数据
-- =====================================================

INSERT INTO `operation_role` (`role_name`, `role_code`, `role_description`, `role_level`, `status`, `created_by`) VALUES
('超级管理员', 'SUPER_ADMIN', '拥有系统所有权限', 1, 'active', 1),
('运营总监', 'OPERATION_DIRECTOR', '负责整体运营管理', 2, 'active', 1),
('运营经理', 'OPERATION_MANAGER', '负责具体运营事务', 3, 'active', 1),
('客服主管', 'SERVICE_SUPERVISOR', '负责客服团队管理', 3, 'active', 1),
('客服人员', 'SERVICE_STAFF', '负责客户服务工作', 4, 'active', 1),
('财务人员', 'FINANCE_STAFF', '负责财务相关工作', 4, 'active', 1),
('审核人员', 'AUDITOR', '负责商家和内容审核', 4, 'active', 1);

-- 分配用户角色
INSERT INTO `operation_user_role` (`user_id`, `role_id`) VALUES
(1, 1), -- admin -> SUPER_ADMIN
(2, 2), -- zhangsan -> OPERATION_DIRECTOR
(3, 4); -- lisi -> SERVICE_SUPERVISOR

-- =====================================================
-- 三、插入权限数据
-- =====================================================

-- 一级菜单权限
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
-- 系统管理
('系统管理', 'system', 'menu', '/admin/system', NULL, 1, 'setting', 'active', '系统管理模块'),
-- 用户管理
('用户管理', 'user', 'menu', '/admin/users', NULL, 2, 'user', 'active', '用户管理模块'),
-- 商家管理
('商家管理', 'merchant', 'menu', '/admin/merchants', NULL, 3, 'shop', 'active', '商家管理模块'),
-- 服务管理
('服务管理', 'service', 'menu', '/admin/services', NULL, 4, 'service', 'active', '服务管理模块'),
-- 商品管理
('商品管理', 'product', 'menu', '/admin/products', NULL, 5, 'goods', 'active', '商品管理模块'),
-- 订单管理
('订单管理', 'order', 'menu', '/admin/orders', NULL, 6, 'order', 'active', '订单管理模块'),
-- 评价管理
('评价管理', 'review', 'menu', '/admin/reviews', NULL, 7, 'comment', 'active', '评价管理模块'),
-- 公告管理
('公告管理', 'announcement', 'menu', '/admin/announcements', NULL, 8, 'notice', 'active', '公告管理模块'),
-- 规则管理
('规则管理', 'rule', 'menu', '/admin/rules', NULL, 9, 'rule', 'active', '规则管理模块'),
-- 政策管理
('政策管理', 'policy', 'menu', '/admin/policies', NULL, 10, 'policy', 'active', '政策管理模块'),
-- 运营管理
('运营管理', 'operation', 'menu', '/admin/operations', NULL, 11, 'operation', 'active', '运营管理模块'),
-- 财务管理
('财务管理', 'finance', 'menu', '/admin/finance', NULL, 12, 'finance', 'active', '财务管理模块'),
-- 数据统计
('数据统计', 'statistics', 'menu', '/admin/statistics', NULL, 13, 'chart', 'active', '数据统计模块');

-- 二级菜单权限（系统管理子菜单）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('平台信息', 'system:info', 'menu', '/admin/system/info', 1, 1, 'info', 'active', '平台信息管理'),
('平台设置', 'system:setting', 'menu', '/admin/system/setting', 1, 2, 'setting', 'active', '平台设置管理'),
('角色权限', 'system:role', 'menu', '/admin/system/role', 1, 3, 'role', 'active', '角色权限管理'),
('操作日志', 'system:log', 'menu', '/admin/system/log', 1, 4, 'log', 'active', '操作日志管理');

-- 二级菜单权限（用户管理子菜单）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('用户列表', 'user:list', 'menu', '/admin/users/list', 2, 1, 'list', 'active', '用户列表管理'),
('用户详情', 'user:detail', 'menu', '/admin/users/detail', 2, 2, 'detail', 'active', '用户详情查看');

-- 二级菜单权限（商家管理子菜单）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('商家列表', 'merchant:list', 'menu', '/admin/merchants/list', 3, 1, 'list', 'active', '商家列表管理'),
('商家审核', 'merchant:audit', 'menu', '/admin/merchants/audit', 3, 2, 'audit', 'active', '商家入驻审核'),
('商家详情', 'merchant:detail', 'menu', '/admin/merchants/detail', 3, 3, 'detail', 'active', '商家详情查看');

-- 二级菜单权限（订单管理子菜单）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('服务订单', 'order:service', 'menu', '/admin/orders/service', 6, 1, 'order', 'active', '服务订单管理'),
('商品订单', 'order:product', 'menu', '/admin/orders/product', 6, 2, 'order', 'active', '商品订单管理');

-- 二级菜单权限（运营管理子菜单）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('运营人员', 'operation:user', 'menu', '/admin/operations/users', 11, 1, 'user', 'active', '运营人员管理'),
('考勤管理', 'operation:attendance', 'menu', '/admin/operations/attendance', 11, 2, 'attendance', 'active', '考勤管理'),
('绩效考核', 'operation:performance', 'menu', '/admin/operations/performance', 11, 3, 'performance', 'active', '绩效考核管理'),
('薪资管理', 'operation:salary', 'menu', '/admin/operations/salary', 11, 4, 'salary', 'active', '薪资管理');

-- 二级菜单权限（财务管理子菜单）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('营收统计', 'finance:revenue', 'menu', '/admin/finance/revenue', 12, 1, 'revenue', 'active', '营收统计'),
('结算管理', 'finance:settlement', 'menu', '/admin/finance/settlement', 12, 2, 'settlement', 'active', '结算管理'),
('退款管理', 'finance:refund', 'menu', '/admin/finance/refund', 12, 3, 'refund', 'active', '退款管理');

-- 二级菜单权限（数据统计子菜单）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('用户统计', 'statistics:user', 'menu', '/admin/statistics/user', 13, 1, 'user', 'active', '用户数据统计'),
('商家统计', 'statistics:merchant', 'menu', '/admin/statistics/merchant', 13, 2, 'merchant', 'active', '商家数据统计'),
('订单统计', 'statistics:order', 'menu', '/admin/statistics/order', 13, 3, 'order', 'active', '订单数据统计'),
('营收统计', 'statistics:revenue', 'menu', '/admin/statistics/revenue', 13, 4, 'revenue', 'active', '营收数据统计');

-- 按钮权限（用户管理）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('查看用户', 'user:view', 'button', '/api/admin/users/*', 2, 10, NULL, 'active', '查看用户信息'),
('编辑用户', 'user:edit', 'button', '/api/admin/users/*/edit', 2, 11, NULL, 'active', '编辑用户信息'),
('删除用户', 'user:delete', 'button', '/api/admin/users/*/delete', 2, 12, NULL, 'active', '删除用户'),
('禁用用户', 'user:disable', 'button', '/api/admin/users/*/disable', 2, 13, NULL, 'active', '禁用用户'),
('启用用户', 'user:enable', 'button', '/api/admin/users/*/enable', 2, 14, NULL, 'active', '启用用户');

-- 按钮权限（商家管理）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('查看商家', 'merchant:view', 'button', '/api/admin/merchants/*', 3, 10, NULL, 'active', '查看商家信息'),
('编辑商家', 'merchant:edit', 'button', '/api/admin/merchants/*/edit', 3, 11, NULL, 'active', '编辑商家信息'),
('删除商家', 'merchant:delete', 'button', '/api/admin/merchants/*/delete', 3, 12, NULL, 'active', '删除商家'),
('审核商家', 'merchant:audit', 'button', '/api/admin/merchants/*/audit', 3, 13, NULL, 'active', '审核商家'),
('禁用商家', 'merchant:disable', 'button', '/api/admin/merchants/*/disable', 3, 14, NULL, 'active', '禁用商家'),
('启用商家', 'merchant:enable', 'button', '/api/admin/merchants/*/enable', 3, 15, NULL, 'active', '启用商家');

-- 按钮权限（公告管理）
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('查看公告', 'announcement:view', 'button', '/api/admin/announcements/*', 8, 10, NULL, 'active', '查看公告信息'),
('发布公告', 'announcement:publish', 'button', '/api/admin/announcements/publish', 8, 11, NULL, 'active', '发布公告'),
('编辑公告', 'announcement:edit', 'button', '/api/admin/announcements/*/edit', 8, 12, NULL, 'active', '编辑公告'),
('删除公告', 'announcement:delete', 'button', '/api/admin/announcements/*/delete', 8, 13, NULL, 'active', '删除公告'),
('下架公告', 'announcement:archive', 'button', '/api/admin/announcements/*/archive', 8, 14, NULL, 'active', '下架公告');

-- API 权限
INSERT INTO `operation_permission` (`permission_name`, `permission_code`, `permission_type`, `resource_path`, `parent_id`, `sort_order`, `icon`, `status`, `description`) VALUES
('获取用户列表', 'api:user:list', 'api', 'GET:/api/admin/users', NULL, 100, NULL, 'active', '获取用户列表 API'),
('创建用户', 'api:user:create', 'api', 'POST:/api/admin/users', NULL, 101, NULL, 'active', '创建用户 API'),
('获取商家列表', 'api:merchant:list', 'api', 'GET:/api/admin/merchants', NULL, 102, NULL, 'active', '获取商家列表 API'),
('创建商家', 'api:merchant:create', 'api', 'POST:/api/admin/merchants', NULL, 103, NULL, 'active', '创建商家 API'),
('获取订单列表', 'api:order:list', 'api', 'GET:/api/admin/orders', NULL, 104, NULL, 'active', '获取订单列表 API'),
('获取统计数据', 'api:statistics:get', 'api', 'GET:/api/admin/statistics/*', NULL, 105, NULL, 'active', '获取统计数据 API');

-- =====================================================
-- 四、分配角色权限
-- =====================================================

-- 超级管理员：拥有所有权限
INSERT INTO `operation_role_permission` (`role_id`, `permission_id`) 
SELECT 1, id FROM `operation_permission`;

-- 运营总监：拥有除系统管理外的大部分权限
INSERT INTO `operation_role_permission` (`role_id`, `permission_id`) 
SELECT 2, id FROM `operation_permission` WHERE permission_code NOT LIKE 'system:%';

-- 运营经理：拥有运营管理、商家管理、服务管理、商品管理等权限
INSERT INTO `operation_role_permission` (`role_id`, `permission_id`) 
SELECT 3, id FROM `operation_permission` 
WHERE permission_code IN (
  'merchant', 'merchant:list', 'merchant:detail', 'merchant:view', 'merchant:edit',
  'service', 'product', 'order', 'order:service', 'order:product',
  'operation', 'operation:user', 'operation:attendance', 'operation:performance',
  'statistics', 'statistics:user', 'statistics:merchant', 'statistics:order'
);

-- 客服主管：拥有客服相关权限
INSERT INTO `operation_role_permission` (`role_id`, `permission_id`) 
SELECT 4, id FROM `operation_permission` 
WHERE permission_code IN (
  'user', 'user:list', 'user:detail', 'user:view',
  'merchant', 'merchant:list', 'merchant:detail', 'merchant:view',
  'order', 'order:service', 'order:product',
  'review', 'announcement', 'announcement:view'
);

-- =====================================================
-- 五、插入平台信息
-- =====================================================

INSERT INTO `platform_info` (`platform_name`, `platform_logo`, `platform_description`, `customer_service_phone`, `customer_service_email`, `business_license`, `registered_address`, `website_url`, `icp_filing`, `status`, `version`) VALUES
('宠物服务平台', 'https://petshop.com/logo.png', '专业的宠物服务电商平台，提供宠物美容、医疗、寄养等优质服务', '400-888-8888', 'service@petshop.com', '91110000000000000X', '北京市朝阳区某某路 100 号', 'https://www.petshop.com', '京 ICP 备 12345678 号', 'active', '1.0.0');

-- =====================================================
-- 六、插入平台设置默认值
-- =====================================================

INSERT INTO `platform_setting` (`setting_key`, `setting_value`, `setting_type`, `setting_group`, `setting_name`, `setting_description`, `is_public`, `created_by`) VALUES
-- 基础设置
('site.name', '宠物服务平台', 'string', 'basic', '网站名称', '平台网站名称', 1, 1),
('site.logo', 'https://petshop.com/logo.png', 'string', 'basic', '网站 Logo', '平台 Logo 地址', 1, 1),
('site.description', '专业的宠物服务电商平台', 'string', 'basic', '网站描述', '平台描述信息', 1, 1),
('site.status', 'true', 'boolean', 'basic', '网站状态', '网站是否开放访问', 0, 1),
('site.maintenance_mode', 'false', 'boolean', 'basic', '维护模式', '是否开启维护模式', 0, 1),
('site.maintenance_message', '系统维护中，请稍后访问', 'string', 'basic', '维护提示', '维护模式下的提示信息', 0, 1),

-- 支付设置
('payment.methods', '["wechat", "alipay", "bank"]', 'json', 'payment', '支付方式', '支持的支付方式', 1, 1),
('payment.wechat.enabled', 'true', 'boolean', 'payment', '微信支付', '是否启用微信支付', 0, 1),
('payment.wechat.appid', '', 'string', 'payment', '微信 AppID', '微信支付 AppID', 0, 1),
('payment.wechat.mchid', '', 'string', 'payment', '微信商户号', '微信支付商户号', 0, 1),
('payment.wechat.key', '', 'string', 'payment', '微信密钥', '微信支付密钥', 0, 1),
('payment.alipay.enabled', 'true', 'boolean', 'payment', '支付宝支付', '是否启用支付宝支付', 0, 1),
('payment.alipay.appid', '', 'string', 'payment', '支付宝 AppID', '支付宝支付 AppID', 0, 1),
('payment.alipay.private_key', '', 'string', 'payment', '支付宝私钥', '支付宝私钥', 0, 1),
('payment.alipay.public_key', '', 'string', 'payment', '支付宝公钥', '支付宝公钥', 0, 1),
('payment.bank.enabled', 'false', 'boolean', 'payment', '银行卡支付', '是否启用银行卡支付', 0, 1),

-- 通知设置
('notification.sms.enabled', 'true', 'boolean', 'notification', '短信通知', '是否启用短信通知', 0, 1),
('notification.sms.provider', 'aliyun', 'string', 'notification', '短信服务商', '短信服务商名称', 0, 1),
('notification.sms.access_key', '', 'string', 'notification', '短信 AccessKey', '短信服务 AccessKey', 0, 1),
('notification.sms.access_secret', '', 'string', 'notification', '短信 AccessSecret', '短信服务 AccessSecret', 0, 1),
('notification.sms.sign_name', '宠物服务平台', 'string', 'notification', '短信签名', '短信签名名称', 0, 1),
('notification.email.enabled', 'true', 'boolean', 'notification', '邮件通知', '是否启用邮件通知', 0, 1),
('notification.email.smtp_host', 'smtp.petshop.com', 'string', 'notification', 'SMTP 服务器', '邮件 SMTP 服务器', 0, 1),
('notification.email.smtp_port', '587', 'number', 'notification', 'SMTP 端口', '邮件 SMTP 端口', 0, 1),
('notification.email.username', '', 'string', 'notification', 'SMTP 用户名', '邮件 SMTP 用户名', 0, 1),
('notification.email.password', '', 'string', 'notification', 'SMTP 密码', '邮件 SMTP 密码', 0, 1),

-- 安全设置
('security.password.min_length', '6', 'number', 'security', '密码最小长度', '用户密码最小长度', 0, 1),
('security.password.require_uppercase', 'false', 'boolean', 'security', '大写字母要求', '密码是否要求大写字母', 0, 1),
('security.password.require_number', 'false', 'boolean', 'security', '数字要求', '密码是否要求数字', 0, 1),
('security.password.require_special', 'false', 'boolean', 'security', '特殊字符要求', '密码是否要求特殊字符', 0, 1),
('security.jwt.secret', 'petshop-jwt-secret-key-2026', 'string', 'security', 'JWT 密钥', 'JWT 签名密钥', 0, 1),
('security.jwt.expiration', '86400', 'number', 'security', 'JWT 过期时间', 'JWT Token 过期时间（秒）', 0, 1),
('security.login.max_attempts', '5', 'number', 'security', '最大登录尝试', '登录失败最大尝试次数', 0, 1),
('security.login.lock_duration', '1800', 'number', 'security', '锁定时间', '登录失败锁定时间（秒）', 0, 1),

-- 其他设置
('upload.max_file_size', '10485760', 'number', 'other', '最大文件大小', '上传文件最大大小（字节）', 0, 1),
('upload.allowed_types', '["jpg","jpeg","png","gif","webp"]', 'json', 'other', '允许的文件类型', '允许上传的文件类型', 0, 1),
('upload.path', '/uploads/', 'string', 'other', '上传路径', '文件上传路径', 0, 1);

-- =====================================================
-- 七、插入默认公告
-- =====================================================

INSERT INTO `platform_announcement` (`title`, `content`, `announcement_type`, `priority`, `publish_time`, `status`, `target_audience`, `created_by`) VALUES
('欢迎使用宠物服务平台', '<p>尊敬的用戶：</p><p>欢迎使用宠物服务平台！我们致力于为您提供最优质的宠物服务。</p><p>平台提供以下服务：</p><ul><li>宠物美容</li><li>宠物医疗</li><li>宠物寄养</li><li>宠物用品</li></ul><p>祝您使用愉快！</p>', 'notice', 'medium', NOW(), 'published', 'all', 1),
('平台服务时间调整通知', '<p>尊敬的用户：</p><p>因系统升级，平台将于本周六凌晨 2:00-4:00 进行维护，届时部分功能可能无法正常使用。</p><p>给您带来的不便敬请谅解！</p>', 'maintenance', 'high', DATE_ADD(NOW(), INTERVAL -1 DAY), 'published', 'all', 1);

-- =====================================================
-- 八、插入默认平台规则
-- =====================================================

INSERT INTO `platform_rule` (`rule_name`, `rule_code`, `rule_category`, `rule_content`, `rule_version`, `effective_date`, `status`, `created_by`) VALUES
('用户注册协议', 'USER_REGISTRATION', 'user', '1. 用户必须年满 18 周岁才能注册本平台账号。\n2. 用户提供的注册信息必须真实、准确、完整。\n3. 用户应妥善保管账号密码，不得将账号转借他人。\n4. 用户在使用平台服务时应遵守国家相关法律法规。\n5. 平台有权对违规用户进行警告、限制功能或封禁处理。', '1.0.0', '2026-01-01', 'active', 1),
('商家入驻规则', 'MERCHANT_REGISTRATION', 'merchant', '1. 商家必须具有合法的营业执照和相关资质。\n2. 商家提供的信息必须真实、准确、完整。\n3. 商家应遵守平台规则，提供优质服务。\n4. 商家应按时缴纳平台佣金。\n5. 平台有权对违规商家进行处罚，包括但不限于下架服务、冻结资金、关闭店铺等。', '1.0.0', '2026-01-01', 'active', 1),
('交易规则', 'TRANSACTION_RULE', 'transaction', '1. 用户下单后应及时支付订单。\n2. 商家应在规定时间内确认订单。\n3. 服务完成后用户应及时确认并评价。\n4. 如需退款，用户应在规定时间内申请。\n5. 平台提供担保交易服务，保障双方权益。', '1.0.0', '2026-01-01', 'active', 1),
('服务规范', 'SERVICE_STANDARD', 'service', '1. 商家应确保服务质量，达到行业标准。\n2. 商家应按照约定时间提供服务。\n3. 商家应使用合格的产品和工具。\n4. 商家应尊重用户隐私，保护用户信息安全。\n5. 商家应妥善处理用户投诉，提高用户满意度。', '1.0.0', '2026-01-01', 'active', 1);

-- =====================================================
-- 九、插入默认平台政策
-- =====================================================

INSERT INTO `platform_policy` (`policy_name`, `policy_type`, `policy_content`, `applicable_scope`, `commission_rate`, `effective_date`, `status`, `created_by`) VALUES
('平台佣金政策', 'commission', '1. 平台对商家收取服务订单金额的 10% 作为佣金。\n2. 商品订单收取 5% 的佣金。\n3. 新入驻商家前 3 个月享受佣金 5 折优惠。\n4. 月销售额超过 10 万元的商家可享受佣金 8 折优惠。\n5. 佣金每月结算一次。', 'all', 0.1000, '2026-01-01', 'active', 1),
('退款政策', 'refund', '1. 用户可在服务完成前申请退款。\n2. 服务已完成的订单不支持退款。\n3. 因商家原因导致的退款，平台全额退款给用户。\n4. 因用户原因导致的退款，扣除一定违约金后退款。\n5. 退款申请将在 1-3 个工作日内处理。', 'all', NULL, '2026-01-01', 'active', 1),
('违规处罚政策', 'penalty', '1. 商家提供虚假信息，第一次警告，第二次下架服务，第三次关闭店铺。\n2. 商家服务态度恶劣被投诉，视情节轻重给予警告、罚款、下架服务等处罚。\n3. 商家泄露用户信息，直接关闭店铺并追究法律责任。\n4. 用户恶意差评，平台有权删除评价并限制评价功能。\n5. 用户恶意退款，平台有权限制退款功能。', 'all', NULL, '2026-01-01', 'active', 1),
('商家激励政策', 'incentive', '1. 月度销售额排名前 10 的商家奖励 5000 元现金券。\n2. 用户评分 4.8 分以上的商家给予流量倾斜。\n3. 零投诉的商家给予金牌商家标识。\n4. 新商家完成首单奖励 200 元推广券。\n5. 邀请新商家入驻成功奖励 500 元现金券。', 'all', NULL, '2026-01-01', 'active', 1);

-- =====================================================
-- 十、插入默认预约规则
-- =====================================================

INSERT INTO `appointment_rule` (`rule_name`, `rule_type`, `min_advance_time`, `max_advance_time`, `cancel_deadline`, `cancel_penalty_rate`, `auto_confirm_timeout`, `auto_complete_timeout`, `time_slot_duration`, `max_appointments_per_slot`, `status`, `created_by`) VALUES
('标准预约规则', 'time', 60, 30, 120, 0.0000, 30, 1440, 60, 1, 'active', 1),
('取消规则', 'cancel', 60, 30, 120, 0.1000, 30, 1440, 60, 1, 'active', 1),
('确认规则', 'confirm', 60, 30, 120, 0.0000, 30, 1440, 60, 1, 'active', 1),
('违约规则', 'penalty', 60, 30, 120, 0.2000, 30, 1440, 60, 1, 'active', 1);

-- =====================================================
-- 十一、插入默认交易规则
-- =====================================================

INSERT INTO `transaction_rule` (`rule_name`, `rule_type`, `payment_methods`, `min_payment_amount`, `max_payment_amount`, `refund_deadline`, `refund_fee_rate`, `settlement_cycle`, `settlement_min_amount`, `escrow_period`, `auto_confirm_days`, `status`, `created_by`) VALUES
('支付规则', 'payment', '["wechat", "alipay", "bank"]', 0.01, 10000.00, NULL, NULL, NULL, NULL, NULL, NULL, 'active', 1),
('退款规则', 'refund', NULL, NULL, NULL, 7, 0.0000, NULL, NULL, NULL, NULL, 'active', 1),
('结算规则', 'settlement', NULL, NULL, NULL, NULL, NULL, 7, 100.00, 7, 7, 'active', 1);

-- =====================================================
-- 十二、插入默认定价规则
-- =====================================================

INSERT INTO `pricing_rule` (`rule_name`, `rule_type`, `applicable_scope`, `pricing_method`, `base_price`, `min_price`, `max_price`, `price_unit`, `commission_rate`, `status`, `effective_date`, `created_by`) VALUES
('服务定价规则', 'service', 'all', 'fixed', 100.00, 10.00, 10000.00, 'time', 0.1000, 'active', '2026-01-01', 1),
('商品定价规则', 'product', 'all', 'fixed', 50.00, 5.00, 5000.00, 'item', 0.0500, 'active', '2026-01-01', 1),
('预约定价规则', 'appointment', 'all', 'dynamic', 80.00, 20.00, 2000.00, 'time', 0.0800, 'active', '2026-01-01', 1);

-- =====================================================
-- 十三、插入默认优惠规则
-- =====================================================

INSERT INTO `promotion_rule` (`rule_name`, `promotion_type`, `discount_value`, `discount_type`, `min_purchase_amount`, `max_discount_amount`, `start_time`, `end_time`, `status`, `created_by`) VALUES
('新用户立减 20 元', 'discount', 20.00, 'fixed', 100.00, 20.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 'active', 1),
('满 200 减 30', 'discount', 30.00, 'fixed', 200.00, 30.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 'active', 1),
('8 折优惠', 'discount', 0.80, 'percentage', 50.00, 100.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 'active', 1),
('春节大促', 'coupon', 50.00, 'fixed', 300.00, 50.00, '2026-02-01 00:00:00', '2026-02-15 23:59:59', 'active', 1);

-- =====================================================
-- 迁移完成
-- =====================================================

SET FOREIGN_KEY_CHECKS = 1;
