-- =====================================================
-- 平台端 OA 系统数据库索引优化脚本
-- 创建日期：2026-04-26
-- 优化目标：提升审批、公文、会议、任务、资料查询性能
-- =====================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 一、审批流程表 (oa_approval) 索引优化
-- =====================================================

-- 1.1 状态查询索引（高频查询：待审批、已批准、已拒绝）
CREATE INDEX IF NOT EXISTS idx_approval_status 
ON oa_approval(status, created_at DESC);

-- 1.2 申请人查询索引
CREATE INDEX IF NOT EXISTS idx_approval_applicant 
ON oa_approval(applicant_id, status);

-- 1.3 审批类型索引
CREATE INDEX IF NOT EXISTS idx_approval_type 
ON oa_approval(type, status);

-- 1.4 紧急程度索引（用于优先处理紧急审批）
CREATE INDEX IF NOT EXISTS idx_approval_urgency 
ON oa_approval(urgency_level, status, created_at DESC);

-- 1.5 复合索引：商家 + 状态 + 创建时间（多租户查询优化）
CREATE INDEX IF NOT EXISTS idx_approval_merchant_status 
ON oa_approval(merchant_id, status, created_at DESC);

-- 1.6 复合索引：审批流程节点查询优化
CREATE INDEX IF NOT EXISTS idx_approval_node_status 
ON oa_approval(current_node_id, status);

-- =====================================================
-- 二、审批节点表 (oa_approval_node) 索引优化
-- =====================================================

-- 2.1 节点审批人索引（高频查询：待我审批）
CREATE INDEX IF NOT EXISTS idx_approval_node_approver 
ON oa_approval_node(node_approver, node_status, created_at DESC);

-- 2.2 审批流程 ID 索引
CREATE INDEX IF NOT EXISTS idx_approval_node_process 
ON oa_approval_node(approval_id, node_order);

-- 2.3 节点状态索引
CREATE INDEX IF NOT EXISTS idx_approval_node_status 
ON oa_approval_node(node_status, node_approver);

-- =====================================================
-- 三、公文表 (oa_document) 索引优化
-- =====================================================

-- 3.1 公文状态索引（高频查询：草稿、已发布）
CREATE INDEX IF NOT EXISTS idx_document_status 
ON oa_document(status, published_at DESC);

-- 3.2 发布人查询索引
CREATE INDEX IF NOT EXISTS idx_document_publisher 
ON oa_document(publisher_id, status);

-- 3.3 公文类型索引
CREATE INDEX IF NOT EXISTS idx_document_type 
ON oa_document(type, status);

-- 3.4 公文编号唯一索引
CREATE UNIQUE INDEX IF NOT EXISTS uk_document_no 
ON oa_document(document_no);

-- 3.5 复合索引：商家 + 状态 + 发布时间（多租户查询）
CREATE INDEX IF NOT EXISTS idx_document_merchant_status 
ON oa_document(merchant_id, status, published_at DESC);

-- 3.6 全文索引：标题和内容搜索（MySQL 5.7+）
-- 注意：如果数据量较大，建议启用全文索引提升搜索性能
-- CREATE FULLTEXT INDEX IF NOT EXISTS ft_document_content 
-- ON oa_document(title, content);

-- =====================================================
-- 四、公文阅读记录表 (oa_document_read) 索引优化
-- =====================================================

-- 4.1 用户 + 公文唯一索引（防止重复阅读记录）
CREATE UNIQUE INDEX IF NOT EXISTS uk_document_read_user 
ON oa_document_read(document_id, user_id);

-- 4.2 公文 ID 索引（统计阅读人数）
CREATE INDEX IF NOT EXISTS idx_document_read_document 
ON oa_document_read(document_id, read_time);

-- 4.3 用户 ID 索引（查询用户阅读记录）
CREATE INDEX IF NOT EXISTS idx_document_read_user 
ON oa_document_read(user_id, read_time DESC);

-- =====================================================
-- 五、会议表 (oa_meeting) 索引优化
-- =====================================================

-- 5.1 会议状态索引
CREATE INDEX IF NOT EXISTS idx_meeting_status 
ON oa_meeting(status, start_time);

-- 5.2 会议时间范围查询索引
CREATE INDEX IF NOT EXISTS idx_meeting_time_range 
ON oa_meeting(start_time, end_time);

-- 5.3 主持人查询索引
CREATE INDEX IF NOT EXISTS idx_meeting_host 
ON oa_meeting(host_id, start_time DESC);

-- 5.4 会议室索引
CREATE INDEX IF NOT EXISTS idx_meeting_room 
ON oa_meeting(meeting_room_id, start_time, end_time);

-- 5.5 复合索引：商家 + 状态 + 开始时间
CREATE INDEX IF NOT EXISTS idx_meeting_merchant_status 
ON oa_meeting(merchant_id, status, start_time ASC);

-- 5.6 创建人索引
CREATE INDEX IF NOT EXISTS idx_meeting_creator 
ON oa_meeting(creator_id, created_at DESC);

-- =====================================================
-- 六、会议室表 (oa_meeting_room) 索引优化
-- =====================================================

-- 6.1 会议室状态索引
CREATE INDEX IF NOT EXISTS idx_meeting_room_status 
ON oa_meeting_room(status, merchant_id);

-- 6.2 商家索引
CREATE INDEX IF NOT EXISTS idx_meeting_room_merchant 
ON oa_meeting_room(merchant_id, floor, capacity);

-- =====================================================
-- 七、任务表 (oa_task) 索引优化
-- =====================================================

-- 7.1 任务状态索引
CREATE INDEX IF NOT EXISTS idx_task_status 
ON oa_task(status, priority DESC, created_at DESC);

-- 7.2 负责人查询索引（我的任务）
CREATE INDEX IF NOT EXISTS idx_task_owner 
ON oa_task(owner_id, status, priority DESC);

-- 7.3 创建人查询索引
CREATE INDEX IF NOT EXISTS idx_task_creator 
ON oa_task(creator_id, created_at DESC);

-- 7.4 优先级索引
CREATE INDEX IF NOT EXISTS idx_task_priority 
ON oa_task(priority, status, due_date ASC);

-- 7.5 截止日期索引（逾期任务查询）
CREATE INDEX IF NOT EXISTS idx_task_due_date 
ON oa_task(due_date, status);

-- 7.6 复合索引：商家 + 负责人 + 状态
CREATE INDEX IF NOT EXISTS idx_task_merchant_owner 
ON oa_task(merchant_id, owner_id, status);

-- 7.7 任务类型索引
CREATE INDEX IF NOT EXISTS idx_task_type 
ON oa_task(type, status);

-- =====================================================
-- 八、任务日志表 (oa_task_log) 索引优化
-- =====================================================

-- 8.1 任务 ID 索引
CREATE INDEX IF NOT EXISTS idx_task_log_task 
ON oa_task_log(task_id, log_time DESC);

-- 8.2 操作人索引
CREATE INDEX IF NOT EXISTS idx_task_log_operator 
ON oa_task_log(operator_id, log_time DESC);

-- =====================================================
-- 九、资料表 (oa_material) 索引优化
-- =====================================================

-- 9.1 资料分类索引
CREATE INDEX IF NOT EXISTS idx_material_category 
ON oa_material(category, status, uploaded_at DESC);

-- 9.2 上传人索引
CREATE INDEX IF NOT EXISTS idx_material_uploader 
ON oa_material(uploader_id, uploaded_at DESC);

-- 9.3 公开状态索引
CREATE INDEX IF NOT EXISTS idx_material_public 
ON oa_material(is_public, merchant_id, downloaded_count DESC);

-- 9.4 商家索引
CREATE INDEX IF NOT EXISTS idx_material_merchant 
ON oa_material(merchant_id, category, status);

-- 9.5 文件类型索引
CREATE INDEX IF NOT EXISTS idx_material_file_type 
ON oa_material(file_type, merchant_id);

-- 9.6 下载次数索引（热门资料排行）
CREATE INDEX IF NOT EXISTS idx_material_downloads 
ON oa_material(merchant_id, download_count DESC);

-- =====================================================
-- 十、提醒表 (oa_reminder) 索引优化
-- =====================================================

-- 10.1 用户 + 未读状态索引
CREATE INDEX IF NOT EXISTS idx_reminder_user_unread 
ON oa_reminder(user_id, is_read, remind_time DESC);

-- 10.2 提醒时间索引
CREATE INDEX IF NOT EXISTS idx_reminder_time 
ON oa_reminder(remind_time, is_read);

-- 10.3 关联类型索引
CREATE INDEX IF NOT EXISTS idx_reminder_relation 
ON oa_reminder(related_type, related_id);

-- =====================================================
-- 十一、操作日志表 (oa_operation_log) 索引优化
-- =====================================================

-- 11.1 操作人索引
CREATE INDEX IF NOT EXISTS idx_operation_log_operator 
ON oa_operation_log(operator_id, operation_time DESC);

-- 11.2 操作类型索引
CREATE INDEX IF NOT EXISTS idx_operation_log_type 
ON oa_operation_log(operation_type, operation_time DESC);

-- 11.3 操作时间索引
CREATE INDEX IF NOT EXISTS idx_operation_log_time 
ON oa_operation_log(operation_time DESC);

-- 11.4 目标对象索引
CREATE INDEX IF NOT EXISTS idx_operation_log_target 
ON oa_operation_log(target_type, target_id);

-- =====================================================
-- 十二、审批流程实例表 (oa_approval_instance) 索引优化
-- =====================================================

-- 12.1 流程定义 ID 索引
CREATE INDEX IF NOT EXISTS idx_approval_instance_process 
ON oa_approval_instance(process_id, status, created_at DESC);

-- 12.2 当前节点索引
CREATE INDEX IF NOT EXISTS idx_approval_instance_node 
ON oa_approval_instance(current_node_id, status);

-- 12.3 状态索引
CREATE INDEX IF NOT EXISTS idx_approval_instance_status 
ON oa_approval_instance(status, created_at DESC);

-- =====================================================
-- 十三、性能优化建议说明
-- =====================================================

-- 13.1 索引使用注意事项：
--   - 定期使用 EXPLAIN 分析 SQL 执行计划
--   - 监控慢查询日志，针对性添加索引
--   - 避免在索引列上使用函数或计算
--   - 定期清理未使用的索引，减少维护成本

-- 13.2 索引维护建议：
--   - 每月执行一次 ANALYZE TABLE 更新统计信息
--   - 定期检查索引碎片，必要时重建索引
--   - 大表（>100 万行）考虑分区策略

-- 13.3 查询优化建议：
--   - 使用覆盖索引减少回表查询
--   - 避免 SELECT *，只查询需要的字段
--   - 使用 LIMIT 限制返回结果数量
--   - 合理使用 UNION ALL 替代 OR 条件

-- =====================================================
-- 十四、索引统计信息查询
-- =====================================================

-- 查询所有索引信息
-- SELECT 
--     TABLE_NAME,
--     INDEX_NAME,
--     COLUMN_NAME,
--     SEQ_IN_INDEX,
--     NON_UNIQUE,
--     INDEX_TYPE
-- FROM information_schema.STATISTICS
-- WHERE TABLE_SCHEMA = DATABASE()
--   AND TABLE_NAME LIKE 'oa_%'
-- ORDER BY TABLE_NAME, INDEX_NAME;

-- 查询表大小和行数
-- SELECT 
--     TABLE_NAME,
--     TABLE_ROWS,
--     ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS 'Size(MB)',
--     ROUND(DATA_LENGTH / 1024 / 1024, 2) AS 'Data(MB)',
--     ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS 'Index(MB)'
-- FROM information_schema.TABLES
-- WHERE TABLE_SCHEMA = DATABASE()
--   AND TABLE_NAME LIKE 'oa_%'
-- ORDER BY TABLE_ROWS DESC;

-- =====================================================
-- 脚本结束
-- =====================================================

SET FOREIGN