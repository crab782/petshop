-- =====================================================
-- 类目与服务目录管理系统 - 数据验证脚本
-- 创建时间：2026-04-26
-- 说明：验证迁移后的数据完整性
-- 使用方法：mysql -u root -p < verify_migrations.sql
-- =====================================================

SET NAMES utf8mb4;

USE `cg`;

SELECT '========================================' AS '';
SELECT '开始验证类目与服务目录管理系统数据...' AS '步骤';
SELECT '========================================' AS '';

-- =====================================================
-- 1. 验证服务类目
-- =====================================================
SELECT '' AS '';
SELECT '--- 服务一级类目 ---' AS '';
SELECT id, name, description, sort_order, status 
FROM service_category 
WHERE level = 1 
ORDER BY sort_order;

SELECT '' AS '';
SELECT '服务一级类目总数：' AS '统计', COUNT(*) AS '数量' 
FROM service_category 
WHERE level = 1;

-- =====================================================
-- 2. 验证商品类目
-- =====================================================
SELECT '' AS '';
SELECT '--- 商品一级类目 ---' AS '';
SELECT id, name, description, sort_order, status 
FROM product_category 
WHERE level = 1 
ORDER BY sort_order;

SELECT '' AS '';
SELECT '商品一级类目总数：' AS '统计', COUNT(*) AS '数量' 
FROM product_category 
WHERE level = 1;

-- =====================================================
-- 3. 验证准入规则
-- =====================================================
SELECT '' AS '';
SELECT '--- 服务类目准入规则 ---' AS '';
SELECT 
  car.id,
  sc.name AS '类目名称',
  car.rule_type,
  car.rule_name,
  car.is_mandatory,
  car.status
FROM category_access_rule car
LEFT JOIN service_category sc ON car.category_id = sc.id
WHERE car.category_type = 'service'
ORDER BY car.category_id, car.sort_order;

SELECT '' AS '';
SELECT '--- 商品类目准入规则 ---' AS '';
SELECT 
  car.id,
  pc.name AS '类目名称',
  car.rule_type,
  car.rule_name,
  car.is_mandatory,
  car.status
FROM category_access_rule car
LEFT JOIN product_category pc ON car.category_id = pc.id
WHERE car.category_type = 'product'
ORDER BY car.category_id, car.sort_order;

SELECT '' AS '';
SELECT '准入规则总数：' AS '统计', COUNT(*) AS '数量' 
FROM category_access_rule;

-- =====================================================
-- 4. 验证类目属性
-- =====================================================
SELECT '' AS '';
SELECT '--- 服务类目属性 ---' AS '';
SELECT 
  ca.id,
  sc.name AS '类目名称',
  ca.attribute_name,
  ca.attribute_type,
  ca.is_required,
  ca.is_searchable
FROM category_attribute ca
LEFT JOIN service_category sc ON ca.category_id = sc.id
WHERE ca.category_type = 'service'
ORDER BY ca.category_id, ca.sort_order;

SELECT '' AS '';
SELECT '--- 商品类目属性 ---' AS '';
SELECT 
  ca.id,
  pc.name AS '类目名称',
  ca.attribute_name,
  ca.attribute_type,
  ca.is_required,
  ca.is_searchable
FROM category_attribute ca
LEFT JOIN product_category pc ON ca.category_id = pc.id
WHERE ca.category_type = 'product'
ORDER BY ca.category_id, ca.sort_order;

SELECT '' AS '';
SELECT '类目属性总数：' AS '统计', COUNT(*) AS '数量' 
FROM category_attribute;

-- =====================================================
-- 5. 验证服务模板
-- =====================================================
SELECT '' AS '';
SELECT '--- 服务模板 ---' AS '';
SELECT 
  st.id,
  st.template_name,
  sc.name AS '类目名称',
  st.base_price,
  st.base_duration,
  st.template_type,
  st.status
FROM service_template st
LEFT JOIN service_category sc ON st.category_id = sc.id
ORDER BY st.category_id, st.id;

SELECT '' AS '';
SELECT '服务模板总数：' AS '统计', COUNT(*) AS '数量' 
FROM service_template;

-- =====================================================
-- 6. 验证模板服务项
-- =====================================================
SELECT '' AS '';
SELECT '--- 模板服务项 ---' AS '';
SELECT 
  sti.id,
  st.template_name,
  sti.item_name,
  sti.price_adjustment,
  sti.duration_adjustment,
  sti.is_optional
FROM service_template_item sti
LEFT JOIN service_template st ON sti.template_id = st.id
ORDER BY sti.template_id, sti.sort_order;

SELECT '' AS '';
SELECT '模板服务项总数：' AS '统计', COUNT(*) AS '数量' 
FROM service_template_item;

-- =====================================================
-- 7. 验证外键约束
-- =====================================================
SELECT '' AS '';
SELECT '--- 外键约束验证 ---' AS '';

-- 检查是否有孤立的准入规则（服务类目）
SELECT '检查孤立的准入规则（服务类目）...' AS '检查项';
SELECT COUNT(*) AS '孤立记录数' 
FROM category_access_rule car
LEFT JOIN service_category sc ON car.category_id = sc.id AND car.category_type = 'service'
WHERE sc.id IS NULL AND car.category_type = 'service';

-- 检查是否有孤立的准入规则（商品类目）
SELECT '检查孤立的准入规则（商品类目）...' AS '检查项';
SELECT COUNT(*) AS '孤立记录数' 
FROM category_access_rule car
LEFT JOIN product_category pc ON car.category_id = pc.id AND car.category_type = 'product'
WHERE pc.id IS NULL AND car.category_type = 'product';

-- 检查是否有孤立的服务模板
SELECT '检查孤立的服务模板...' AS '检查项';
SELECT COUNT(*) AS '孤立记录数' 
FROM service_template st
LEFT JOIN service_category sc ON st.category_id = sc.id
WHERE sc.id IS NULL;

-- 检查是否有孤立的模板服务项
SELECT '检查孤立的模板服务项...' AS '检查项';
SELECT COUNT(*) AS '孤立记录数' 
FROM service_template_item sti
LEFT JOIN service_template st ON sti.template_id = st.id
WHERE st.id IS NULL;

-- =====================================================
-- 8. 数据完整性摘要
-- =====================================================
SELECT '' AS '';
SELECT '========================================' AS '';
SELECT '✓ 数据验证完成！' AS '状态';
SELECT '========================================' AS '';

SELECT '数据完整性摘要:' AS '';
SELECT 
  (SELECT COUNT(*) FROM service_category) AS '服务类目数',
  (SELECT COUNT(*) FROM product_category) AS '商品类目数',
  (SELECT COUNT(*) FROM category_access_rule) AS '准入规则数',
  (SELECT COUNT(*) FROM category_attribute) AS '类目属性数',
  (SELECT COUNT(*) FROM service_template) AS '服务模板数',
  (SELECT COUNT(*) FROM service_template_item) AS '模板服务项数',
  (SELECT COUNT(*) FROM category_operation_log) AS '操作日志数';

SELECT '========================================' AS '';
