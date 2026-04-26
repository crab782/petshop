-- 商家多账号权限管理系统数据库回滚脚本
-- 创建时间：2026-04-26
-- 用途：回滚 add_merchant_user_tables.sql 迁移脚本
-- 警告：此操作将删除所有商家员工账号、角色和权限数据，请谨慎执行！

-- ============================================
-- 回滚说明
-- ============================================
-- 1. 此脚本用于回滚商家多账号权限管理系统的数据库变更
-- 2. 会删除 merchant_permission、merchant_role、merchant_user 表的所有数据
-- 3. 会删除这三个表本身
-- 4. 保留 merchant 表的原始数据
-- 5. 执行前请务必备份数据！

-- ============================================
-- 回滚前数据备份（可选）
-- ============================================
-- 如需备份数据，可先执行以下命令：
-- mysqldump -u root -p cg merchant_user merchant_role merchant_permission > backup_merchant_user_tables.sql

-- ============================================
-- 统计回滚前数据
-- ============================================
SELECT 
  '回滚前数据统计' AS info,
  (SELECT COUNT(*) FROM `merchant_user`) AS 员工账号数,
  (SELECT COUNT(*) FROM `merchant_role`) AS 角色数,
  (SELECT COUNT(*) FROM `merchant_permission`) AS 权限记录数;

-- ============================================
-- 开始回滚
-- ============================================

-- 开始事务以确保数据一致性
START TRANSACTION;

-- 1. 删除 merchant_permission 表的所有数据
-- 注意：由于外键约束，必须先删除子表数据
DELETE FROM `merchant_permission`;
SELECT '已清空 merchant_permission 表数据' AS status;

-- 2. 删除 merchant_role 表的所有数据
DELETE FROM `merchant_role`;
SELECT '已清空 merchant_role 表数据' AS status;

-- 3. 删除 merchant_user 表的所有数据
DELETE FROM `merchant_user`;
SELECT '已清空 merchant_user 表数据' AS status;

-- 4. 删除表结构（按依赖关系逆序删除）
-- 4.1 删除 merchant_permission 表
DROP TABLE IF EXISTS `merchant_permission`;
SELECT '已删除 merchant_permission 表' AS status;

-- 4.2 删除 merchant_role 表
DROP TABLE IF EXISTS `merchant_role`;
SELECT '已删除 merchant_role 表' AS status;

-- 4.3 删除 merchant_user 表
DROP TABLE IF EXISTS `merchant_user`;
SELECT '已删除 merchant_user 表' AS status;

-- 提交事务
COMMIT;

-- ============================================
-- 回滚后验证
-- ============================================
SELECT '回滚完成！' AS status;

-- 验证表是否已删除
SELECT 
  '表存在性检查' AS info,
  (SELECT COUNT(*) FROM information_schema.tables 
   WHERE table_schema = DATABASE() AND table_name = 'merchant_permission') AS merchant_permission_exists,
  (SELECT COUNT(*) FROM information_schema.tables 
   WHERE table_schema = DATABASE() AND table_name = 'merchant_role') AS merchant_role_exists,
  (SELECT COUNT(*) FROM information_schema.tables 
   WHERE table_schema = DATABASE() AND table_name = 'merchant_user') AS merchant_user_exists;

-- 验证 merchant 表数据是否保留
SELECT 
  'merchant 表数据保留检查' AS info,
  COUNT(*) AS 商家总数,
  SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS 已审核商家数,
  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS 待审核商家数,
  SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS 已拒绝商家数
FROM `merchant`;

-- ============================================
-- 回滚完成提示
-- ============================================
SELECT 
  '============================================' AS message,
  '回滚操作已完成！' AS message2,
  '已删除：merchant_permission, merchant_role, merchant_user 表' AS message3,
  '已保留：merchant 表原始数据' AS message4,
  '如需重新迁移，请执行：add_merchant_user_tables.sql' AS message5,
  '============================================' AS message6;
