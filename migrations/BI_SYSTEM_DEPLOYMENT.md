# BI 系统数据库部署指南

## 概述

本迁移脚本为宠物服务平台 BI（商业智能）分析系统提供完整的数据库支持，包括数据仓库、报表系统、告警系统和数据采集系统。

## 数据库表结构

### 1. 核心表（11 张）

#### 数据仓库相关
- **bi_data_warehouse** - 数据仓库表（聚合数据存储）
- **bi_data_warehouse_dimension** - 维度定义表
- **bi_data_warehouse_metric** - 指标定义表

#### 报表系统相关
- **bi_report** - 报表定义表
- **bi_report_template** - 报表模板表
- **bi_report_export_log** - 报表导出日志表

#### 告警系统相关
- **bi_alert_rule** - 告警规则配置表
- **bi_alert_log** - 告警触发日志表
- **bi_alert_notification** - 告警通知记录表

#### 数据采集相关
- **bi_collection_log** - 数据采集日志表
- **bi_collection_task** - 数据采集任务配置表

## 部署步骤

### 1. 前置要求

- MySQL 版本：8.x 或以上
- 字符集：UTF8MB4
- 存储引擎：InnoDB
- 数据库权限：CREATE, ALTER, INSERT, SELECT

### 2. 执行迁移

```powershell
# 方法 1：使用 MySQL 命令行
mysql -u root -p cg < migrations/bi_system_complete.sql

# 方法 2：在 MySQL 客户端中执行
mysql> USE cg;
mysql> SOURCE migrations/bi_system_complete.sql;

# 方法 3：使用 Workbench 或其他 GUI 工具
# 打开 bi_system_complete.sql 文件并执行
```

### 3. 验证部署

```sql
-- 检查表是否创建成功
SHOW TABLES LIKE 'bi_%';

-- 检查维度数据
SELECT COUNT(*) FROM bi_data_warehouse_dimension;

-- 检查指标数据
SELECT COUNT(*) FROM bi_data_warehouse_metric;

-- 检查报表模板
SELECT COUNT(*) FROM bi_report_template;

-- 检查告警规则
SELECT COUNT(*) FROM bi_alert_rule;
```

## 表结构说明

### bi_data_warehouse（数据仓库表）

存储聚合后的业务数据，支持多维度、多指标查询。

**关键字段：**
- `warehouse_code` - 数据仓库编码
- `business_domain` - 业务域（user/merchant/order/service/product/revenue）
- `metric_date` - 指标日期
- `dimension_json` - 维度 JSON 数据
- `metric_values` - 指标值 JSON 数据

### bi_data_warehouse_dimension（维度表）

定义分析维度，支持层级结构。

**预置维度：**
- 时间维度：年、季、月、周、日、小时
- 用户维度：等级、性别、地区
- 商家维度：ID、名称、状态、地区
- 服务维度：ID、名称、类型、价格区间
- 商品维度：ID、名称、分类、品牌
- 订单维度：状态、类型、支付方式

### bi_data_warehouse_metric（指标表）

定义业务指标，支持计算和预警。

**预置指标：**
- 用户指标：用户总数、新增用户、活跃用户、留存率
- 商家指标：商家总数、已审核商家、活跃商家
- 订单指标：订单总数、日订单数、完成率
- 服务指标：服务总数、预约数、服务收入
- 商品指标：商品总数、销售数、商品收入
- 营收指标：总收入、日均收入、增长率

### bi_report（报表定义表）

定义报表配置，支持仪表板、列表、图表等多种类型。

**报表类型：**
- dashboard - 仪表板
- list - 列表报表
- chart - 图表报表
- pivot - 透视表
- custom - 自定义报表

### bi_alert_rule（告警规则表）

配置告警规则，支持阈值、趋势、异常检测。

**告警级别：**
- info - 信息
- warning - 警告
- critical - 严重

**通知渠道：**
- sms - 短信
- email - 邮件
- webhook - Webhook
- dingtalk - 钉钉
- wechat - 企业微信

## 初始化数据

脚本已包含以下初始化数据：

1. **维度数据**：6 大类共 23 个维度
2. **指标数据**：5 大类共 21 个核心指标
3. **报表模板**：4 个常用报表模板
   - 概览仪表板
   - 用户分析报表
   - 订单监控报表
   - 营收分析报表
4. **告警规则**：4 个预置告警规则

## 使用示例

### 1. 创建新的数据仓库记录

```sql
INSERT INTO bi_data_warehouse (
  warehouse_code, warehouse_name, data_type, business_domain,
  metric_date, metric_period, dimension_json, metric_values
) VALUES (
  'daily_revenue_20260426',
  '日营收数据',
  'daily',
  'revenue',
  '2026-04-26',
  'day',
  '{"region": "华东", "merchant_type": "all"}',
  '{"revenue_total": 15000.50, "order_count": 128, "user_count": 89}'
);
```

### 2. 查询指标数据

```sql
SELECT 
  m.metric_name,
  m.metric_code,
  m.metric_type,
  m.unit,
  w.metric_values
FROM bi_data_warehouse_metric m
LEFT JOIN bi_data_warehouse w ON m.warehouse_code = w.warehouse_code
WHERE m.business_domain = 'revenue'
  AND m.is_active = 1
  AND w.metric_date = '2026-04-26';
```

### 3. 创建告警规则

```sql
INSERT INTO bi_alert_rule (
  rule_code, rule_name, rule_type, business_domain, metric_code,
  condition_type, threshold_value, alert_level,
  notification_channels, is_active
) VALUES (
  'low_revenue_alert',
  '低收入告警',
  'threshold',
  'revenue',
  'revenue_total',
  'lt',
  5000.00,
  'warning',
  '["email", "dingtalk"]',
  1
);
```

## 性能优化建议

### 索引优化
- 所有表已创建主键索引
- 常用查询字段已创建普通索引
- 关联字段已创建外键索引
- 唯一性字段已创建唯一索引

### 分区建议（可选）
对于大数据量场景，可考虑对以下表进行分区：
- `bi_data_warehouse` - 按 `metric_date` 进行 RANGE 分区
- `bi_alert_log` - 按 `triggered_at` 进行 RANGE 分区
- `bi_collection_log` - 按 `collection_start_time` 进行 RANGE 分区

### 数据归档
建议定期归档历史数据：
- 数据仓库表：保留最近 2 年明细数据，历史数据按月聚合
- 告警日志表：保留最近 1 年数据
- 采集日志表：保留最近 6 个月数据

## 维护命令

### 查看表空间大小
```sql
SELECT 
  table_name,
  ROUND((data_length + index_length) / 1024 / 1024, 2) AS 'Size(MB)'
FROM information_schema.tables
WHERE table_schema = 'cg'
  AND table_name LIKE 'bi_%'
ORDER BY (data_length + index_length) DESC;
```

### 查看表记录数
```sql
SELECT 
  table_name,
  table_rows
FROM information_schema.tables
WHERE table_schema = 'cg'
  AND table_name LIKE 'bi_%'
ORDER BY table_rows DESC;
```

## 常见问题

### Q1: 外键约束失败
**原因**：表创建顺序或数据依赖问题
**解决**：确保按脚本顺序执行，或临时禁用外键检查
```sql
SET FOREIGN_KEY_CHECKS = 0;
-- 执行迁移脚本
SET FOREIGN_KEY_CHECKS = 1;
```

### Q2: 字符集问题
**原因**：数据库字符集不是 UTF8MB4
**解决**：修改数据库字符集
```sql
ALTER DATABASE cg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Q3: 性能问题
**原因**：数据量大或索引缺失
**解决**：
1. 检查执行计划 EXPLAIN
2. 添加必要索引
3. 考虑分区表
4. 定期清理历史数据

## 版本信息

- **当前版本**：v1.0.0
- **创建日期**：2026-04-26
- **MySQL 版本**：8.x
- **字符集**：UTF8MB4

## 后续规划

1. **v1.1.0** - 添加数据质量监控表
2. **v1.2.0** - 添加用户行为分析表
3. **v1.3.0** - 添加实时计算支持
4. **v2.0.0** - 添加 AI 预测分析支持

## 联系方式

如有问题，请联系开发团队或查看项目文档。
