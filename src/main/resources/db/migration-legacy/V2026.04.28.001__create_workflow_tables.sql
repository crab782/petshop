-- 工作流引擎表 - 自定义扩展表
-- Activiti 引擎表会自动创建

CREATE TABLE IF NOT EXISTS wf_process_definition (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    process_key VARCHAR(100) NOT NULL COMMENT '流程标识',
    process_name VARCHAR(200) NOT NULL COMMENT '流程名称',
    category VARCHAR(50) COMMENT '流程分类',
    description TEXT COMMENT '流程描述',
    bpmn_xml LONGTEXT COMMENT 'BPMN XML内容',
    deployment_id VARCHAR(64) COMMENT 'Activiti部署ID',
    version INT DEFAULT 1 COMMENT '版本号',
    suspended BOOLEAN DEFAULT FALSE COMMENT '是否挂起',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
    INDEX idx_process_key (process_key),
    INDEX idx_category (category),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程定义表';

CREATE TABLE IF NOT EXISTS wf_process_instance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    process_definition_id VARCHAR(64) COMMENT '流程定义ID',
    process_instance_id VARCHAR(64) NOT NULL COMMENT 'Activiti流程实例ID',
    business_key VARCHAR(100) COMMENT '业务主键',
    business_type VARCHAR(50) COMMENT '业务类型',
    title VARCHAR(200) COMMENT '流程标题',
    status VARCHAR(20) NOT NULL DEFAULT 'RUNNING' COMMENT '流程状态',
    initiator VARCHAR(64) COMMENT '发起人',
    start_time DATETIME COMMENT '开始时间',
    end_time DATETIME COMMENT '结束时间',
    end_reason VARCHAR(500) COMMENT '结束原因',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
    INDEX idx_process_instance_id (process_instance_id),
    INDEX idx_business_key (business_key),
    INDEX idx_business_type (business_type),
    INDEX idx_status (status),
    INDEX idx_initiator (initiator),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程实例表';

CREATE TABLE IF NOT EXISTS wf_task (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    task_id VARCHAR(64) NOT NULL COMMENT 'Activiti任务ID',
    task_name VARCHAR(200) NOT NULL COMMENT '任务名称',
    process_instance_id VARCHAR(64) NOT NULL COMMENT '流程实例ID',
    process_definition_id VARCHAR(64) COMMENT '流程定义ID',
    assignee VARCHAR(64) COMMENT '办理人',
    owner VARCHAR(64) COMMENT '任务拥有者',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '任务状态',
    priority VARCHAR(10) DEFAULT '50' COMMENT '优先级',
    due_date DATETIME COMMENT '到期时间',
    create_time DATETIME COMMENT '创建时间',
    claim_time DATETIME COMMENT '认领时间',
    end_time DATETIME COMMENT '结束时间',
    parent_task_id VARCHAR(64) COMMENT '父任务ID',
    description TEXT COMMENT '任务描述',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '记录更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
    INDEX idx_task_id (task_id),
    INDEX idx_process_instance_id (process_instance_id),
    INDEX idx_assignee (assignee),
    INDEX idx_status (status),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务表';

CREATE TABLE IF NOT EXISTS wf_task_comment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    task_id VARCHAR(64) NOT NULL COMMENT '任务ID',
    process_instance_id VARCHAR(64) NOT NULL COMMENT '流程实例ID',
    user_id VARCHAR(64) NOT NULL COMMENT '用户ID',
    message TEXT COMMENT '评论内容',
    type VARCHAR(20) DEFAULT 'comment' COMMENT '评论类型',
    full_message TEXT COMMENT '完整消息',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    create_by BIGINT COMMENT '创建人',
    deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
    INDEX idx_task_id (task_id),
    INDEX idx_process_instance_id (process_instance_id),
    INDEX idx_user_id (user_id),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务评论表';

-- 流程模板配置表
CREATE TABLE IF NOT EXISTS wf_process_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    template_code VARCHAR(100) NOT NULL UNIQUE COMMENT '模板编码',
    template_name VARCHAR(200) NOT NULL COMMENT '模板名称',
    category VARCHAR(50) COMMENT '模板分类',
    description TEXT COMMENT '模板描述',
    bpmn_xml LONGTEXT COMMENT 'BPMN XML内容',
    form_config TEXT COMMENT '表单配置JSON',
    status VARCHAR(20) DEFAULT 'DRAFT' COMMENT '状态：DRAFT-草稿，PUBLISHED-已发布',
    version INT DEFAULT 1 COMMENT '版本号',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
    INDEX idx_template_code (template_code),
    INDEX idx_category (category),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程模板表';

-- 流程效率统计表
CREATE TABLE IF NOT EXISTS wf_process_statistics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    process_definition_key VARCHAR(100) NOT NULL COMMENT '流程定义Key',
    process_instance_id VARCHAR(64) COMMENT '流程实例ID',
    total_duration BIGINT COMMENT '总耗时(毫秒)',
    avg_task_duration BIGINT COMMENT '平均任务耗时(毫秒)',
    task_count INT COMMENT '任务总数',
    completed_task_count INT COMMENT '已完成任务数',
    bottleneck_node VARCHAR(200) COMMENT '瓶颈节点',
    bottleneck_duration BIGINT COMMENT '瓶颈节点耗时(毫秒)',
    statistics_date DATE COMMENT '统计日期',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_process_definition_key (process_definition_key),
    INDEX idx_statistics_date (statistics_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程效率统计表';
