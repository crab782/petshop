-- =====================================================
-- BI 实时数据服务数据库迁移
-- 创建时间：2026-04-26
-- 描述：创建 BI 实时数据计算、地域分析、预警处置、商家权重相关表
-- =====================================================

-- -----------------------------------------------------
-- 商家权重表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS bi_merchant_weight (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    merchant_id BIGINT NOT NULL COMMENT '商家 ID',
    weight_score DECIMAL(5,2) DEFAULT 100.00 COMMENT '权重分数 (0-100)',
    search_weight DECIMAL(5,2) DEFAULT 100.00 COMMENT '搜索权重 (0-100)',
    penalty_score DECIMAL(5,2) DEFAULT 0.00 COMMENT '惩罚分数 (0-100)',
    penalty_reason VARCHAR(500) COMMENT '处罚原因',
    penalty_start_time DATETIME COMMENT '处罚开始时间',
    penalty_end_time DATETIME COMMENT '处罚结束时间',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否有效',
    status VARCHAR(20) DEFAULT 'NORMAL' COMMENT '状态：NORMAL-正常，PENALTY-处罚，FROZEN-冻结',
    remark VARCHAR(500) COMMENT '备注',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_merchant_id (merchant_id),
    INDEX idx_status (status),
    INDEX idx_is_active (is_active),
    INDEX idx_weight_score (weight_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商家权重表';

-- -----------------------------------------------------
-- 预警处置记录表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS bi_alert_action (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    alert_log_id BIGINT NOT NULL COMMENT '告警日志 ID',
    action_type VARCHAR(50) NOT NULL COMMENT '操作类型：DEMOTE-降权，FREEZE-冻结，REMOVE_PRODUCT-下架商品',
    target_type VARCHAR(50) COMMENT '目标类型：MERCHANT-商家，PRODUCT-商品',
    target_id BIGINT COMMENT '目标 ID',
    action_reason VARCHAR(500) COMMENT '操作原因',
    demote_rate DECIMAL(5,2) COMMENT '降权比例',
    action_result VARCHAR(20) DEFAULT 'PENDING' COMMENT '操作结果：PENDING-待执行，SUCCESS-成功，FAILED-失败',
    action_data TEXT COMMENT '操作数据 (JSON)',
    executed_by BIGINT COMMENT '执行人 ID',
    executed_at DATETIME COMMENT '执行时间',
    confirmed_by BIGINT COMMENT '确认人 ID',
    confirmed_at DATETIME COMMENT '确认时间',
    confirm_remark VARCHAR(500) COMMENT '确认备注',
    is_undone BOOLEAN DEFAULT FALSE COMMENT '是否已撤销',
    undo_reason VARCHAR(500) COMMENT '撤销原因',
    undone_by BIGINT COMMENT '撤销人 ID',
    undone_at DATETIME COMMENT '撤销时间',
    status VARCHAR(20) DEFAULT 'PENDING' COMMENT '状态：PENDING-待执行，EXECUTED-已执行，CONFIRMED-已确认，UNDONE-已撤销',
    remark VARCHAR(500) COMMENT '备注',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_alert_log_id (alert_log_id),
    INDEX idx_action_type (action_type),
    INDEX idx_target (target_type, target_id),
    INDEX idx_status (status),
    INDEX idx_executed_at (executed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预警处置记录表';

-- -----------------------------------------------------
-- 告警规则表补充字段
-- -----------------------------------------------------
ALTER TABLE bi_alert_rule 
ADD COLUMN IF NOT EXISTS auto_action_type VARCHAR(50) COMMENT '自动处置类型：NONE-无，DEMOTE-降权，FREEZE-冻结，REMOVE-移除',
ADD COLUMN IF NOT EXISTS auto_action_params TEXT COMMENT '自动处置参数 (JSON)',
ADD COLUMN IF NOT EXISTS require_confirmation BOOLEAN DEFAULT TRUE COMMENT '是否需要确认';

-- -----------------------------------------------------
-- 插入默认商家权重数据
-- -----------------------------------------------------
INSERT INTO bi_merchant_weight (merchant_id, weight_score, search_weight, penalty_score, is_active, status, created_at, updated_at)
SELECT 
    id as merchant_id,
    100.00 as weight_score,
    100.00 as search_weight,
    0.00 as penalty_score,
    TRUE as is_active,
    'NORMAL' as status,
    NOW() as created_at,
    NOW() as updated_at
FROM merchant
WHERE id NOT IN (SELECT merchant_id FROM bi_merchant_weight)
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- -----------------------------------------------------
-- 插入默认告警规则
-- -----------------------------------------------------
INSERT INTO bi_alert_rule (
    rule_code, rule_name, rule_type, business_domain, metric_code, 
    condition_type, threshold_value, alert_level, alert_frequency,
    check_interval, is_active, description, created_at, updated_at
) VALUES 
(
    'ALERT_MERCHANT_COMPLAINT',
    '商家投诉率预警',
    'THRESHOLD',
    'MERCHANT',
    'MERCHANT_COMPLAINT_RATE',
    'gt',
    5.0,
    'HIGH',
    'IMMEDIATE',
    300,
    TRUE,
    '当商家投诉率超过 5% 时触发预警',
    NOW(),
    NOW()
),
(
    'ALERT_ORDER_VOLUME_DROP',
    '订单量下降预警',
    'THRESHOLD',
    'ORDER',
    'ORDER_VOLUME_DROP',
    'gt',
    50.0,
    'MEDIUM',
    'IMMEDIATE',
    300,
    TRUE,
    '当订单量下降超过 50% 时触发预警',
    NOW(),
    NOW()
),
(
    'ALERT_SALES_SURGE',
    '销售额激增预警',
    'THRESHOLD',
    'SALES',
    'SALES_SURGE',
    'gt',
    300.0,
    'HIGH',
    'IMMEDIATE',
    600,
    TRUE,
    '当销售额增长超过 300% 时触发预警（可能为刷单）',
    NOW(),
    NOW()
)
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- -----------------------------------------------------
-- 创建视图：商家权重排行榜
-- -----------------------------------------------------
CREATE OR REPLACE VIEW v_merchant_weight_ranking AS
SELECT 
    mw.id,
    mw.merchant_id,
    m.name as merchant_name,
    mw.weight_score,
    mw.search_weight,
    mw.penalty_score,
    mw.status,
    mw.is_active,
    RANK() OVER (ORDER BY mw.weight_score DESC) as weight_rank,
    RANK() OVER (ORDER BY mw.search_weight DESC) as search_rank
FROM bi_merchant_weight mw
LEFT JOIN merchant m ON mw.merchant_id = m.id
WHERE mw.is_active = TRUE
ORDER BY mw.weight_score DESC;

-- -----------------------------------------------------
-- 创建视图：预警处置统计
-- -----------------------------------------------------
CREATE OR REPLACE VIEW v_alert_action_stats AS
SELECT 
    DATE(executed_at) as action_date,
    action_type,
    target_type,
    COUNT(*) as total_count,
    SUM(CASE WHEN action_result = 'SUCCESS' THEN 1 ELSE 0 END) as success_count,
    SUM(CASE WHEN action_result = 'FAILED' THEN 1 ELSE 0 END) as failed_count,
    SUM(CASE WHEN is_undone = TRUE THEN 1 ELSE 0 END) as undone_count
FROM bi_alert_action
GROUP BY DATE(executed_at), action_type, target_type
ORDER BY action_date DESC, total_count DESC;
