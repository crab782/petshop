-- =====================================================
-- 数据分析平台数据库迁移
-- 创建时间: 2026-04-28
-- 描述: 创建数据分析平台所需的表结构
-- =====================================================

-- 1. 数据聚合统计表（按天聚合）
CREATE TABLE IF NOT EXISTS analytics_daily_stats (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    stat_date DATE NOT NULL COMMENT '统计日期',
    stat_type VARCHAR(50) NOT NULL COMMENT '统计类型：order/revenue/user/service/product',
    dimension_key VARCHAR(100) NOT NULL COMMENT '维度键（如：shop_id, category_id等）',
    dimension_value VARCHAR(200) COMMENT '维度值',
    metric_name VARCHAR(100) NOT NULL COMMENT '指标名称',
    metric_value DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '指标值',
    metric_count BIGINT NOT NULL DEFAULT 0 COMMENT '计数',
    metric_sum DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '总和',
    metric_avg DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '平均值',
    metric_max DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '最大值',
    metric_min DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '最小值',
    extra_data JSON COMMENT '扩展数据',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_stat_date_type_dim (stat_date, stat_type, dimension_key, dimension_value, metric_name),
    KEY idx_stat_date (stat_date),
    KEY idx_stat_type (stat_type),
    KEY idx_dimension (dimension_key, dimension_value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据聚合统计表-按天';

-- 2. 数据聚合统计表（按小时聚合）
CREATE TABLE IF NOT EXISTS analytics_hourly_stats (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    stat_time DATETIME NOT NULL COMMENT '统计时间（精确到小时）',
    stat_type VARCHAR(50) NOT NULL COMMENT '统计类型',
    dimension_key VARCHAR(100) NOT NULL COMMENT '维度键',
    dimension_value VARCHAR(200) COMMENT '维度值',
    metric_name VARCHAR(100) NOT NULL COMMENT '指标名称',
    metric_value DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '指标值',
    metric_count BIGINT NOT NULL DEFAULT 0 COMMENT '计数',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_stat_time_type_dim (stat_time, stat_type, dimension_key, dimension_value, metric_name),
    KEY idx_stat_time (stat_time),
    KEY idx_stat_type (stat_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据聚合统计表-按小时';

-- 3. 实时指标缓存表
CREATE TABLE IF NOT EXISTS analytics_realtime_metrics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    metric_key VARCHAR(200) NOT NULL COMMENT '指标键',
    metric_value DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '指标值',
    metric_unit VARCHAR(50) COMMENT '指标单位',
    trend_direction VARCHAR(10) COMMENT '趋势方向：up/down/flat',
    trend_percentage DECIMAL(10, 4) COMMENT '趋势百分比',
    previous_value DECIMAL(18, 4) COMMENT '前值',
    data_time DATETIME COMMENT '数据时间',
    extra_data JSON COMMENT '扩展数据',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_metric_key (metric_key),
    KEY idx_data_time (data_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='实时指标缓存表';

-- 4. 用户行为分析表
CREATE TABLE IF NOT EXISTS analytics_user_behavior (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    behavior_date DATE NOT NULL COMMENT '行为日期',
    page_views INT NOT NULL DEFAULT 0 COMMENT '页面浏览量',
    unique_page_views INT NOT NULL DEFAULT 0 COMMENT '独立页面浏览量',
    session_count INT NOT NULL DEFAULT 0 COMMENT '会话数',
    avg_session_duration INT NOT NULL DEFAULT 0 COMMENT '平均会话时长（秒）',
    bounce_rate DECIMAL(5, 2) NOT NULL DEFAULT 0 COMMENT '跳出率',
    login_count INT NOT NULL DEFAULT 0 COMMENT '登录次数',
    search_count INT NOT NULL DEFAULT 0 COMMENT '搜索次数',
    favorite_count INT NOT NULL DEFAULT 0 COMMENT '收藏次数',
    cart_count INT NOT NULL DEFAULT 0 COMMENT '加购次数',
    order_count INT NOT NULL DEFAULT 0 COMMENT '下单次数',
    order_amount DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '下单金额',
    service_book_count INT NOT NULL DEFAULT 0 COMMENT '预约服务次数',
    devices JSON COMMENT '使用设备列表',
    channels JSON COMMENT '访问渠道列表',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_user_date (user_id, behavior_date),
    KEY idx_behavior_date (behavior_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为分析表';

-- 5. 业务指标分析表
CREATE TABLE IF NOT EXISTS analytics_business_metrics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    metric_date DATE NOT NULL COMMENT '指标日期',
    metric_type VARCHAR(50) NOT NULL COMMENT '指标类型：revenue/order/service/product',
    shop_id BIGINT COMMENT '店铺ID（为空表示平台级）',
    total_orders INT NOT NULL DEFAULT 0 COMMENT '总订单数',
    completed_orders INT NOT NULL DEFAULT 0 COMMENT '完成订单数',
    cancelled_orders INT NOT NULL DEFAULT 0 COMMENT '取消订单数',
    total_revenue DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '总收入',
    actual_revenue DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '实际收入',
    refund_amount DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '退款金额',
    total_users INT NOT NULL DEFAULT 0 COMMENT '总用户数',
    new_users INT NOT NULL DEFAULT 0 COMMENT '新用户数',
    active_users INT NOT NULL DEFAULT 0 COMMENT '活跃用户数',
    returning_users INT NOT NULL DEFAULT 0 COMMENT '回头客数',
    conversion_rate DECIMAL(5, 4) NOT NULL DEFAULT 0 COMMENT '转化率',
    avg_order_value DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '平均订单金额',
    repurchase_rate DECIMAL(5, 4) NOT NULL DEFAULT 0 COMMENT '复购率',
    service_bookings INT NOT NULL DEFAULT 0 COMMENT '服务预约数',
    service_completed INT NOT NULL DEFAULT 0 COMMENT '服务完成数',
    service_satisfaction DECIMAL(3, 2) COMMENT '服务满意度',
    product_views INT NOT NULL DEFAULT 0 COMMENT '商品浏览量',
    product_sales INT NOT NULL DEFAULT 0 COMMENT '商品销量',
    extra_metrics JSON COMMENT '扩展指标',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_date_type_shop (metric_date, metric_type, shop_id),
    KEY idx_metric_date (metric_date),
    KEY idx_metric_type (metric_type),
    KEY idx_shop_id (shop_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='业务指标分析表';

-- 6. 服务分析表
CREATE TABLE IF NOT EXISTS analytics_service_stats (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    stat_date DATE NOT NULL COMMENT '统计日期',
    service_id BIGINT NOT NULL COMMENT '服务ID',
    service_name VARCHAR(200) COMMENT '服务名称',
    category_id BIGINT COMMENT '分类ID',
    shop_id BIGINT COMMENT '店铺ID',
    view_count INT NOT NULL DEFAULT 0 COMMENT '浏览次数',
    booking_count INT NOT NULL DEFAULT 0 COMMENT '预约次数',
    completed_count INT NOT NULL DEFAULT 0 COMMENT '完成次数',
    cancel_count INT NOT NULL DEFAULT 0 COMMENT '取消次数',
    no_show_count INT NOT NULL DEFAULT 0 COMMENT '爽约次数',
    total_revenue DECIMAL(18, 4) NOT NULL DEFAULT 0 COMMENT '总收入',
    avg_rating DECIMAL(3, 2) COMMENT '平均评分',
    review_count INT NOT NULL DEFAULT 0 COMMENT '评价数',
    avg_duration INT NOT NULL DEFAULT 0 COMMENT '平均服务时长（分钟）',
    on_time_rate DECIMAL(5, 2) COMMENT '准时率',
    customer_satisfaction DECIMAL(3, 2) COMMENT '客户满意度',
    repeat_booking_rate DECIMAL(5, 4) COMMENT '复购率',
    peak_hours JSON COMMENT '高峰时段统计',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_date_service (stat_date, service_id),
    KEY idx_stat_date (stat_date),
    KEY idx_service_id (service_id),
    KEY idx_category_id (category_id),
    KEY idx_shop_id (shop_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务分析表';

-- 7. 转化漏斗分析表
CREATE TABLE IF NOT EXISTS analytics_funnel_stats (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    funnel_id BIGINT NOT NULL COMMENT '漏斗ID',
    funnel_name VARCHAR(200) NOT NULL COMMENT '漏斗名称',
    stat_date DATE NOT NULL COMMENT '统计日期',
    step_name VARCHAR(100) NOT NULL COMMENT '步骤名称',
    step_order INT NOT NULL COMMENT '步骤顺序',
    user_count BIGINT NOT NULL DEFAULT 0 COMMENT '用户数',
    conversion_rate DECIMAL(5, 4) NOT NULL DEFAULT 0 COMMENT '转化率',
    drop_off_rate DECIMAL(5, 4) NOT NULL DEFAULT 0 COMMENT '流失率',
    avg_time_spent INT NOT NULL DEFAULT 0 COMMENT '平均停留时间（秒）',
    extra_data JSON COMMENT '扩展数据',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_funnel_date_step (funnel_id, stat_date, step_order),
    KEY idx_stat_date (stat_date),
    KEY idx_funnel_id (funnel_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转化漏斗分析表';

-- 8. 预测结果表
CREATE TABLE IF NOT EXISTS analytics_predictions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    prediction_type VARCHAR(50) NOT NULL COMMENT '预测类型：revenue/order/user/inventory',
    target_date DATE NOT NULL COMMENT '目标日期',
    dimension_key VARCHAR(100) COMMENT '维度键',
    dimension_value VARCHAR(200) COMMENT '维度值',
    algorithm VARCHAR(50) NOT NULL COMMENT '算法：moving_avg/exponential_smoothing/arima/prophet',
    predicted_value DECIMAL(18, 4) NOT NULL COMMENT '预测值',
    confidence_lower DECIMAL(18, 4) COMMENT '置信区间下限',
    confidence_upper DECIMAL(18, 4) COMMENT '置信区间上限',
    confidence_level DECIMAL(5, 2) DEFAULT 95.00 COMMENT '置信水平',
    accuracy_score DECIMAL(5, 4) COMMENT '准确度评分',
    model_params JSON COMMENT '模型参数',
    feature_importance JSON COMMENT '特征重要性',
    training_data_range VARCHAR(100) COMMENT '训练数据范围',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_type_date_dim (prediction_type, target_date, dimension_key, dimension_value, algorithm),
    KEY idx_target_date (target_date),
    KEY idx_prediction_type (prediction_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预测结果表';

-- 9. 报表执行日志表
CREATE TABLE IF NOT EXISTS analytics_report_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    report_id BIGINT NOT NULL COMMENT '报表ID',
    report_name VARCHAR(200) COMMENT '报表名称',
    execution_type VARCHAR(20) NOT NULL COMMENT '执行类型：manual/scheduled',
    start_time DATETIME NOT NULL COMMENT '开始时间',
    end_time DATETIME COMMENT '结束时间',
    duration_ms BIGINT COMMENT '执行耗时（毫秒）',
    status VARCHAR(20) NOT NULL COMMENT '状态：running/success/failed',
    row_count INT COMMENT '数据行数',
    file_path VARCHAR(500) COMMENT '导出文件路径',
    file_size BIGINT COMMENT '文件大小（字节）',
    error_message TEXT COMMENT '错误信息',
    executed_by BIGINT COMMENT '执行人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_report_id (report_id),
    KEY idx_start_time (start_time),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='报表执行日志表';

-- 10. 图表配置表
CREATE TABLE IF NOT EXISTS analytics_chart_configs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    chart_name VARCHAR(200) NOT NULL COMMENT '图表名称',
    chart_code VARCHAR(100) NOT NULL COMMENT '图表编码',
    chart_type VARCHAR(50) NOT NULL COMMENT '图表类型：line/bar/pie/scatter/heatmap/funnel/map/radar/gauge',
    category VARCHAR(100) COMMENT '图表分类',
    description TEXT COMMENT '描述',
    data_source VARCHAR(200) NOT NULL COMMENT '数据源',
    query_config JSON NOT NULL COMMENT '查询配置',
    chart_config JSON NOT NULL COMMENT '图表配置（ECharts配置）',
    drill_down_config JSON COMMENT '下钻配置',
    link_charts JSON COMMENT '联动图表配置',
    refresh_interval INT DEFAULT 300 COMMENT '刷新间隔（秒）',
    cache_enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用缓存',
    cache_ttl INT DEFAULT 300 COMMENT '缓存时间（秒）',
    is_public TINYINT(1) DEFAULT 1 COMMENT '是否公开',
    is_builtin TINYINT(1) DEFAULT 0 COMMENT '是否内置',
    status VARCHAR(20) DEFAULT 'active' COMMENT '状态',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_by BIGINT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_chart_code (chart_code),
    KEY idx_chart_type (chart_type),
    KEY idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图表配置表';

-- 11. 仪表盘配置表
CREATE TABLE IF NOT EXISTS analytics_dashboard_configs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    dashboard_name VARCHAR(200) NOT NULL COMMENT '仪表盘名称',
    dashboard_code VARCHAR(100) NOT NULL COMMENT '仪表盘编码',
    dashboard_type VARCHAR(50) NOT NULL COMMENT '仪表盘类型：main/business/user/service/custom',
    description TEXT COMMENT '描述',
    layout_config JSON NOT NULL COMMENT '布局配置',
    chart_configs JSON COMMENT '图表配置列表',
    filter_config JSON COMMENT '筛选器配置',
    refresh_interval INT DEFAULT 300 COMMENT '刷新间隔（秒）',
    auto_refresh TINYINT(1) DEFAULT 1 COMMENT '是否自动刷新',
    is_public TINYINT(1) DEFAULT 1 COMMENT '是否公开',
    is_default TINYINT(1) DEFAULT 0 COMMENT '是否默认',
    is_builtin TINYINT(1) DEFAULT 0 COMMENT '是否内置',
    status VARCHAR(20) DEFAULT 'active' COMMENT '状态',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_by BIGINT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_dashboard_code (dashboard_code),
    KEY idx_dashboard_type (dashboard_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='仪表盘配置表';

-- 12. 报表字段配置表
CREATE TABLE IF NOT EXISTS analytics_report_fields (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    report_id BIGINT NOT NULL COMMENT '报表ID',
    field_name VARCHAR(100) NOT NULL COMMENT '字段名称',
    field_label VARCHAR(200) NOT NULL COMMENT '字段标签',
    field_type VARCHAR(50) NOT NULL COMMENT '字段类型',
    data_type VARCHAR(50) NOT NULL COMMENT '数据类型：string/number/date/boolean',
    format_pattern VARCHAR(200) COMMENT '格式化模式',
    aggregation_type VARCHAR(50) COMMENT '聚合类型：sum/avg/count/max/min',
    is_dimension TINYINT(1) DEFAULT 0 COMMENT '是否维度字段',
    is_metric TINYINT(1) DEFAULT 0 COMMENT '是否指标字段',
    is_required TINYINT(1) DEFAULT 0 COMMENT '是否必填',
    is_sortable TINYINT(1) DEFAULT 1 COMMENT '是否可排序',
    is_filterable TINYINT(1) DEFAULT 1 COMMENT '是否可筛选',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_report_id (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='报表字段配置表';

-- 创建索引优化查询性能
CREATE INDEX idx_daily_stats_composite ON analytics_daily_stats(stat_type, stat_date, metric_name);
CREATE INDEX idx_hourly_stats_composite ON analytics_hourly_stats(stat_type, stat_time, metric_name);
CREATE INDEX idx_business_metrics_date_type ON analytics_business_metrics(metric_date, metric_type);
CREATE INDEX idx_service_stats_date ON analytics_service_stats(stat_date, shop_id, category_id);
CREATE INDEX idx_predictions_type_date ON analytics_predictions(prediction_type, target_date);

-- 插入默认图表配置
INSERT INTO analytics_chart_configs (chart_name, chart_code, chart_type, category, description, data_source, query_config, chart_config, is_builtin, status) VALUES
('订单趋势图', 'order_trend', 'line', '订单分析', '展示订单数量和金额的趋势变化', 'order_stats', '{"metric":"order_count,revenue","dimension":"date","dateRange":"30d"}', '{"title":{"text":"订单趋势"},"tooltip":{"trigger":"axis"},"legend":{"data":["订单数","收入"]},"xAxis":{"type":"category"},"yAxis":[{"type":"value","name":"订单数"},{"type":"value","name":"收入"}]}', 1, 'active'),
('收入分布图', 'revenue_distribution', 'pie', '收入分析', '展示各品类收入占比', 'revenue_stats', '{"metric":"revenue","dimension":"category"}', '{"title":{"text":"收入分布"},"tooltip":{"trigger":"item"},"legend":{"orient":"vertical","left":"left"}}', 1, 'active'),
('用户活跃度热力图', 'user_activity_heatmap', 'heatmap', '用户分析', '展示用户活跃时间分布', 'user_behavior', '{"metric":"active_count","dimension":"hour,day_of_week"}', '{"title":{"text":"用户活跃热力图"},"tooltip":{"position":"top"},"grid":{"top":10,"bottom":30,"left":40,"right":10}}', 1, 'active'),
('服务满意度雷达图', 'service_satisfaction_radar', 'radar', '服务分析', '展示服务各维度满意度评分', 'service_stats', '{"metric":"satisfaction","dimension":"service_type"}', '{"title":{"text":"服务满意度"},"radar":{"indicator":[]}}', 1, 'active'),
('转化漏斗图', 'conversion_funnel', 'funnel', '转化分析', '展示用户转化漏斗', 'funnel_stats', '{"funnelId":1}', '{"title":{"text":"转化漏斗"},"tooltip":{"trigger":"item"}}', 1, 'active'),
('实时订单仪表盘', 'realtime_orders_gauge', 'gauge', '实时监控', '展示实时订单量', 'realtime_metrics', '{"metricKey":"realtime_orders"}', '{"title":{"text":"实时订单"},"series":[{"type":"gauge","detail":{"formatter":"{value}"}}]}', 1, 'active'),
('店铺销售排行', 'shop_sales_ranking', 'bar', '店铺分析', '展示店铺销售排行', 'shop_stats', '{"metric":"revenue","dimension":"shop","limit":10}', '{"title":{"text":"店铺销售排行"},"tooltip":{"trigger":"axis"},"xAxis":{"type":"value"},"yAxis":{"type":"category"}}', 1, 'active'),
('地区分布地图', 'region_distribution', 'map', '地区分析', '展示用户地区分布', 'user_stats', '{"metric":"user_count","dimension":"region"}', '{"title":{"text":"地区分布"},"visualMap":{"min":0,"max":1000,"left":"left","top":"bottom"}}', 1, 'active'),
('商品销售散点图', 'product_sales_scatter', 'scatter', '商品分析', '展示商品价格与销量关系', 'product_stats', '{"metric":"price,sales_count","dimension":"product"}', '{"title":{"text":"商品销售分析"},"tooltip":{"trigger":"item"},"xAxis":{"type":"value","name":"价格"},"yAxis":{"type":"value","name":"销量"}}', 1, 'active'),
('预约时段柱状图', 'booking_time_bar', 'bar', '预约分析', '展示各时段预约数量', 'appointment_stats', '{"metric":"booking_count","dimension":"time_slot"}', '{"title":{"text":"预约时段分布"},"tooltip":{"trigger":"axis"},"xAxis":{"type":"category"},"yAxis":{"type":"value"}}', 1, 'active');

-- 插入默认仪表盘配置
INSERT INTO analytics_dashboard_configs (dashboard_name, dashboard_code, dashboard_type, description, layout_config, chart_configs, is_builtin, is_default, status) VALUES
('数据大屏', 'main_dashboard', 'main', '平台核心数据概览大屏', '{"cols":12,"rows":6,"gap":16}', '[{"chartCode":"order_trend","position":{"x":0,"y":0,"w":6,"h":3}},{"chartCode":"revenue_distribution","position":{"x":6,"y":0,"w":3,"h":3}},{"chartCode":"realtime_orders_gauge","position":{"x":9,"y":0,"w":3,"h":3}},{"chartCode":"shop_sales_ranking","position":{"x":0,"y":3,"w":4,"h":3}},{"chartCode":"user_activity_heatmap","position":{"x":4,"y":3,"w":4,"h":3}},{"chartCode":"conversion_funnel","position":{"x":8,"y":3,"w":4,"h":3}}]', 1, 1, 'active'),
('业务统计', 'business_dashboard', 'business', '业务运营数据统计', '{"cols":12,"rows":4,"gap":16}', '[{"chartCode":"order_trend","position":{"x":0,"y":0,"w":8,"h":2}},{"chartCode":"revenue_distribution","position":{"x":8,"y":0,"w":4,"h":2}},{"chartCode":"shop_sales_ranking","position":{"x":0,"y":2,"w":6,"h":2}},{"chartCode":"booking_time_bar","position":{"x":6,"y":2,"w":6,"h":2}}]', 1, 0, 'active'),
('用户分析', 'user_dashboard', 'user', '用户行为数据分析', '{"cols":12,"rows":4,"gap":16}', '[{"chartCode":"user_activity_heatmap","position":{"x":0,"y":0,"w":6,"h":2}},{"chartCode":"region_distribution","position":{"x":6,"y":0,"w":6,"h":2}},{"chartCode":"conversion_funnel","position":{"x":0,"y":2,"w":6,"h":2}},{"chartCode":"realtime_orders_gauge","position":{"x":6,"y":2,"w":6,"h":2}}]', 1, 0, 'active'),
('服务分析', 'service_dashboard', 'service', '服务数据分析', '{"cols":12,"rows":4,"gap":16}', '[{"chartCode":"service_satisfaction_radar","position":{"x":0,"y":0,"w":6,"h":2}},{"chartCode":"booking_time_bar","position":{"x":6,"y":0,"w":6,"h":2}},{"chartCode":"product_sales_scatter","position":{"x":0,"y":2,"w":6,"h":2}},{"chartCode":"revenue_distribution","position":{"x":6,"y":2,"w":6,"h":2}}]', 1, 0, 'active');
