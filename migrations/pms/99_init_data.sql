-- =====================================================
-- PMS 系统 - 初始化数据脚本
-- 创建时间：2026-04-26
-- 说明：服务流程模板、服务标准模板、评价标签等基础数据
-- =====================================================

-- ==========================================
-- 1. 初始化服务流程模板
-- ==========================================

-- 宠物美容服务流程
INSERT INTO `pms_service_process` 
(`merchant_id`, `service_item_id`, `name`, `description`, `steps`, `estimated_duration`, `status`, `version`, `is_default`) 
VALUES
(1, NULL, '标准美容服务流程', '适用于大多数宠物的标准美容服务流程', 
'[
  {"step": 1, "name": "接待检查", "description": "检查宠物身体状况，确认服务需求", "duration": 10},
  {"step": 2, "name": "梳理毛发", "description": "梳理宠物毛发，去除打结", "duration": 15},
  {"step": 3, "name": "洗澡清洁", "description": "使用专业洗浴用品清洁宠物", "duration": 20},
  {"step": 4, "name": "吹干毛发", "description": "彻底吹干宠物毛发", "duration": 20},
  {"step": 5, "name": "修剪造型", "description": "根据要求进行修剪造型", "duration": 30},
  {"step": 6, "name": "细节处理", "description": "清理耳朵、修剪指甲等", "duration": 15},
  {"step": 7, "name": "最终检查", "description": "检查服务质量，拍照记录", "duration": 10}
]',
120, 1, '1.0', 1);

-- 宠物医疗服务流程
INSERT INTO `pms_service_process` 
(`merchant_id`, `service_item_id`, `name`, `description`, `steps`, `estimated_duration`, `status`, `version`, `is_default`) 
VALUES
(1, NULL, '标准医疗服务流程', '适用于宠物常规诊疗服务', 
'[
  {"step": 1, "name": "问诊登记", "description": "了解宠物症状和病史", "duration": 10},
  {"step": 2, "name": "体格检查", "description": "进行全面体格检查", "duration": 15},
  {"step": 3, "name": "辅助检查", "description": "必要时进行化验、X 光等检查", "duration": 30},
  {"step": 4, "name": "诊断治疗", "description": "确诊并制定治疗方案", "duration": 20},
  {"step": 5, "name": "用药指导", "description": "告知用药方法和注意事项", "duration": 10},
  {"step": 6, "name": "复诊安排", "description": "安排复诊时间和注意事项", "duration": 5}
]',
90, 1, '1.0', 1);

-- 宠物洗浴服务流程
INSERT INTO `pms_service_process` 
(`merchant_id`, `service_item_id`, `name`, `description`, `steps`, `estimated_duration`, `status`, `version`, `is_default`) 
VALUES
(1, NULL, '标准洗浴服务流程', '适用于宠物基础洗浴服务', 
'[
  {"step": 1, "name": "预处理", "description": "梳理毛发，检查皮肤状况", "duration": 10},
  {"step": 2, "name": "初次清洗", "description": "去除表面污垢", "duration": 10},
  {"step": 3, "name": "深层清洁", "description": "使用专业浴液深层清洁", "duration": 15},
  {"step": 4, "name": "护理论理", "description": "使用护毛素护理", "duration": 10},
  {"step": 5, "name": "吹干梳理", "description": "吹干并梳理毛发", "duration": 20},
  {"step": 6, "name": "完工检查", "description": "检查清洁效果", "duration": 5}
]',
70, 1, '1.0', 1);

-- ==========================================
-- 2. 初始化服务标准模板
-- ==========================================

-- 美容服务操作标准
INSERT INTO `pms_service_standard` 
(`merchant_id`, `service_item_id`, `name`, `code`, `standard_type`, `content`, `check_items`, `version`, `status`, `is_mandatory`) 
VALUES
(1, NULL, '宠物美容服务操作标准', 'STD-GROOMING-001', '操作标准',
'{
  "general_requirements": [
    "操作人员必须持有相关资质证书",
    "服务前必须洗手消毒",
    "必须使用一次性或消毒后的工具",
    "服务过程必须轻柔，避免伤害宠物"
  ],
  "environment_requirements": [
    "美容室温度保持在 20-25 度",
    "保持环境清洁无异味",
    "工具摆放整齐有序"
  ],
  "operation_requirements": [
    "洗澡水温控制在 35-38 度",
    "吹风机温度不宜过高",
    "修剪时注意不要剪伤宠物",
    "使用宠物专用洗护用品"
  ]
}',
'[
  {"item": "工具消毒", "required": true, "weight": 20},
  {"item": "水温控制", "required": true, "weight": 15},
  {"item": "操作手法", "required": true, "weight": 25},
  {"item": "服务态度", "required": true, "weight": 20},
  {"item": "服务质量", "required": true, "weight": 20}
]',
'1.0', 1, 1);

-- 医疗服务质量标准
INSERT INTO `pms_service_standard` 
(`merchant_id`, `service_item_id`, `name`, `code`, `standard_type`, `content`, `check_items`, `version`, `status`, `is_mandatory`) 
VALUES
(1, NULL, '宠物医疗服务质量标准', 'STD-MEDICAL-001', '质量标准',
'{
  "diagnosis_requirements": [
    "必须详细询问病史和症状",
    "必须进行全面的体格检查",
    "必要时进行辅助检查",
    "诊断必须有依据"
  ],
  "treatment_requirements": [
    "治疗方案必须科学合理",
    "用药必须规范",
    "必须告知治疗风险和注意事项",
    "必须做好治疗记录"
  ],
  "service_requirements": [
    "态度亲切，耐心解答",
    "保护宠物隐私",
    "合理收费，明码标价"
  ]
}',
'[
  {"item": "诊断准确性", "required": true, "weight": 30},
  {"item": "治疗规范性", "required": true, "weight": 30},
  {"item": "服务态度", "required": true, "weight": 20},
  {"item": "沟通效果", "required": true, "weight": 20}
]',
'1.0', 1, 1);

-- 服务安全标准
INSERT INTO `pms_service_standard` 
(`merchant_id`, `service_item_id`, `name`, `code`, `standard_type`, `content`, `check_items`, `version`, `status`, `is_mandatory`) 
VALUES
(1, NULL, '宠物服务安全标准', 'STD-SAFETY-001', '安全标准',
'{
  "pet_safety": [
    "服务前必须检查宠物身体状况",
    "发现异常必须及时告知主人",
    "禁止对患病宠物进行非必要服务",
    "服务过程必须防止宠物逃脱"
  ],
  "operation_safety": [
    "电器设备必须定期检查",
    "尖锐工具必须妥善保管",
    "化学品必须安全存放",
    "必须配备急救用品"
  ],
  "hygiene_safety": [
    "必须定期消毒工作环境",
    "垃圾必须及时清理",
    "发现传染病必须隔离处理"
  ]
}',
'[
  {"item": "宠物安全检查", "required": true, "weight": 30},
  {"item": "设备安全", "required": true, "weight": 25},
  {"item": "操作安全", "required": true, "weight": 25},
  {"item": "卫生安全", "required": true, "weight": 20}
]',
'1.0', 1, 1);

-- ==========================================
-- 3. 初始化评价标签
-- ==========================================

-- 正面评价标签
INSERT INTO `pms_review_tag` (`merchant_id`, `tag_name`, `tag_type`, `category`, `sort_order`, `status`, `is_system`) VALUES
(1, '技术专业', 'positive', 'skill', 1, 1, 1),
(1, '服务周到', 'positive', 'service', 2, 1, 1),
(1, '环境优美', 'positive', 'environment', 3, 1, 1),
(1, '态度友好', 'positive', 'attitude', 4, 1, 1),
(1, '耐心细致', 'positive', 'attitude', 5, 1, 1),
(1, '效果满意', 'positive', 'service', 6, 1, 1),
(1, '价格合理', 'positive', 'service', 7, 1, 1),
(1, '设备先进', 'positive', 'environment', 8, 1, 1),
(1, '交通便利', 'positive', 'environment', 9, 1, 1),
(1, '值得信赖', 'positive', 'service', 10, 1, 1);

-- 负面评价标签
INSERT INTO `pms_review_tag` (`merchant_id`, `tag_name`, `tag_type`, `category`, `sort_order`, `status`, `is_system`) VALUES
(1, '技术一般', 'negative', 'skill', 1, 1, 1),
(1, '服务冷淡', 'negative', 'attitude', 2, 1, 1),
(1, '环境嘈杂', 'negative', 'environment', 3, 1, 1),
(1, '等待时间长', 'negative', 'service', 4, 1, 1),
(1, '价格偏高', 'negative', 'service', 5, 1, 1),
(1, '效果不佳', 'negative', 'service', 6, 1, 1),
(1, '沟通困难', 'negative', 'attitude', 7, 1, 1),
(1, '卫生欠佳', 'negative', 'environment', 8, 1, 1);

-- 中性评价标签
INSERT INTO `pms_review_tag` (`merchant_id`, `tag_name`, `tag_type`, `category`, `sort_order`, `status`, `is_system`) VALUES
(1, '中规中矩', 'neutral', 'service', 1, 1, 1),
(1, '有待改进', 'neutral', 'service', 2, 1, 1),
(1, '可以接受', 'neutral', 'service', 3, 1, 1);

-- ==========================================
-- 4. 初始化技师等级和类型说明
-- ==========================================

-- 这里只是注释说明，实际数据在业务中动态创建
-- 技师类型 (technician_type):
-- - veterinarian: 兽医
-- - groomer: 美容师
-- - bather: 洗浴师
-- - nurse: 助理护士

-- 技师级别 (level):
-- - junior: 初级（1-2 年经验）
-- - intermediate: 中级（3-5 年经验）
-- - senior: 高级（5-8 年经验）
-- - expert: 专家级（8 年以上经验）

-- ==========================================
-- 5. 初始化服务类型说明
-- ==========================================

-- 服务类型 (type):
-- - medical: 医疗服务
-- - grooming: 美容服务
-- - bathing: 洗浴服务
-- - boarding: 寄养服务
-- - training: 训练服务
-- - vaccination: 疫苗接种
-- - checkup: 体检服务
-- - surgery: 手术服务
-- - beauty: 美体服务
-- - others: 其他服务

-- ==========================================
-- 6. 初始化预约状态说明
-- ==========================================

-- 预约状态 (status):
-- - pending: 待确认
-- - confirmed: 已确认
-- - in_progress: 服务中
-- - completed: 已完成
-- - cancelled: 已取消
-- - no_show: 未到店

-- ==========================================
-- 7. 初始化服务记录状态说明
-- ==========================================

-- 服务记录状态 (status):
-- - in_progress: 进行中
-- - completed: 已完成

-- ==========================================
-- 8. 初始化反馈类型说明
-- ==========================================

-- 反馈类型 (feedback_type):
-- - complaint: 投诉
-- - suggestion: 建议
-- - praise: 表扬

-- ==========================================
-- 9. 初始化检查类型说明
-- ==========================================

-- 检查类型 (check_type):
-- - routine: 常规检查
-- - spot: 抽查
-- - special: 专项检查

-- ==========================================
-- 10. 初始化异常严重程度说明
-- ==========================================

-- 严重程度 (severity_level):
-- - low: 低（轻微影响，可快速解决）
-- - medium: 中（一定影响，需要处理）
-- - high: 高（严重影响，需要立即处理）
-- - critical: 严重（极其严重，需要紧急处理）

-- ==========================================
-- 11. 初始化考核类型说明
-- ==========================================

-- 考核类型 (assessment_type):
-- - monthly: 月度考核
-- - quarterly: 季度考核
-- - annual: 年度考核

-- 绩效等级 (performance_level):
-- - S: 优秀（90-100 分）
-- - A: 良好（80-89 分）
-- - B: 合格（70-79 分）
-- - C: 需改进（60-69 分）
-- - D: 不合格（60 分以下）

-- ==========================================
-- 12. 初始化培训类型说明
-- ==========================================

-- 培训类型 (training_type):
-- - internal: 内部培训
-- - external: 外部培训
-- - online: 在线培训
-- - offline: 线下培训

-- ==========================================
-- 13. 初始化请假类型说明
-- ==========================================

-- 请假类型 (leave_type):
-- - sick: 病假
-- - personal: 事假
-- - annual: 年假
-- - other: 其他

-- ==========================================
-- 14. 初始化排班班次说明
-- ==========================================

-- 班次类型 (shift_type):
-- - morning: 早班（9:00-17:00）
-- - afternoon: 中班（12:00-20:00）
-- - night: 晚班（14:00-22:00）
-- - full_day: 全天班（9:00-22:00）

-- ==========================================
-- 15. 初始化提醒类型说明
-- ==========================================

-- 提醒类型 (reminder_type):
-- - SMS: 短信提醒
-- - WeChat: 微信提醒
-- - Phone: 电话提醒

-- ==========================================
-- 16. 初始化套餐类型说明
-- ==========================================

-- 套餐类型 (type):
-- - package: 服务套餐
-- - member: 会员服务

-- ==========================================
-- 17. 初始化标准类型说明
-- ==========================================

-- 标准类型 (standard_type):
-- - operation: 操作标准
-- - quality: 质量标准
-- - safety: 安全标准

-- ==========================================
-- 18. 初始化评价标签分类说明
-- ==========================================

-- 标签分类 (category):
-- - service: 服务
-- - environment: 环境
-- - attitude: 态度
-- - skill: 技术

-- ==========================================
-- 19. 初始化预约来源说明
-- ==========================================

-- 预约来源 (source):
-- - app: APP
-- - miniprogram: 小程序
-- - phone: 电话
-- - walkin: 现场
-- - wechat: 微信

-- ==========================================
-- 20. 初始化审批状态说明
-- ==========================================

-- 审批状态 (approve_status):
-- - pending: 待审批
-- - approved: 已通过
-- - rejected: 已拒绝

-- ==========================================
-- 21. 初始化支付状态说明
-- ==========================================

-- 支付状态 (payment_status):
-- - pending: 待支付
-- - paid: 已支付
-- - cancelled: 已取消

-- ==========================================
-- 22. 初始化实施状态说明
-- ==========================================

-- 实施状态 (implementation_status):
-- - pending: 待实施
-- - in_progress: 实施中
-- - completed: 已完成
-- - verified: 已验证

-- ==========================================
-- 23. 初始化响应状态说明
-- ==========================================

-- 响应状态 (response_status):
-- - pending: 待响应
-- - processed: 已处理
-- - closed: 已关闭

-- ==========================================
-- 24. 初始化工作状态说明
-- ==========================================

-- 工作状态 (work_status):
-- - active: 在职
-- - on_leave: 休假中
-- - resigned: 已离职

-- ==========================================
-- 25. 初始化队列状态说明
-- ==========================================

-- 队列状态 (status for queue):
-- - waiting: 等待中
-- - in_progress: 进行中
-- - completed: 已完成

-- ==========================================
-- 26. 初始化发送状态说明
-- ==========================================

-- 发送状态 (send_status):
-- - pending: 待发送
-- - success: 发送成功
-- - failed: 发送失败

-- ==========================================
-- 27. 初始化处理状态说明
-- ==========================================

-- 处理状态 (handle_status for exception):
-- - reported: 已报告
-- - investigating: 调查中
-- - handled: 已处理
-- - closed: 已关闭

-- ==========================================
-- 28. 初始化检查状态说明
-- ==========================================

-- 检查状态 (status for quality_check):
-- - pending: 待检查
-- - completed: 已完成
-- - follow_up: 需要跟进

-- ==========================================
-- 29. 初始化培训结果说明
-- ==========================================

-- 培训结果 (training_result):
-- - pass: 通过
-- - fail: 未通过
-- - excellent: 优秀

-- ==========================================
-- 30. 初始化异常类型说明
-- ==========================================

-- 预约异常类型 (exception_type for appointment):
-- - customer_cancel: 客户取消
-- - merchant_cancel: 商家取消
-- - technician_absent: 技师缺席
-- - equipment_failure: 设备故障
-- - other: 其他

-- 服务异常类型 (exception_type for service):
-- - quality_issue: 服务质量问题
-- - pet_discomfort: 宠物不适
-- - equipment_failure: 设备故障
-- - operation_error: 人员操作失误
-- - other: 其他

-- ==========================================
-- 结束提示
-- ==========================================
-- 初始化数据插入完成！
-- 请根据实际情况修改 merchant_id 等参数
-- ==========================================
