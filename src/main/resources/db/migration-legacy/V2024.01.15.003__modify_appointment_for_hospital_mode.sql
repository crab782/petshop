-- ========================================
-- 预约表医院模式改造迁移脚本
-- 版本: V2024.01.15.003
-- 说明: 为预约表添加医院式工作流程支持
-- ========================================

-- 1. 添加新字段
ALTER TABLE appointment
    ADD COLUMN schedule_id INT NULL COMMENT '关联排班ID' AFTER merchant_id,
    ADD COLUMN time_slot_id INT NULL COMMENT '关联时间段ID' AFTER schedule_id,
    ADD COLUMN queue_number INT NULL COMMENT '排队号码' AFTER status,
    ADD COLUMN paid_at TIMESTAMP NULL COMMENT '支付时间' AFTER total_price,
    ADD COLUMN checked_in_at TIMESTAMP NULL COMMENT '签到时间' AFTER paid_at,
    ADD COLUMN in_service_at TIMESTAMP NULL COMMENT '开始服务时间' AFTER checked_in_at,
    ADD COLUMN completed_at TIMESTAMP NULL COMMENT '完成时间' AFTER in_service_at,
    ADD COLUMN cancelled_at TIMESTAMP NULL COMMENT '取消时间' AFTER completed_at,
    ADD COLUMN cancel_reason VARCHAR(255) NULL COMMENT '取消原因' AFTER cancelled_at,
    ADD COLUMN refund_amount DECIMAL(10,2) DEFAULT 0.00 COMMENT '退款金额' AFTER cancel_reason,
    ADD COLUMN transaction_id VARCHAR(100) NULL COMMENT '支付交易ID' AFTER refund_amount;

-- 2. 修改状态字段以支持新的工作流程
-- 先创建临时列存储新的状态值
ALTER TABLE appointment
    ADD COLUMN status_new ENUM('pending_payment', 'paid', 'checked_in', 'in_service', 'completed', 'cancelled', 'no_show') NULL COMMENT '预约状态(新)' AFTER status;

-- 迁移现有数据到新状态
UPDATE appointment SET status_new = 
    CASE status
        WHEN 'pending' THEN 'pending_payment'
        WHEN 'confirmed' THEN 'paid'
        WHEN 'completed' THEN 'completed'
        WHEN 'cancelled' THEN 'cancelled'
        ELSE 'pending_payment'
    END;

-- 删除旧的状态列
ALTER TABLE appointment DROP COLUMN status;

-- 重命名新状态列为status
ALTER TABLE appointment CHANGE COLUMN status_new status ENUM('pending_payment', 'paid', 'checked_in', 'in_service', 'completed', 'cancelled', 'no_show') NOT NULL DEFAULT 'pending_payment' COMMENT '预约状态: pending_payment-待支付, paid-已支付, checked_in-已签到, in_service-服务中, completed-已完成, cancelled-已取消, no_show-爽约';

-- 3. 添加索引以优化查询性能
CREATE INDEX idx_appointment_schedule_id ON appointment(schedule_id);
CREATE INDEX idx_appointment_time_slot_id ON appointment(time_slot_id);
CREATE INDEX idx_appointment_user_status ON appointment(user_id, status);
CREATE INDEX idx_appointment_merchant_status ON appointment(merchant_id, status);
CREATE INDEX idx_appointment_time ON appointment(appointment_time);

-- 4. 添加外键约束
ALTER TABLE appointment
    ADD CONSTRAINT fk_appointment_schedule 
        FOREIGN KEY (schedule_id) REFERENCES schedule(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_appointment_time_slot 
        FOREIGN KEY (time_slot_id) REFERENCES time_slot(id) ON DELETE SET NULL;

-- ========================================
-- 迁移说明:
-- 1. 新增字段均为可空，兼容现有数据
-- 2. 状态映射关系:
--    pending -> pending_payment (待处理 -> 待支付)
--    confirmed -> paid (已确认 -> 已支付)
--    completed -> completed (已完成 -> 已完成)
--    cancelled -> cancelled (已取消 -> 已取消)
-- 3. 新增状态说明:
--    pending_payment: 待支付 - 预约创建后等待支付
--    paid: 已支付 - 支付完成等待签到
--    checked_in: 已签到 - 用户已到店签到等待服务
--    in_service: 服务中 - 正在接受服务
--    completed: 已完成 - 服务完成
--    cancelled: 已取消 - 预约已取消
--    no_show: 爽约 - 未按时到店
-- ========================================
