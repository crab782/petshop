-- 为 appointment 表添加服务类型相关字段
-- 执行日期：2026-04-26
-- 说明：支持多种服务类型（寄养、训练、出行、殡葬等）

-- 添加服务类型字段
ALTER TABLE appointment 
ADD COLUMN service_type VARCHAR(50) COMMENT '服务类型：boarding(寄养), training(训练), transportation(出行), funeral(殡葬)'
AFTER notes;

-- 添加服务要求字段（JSON 格式）
ALTER TABLE appointment 
ADD COLUMN service_requirements TEXT COMMENT '服务特殊要求（JSON 格式）'
AFTER service_type;

-- 添加出行距离字段
ALTER TABLE appointment 
ADD COLUMN distance DOUBLE COMMENT '出行距离（公里）'
AFTER service_requirements;

-- 添加服务地址字段
ALTER TABLE appointment 
ADD COLUMN address VARCHAR(255) COMMENT '上门服务地址'
AFTER distance;

-- 添加紧急联系人字段
ALTER TABLE appointment 
ADD COLUMN emergency_contact VARCHAR(100) COMMENT '紧急联系人'
AFTER address;

-- 为 service 表添加服务类型字段（如果不存在）
ALTER TABLE service 
ADD COLUMN service_type VARCHAR(50) COMMENT '服务类型：boarding(寄养), training(训练), transportation(出行), funeral(殡葬)'
AFTER category;

-- 为 service 表添加最大容量字段（用于寄养服务）
ALTER TABLE service 
ADD COLUMN max_capacity INT COMMENT '最大容量'
AFTER service_type;

-- 为 service 表添加可用容量字段
ALTER TABLE service 
ADD COLUMN available_capacity INT COMMENT '可用容量'
AFTER max_capacity;

-- 为 service 表添加距离字段（用于出行服务）
ALTER TABLE service 
ADD COLUMN distance DOUBLE COMMENT '服务距离'
AFTER available_capacity;

-- 为 service 表添加要求字段
ALTER TABLE service 
ADD COLUMN requirements TEXT COMMENT '服务要求说明'
AFTER distance;

-- 为 service 表添加设备字段
ALTER TABLE service 
ADD COLUMN equipment TEXT COMMENT '所需设备'
AFTER requirements;

-- 创建索引以提高查询性能
CREATE INDEX idx_appointment_service_type ON appointment(service_type);
CREATE INDEX idx_appointment_status_type ON appointment(status, service_type);

-- 添加示例数据（可选）
-- UPDATE service SET service_type = 'boarding' WHERE name LIKE '%寄养%';
-- UPDATE service SET service_type = 'training' WHERE name LIKE '%训练%';
-- UPDATE service SET service_type = 'transportation' WHERE name LIKE '%出行%' OR name LIKE '%接送%';
-- UPDATE service SET service_type = 'funeral' WHERE name LIKE '%殡葬%' OR name LIKE '%宠物善终%';
