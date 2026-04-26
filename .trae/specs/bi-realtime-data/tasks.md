# BI 实时数据功能任务列表

## Task 1: 数据库设计

### Task 1.1: 实时指标表设计
- [ ] Task 1.1.1: 设计 bi_realtime_metrics 表（存储实时指标数据）
  - 字段：id, metric_type, metric_name, metric_value, time_granularity, time_value, created_at
  - metric_type: gmv/order/merchant/user
  - time_granularity: minute/hour/day
- [ ] Task 1.1.2: 创建数据库迁移脚本
- [ ] Task 1.1.3: 建立索引优化查询性能

### Task 1.2: 地域统计表设计
- [ ] Task 1.2.1: 设计 bi_region_stats 表（按地域统计的数据）
  - 字段：id, region_code, region_name, region_level, metric_type, metric_value, stats_date, created_at
  - region_level: province/city/district
- [ ] Task 1.2.2: 设计 bi_region_anomaly 表（地域异常检测）
  - 字段：id, region_code, anomaly_type, anomaly_value, baseline_value, change_rate, detected_at, is_handled
- [ ] Task 1.2.3: 创建数据库迁移脚本

### Task 1.3: 预警处置表设计
- [ ] Task 1.3.1: 设计 bi_alert_action 表（预警处置记录）
  - 字段：id, alert_id, action_type, action_target, action_value, action_result, executed_at, executed_by
- [ ] Task 1.3.2: 设计 merchant_weight 表（店铺权重配置）
  - 字段：id, merchant_id, weight_score, search_weight, recommendation_weight, penalty_reason, penalty_start, penalty_end, is_active, created_at, updated_at
- [ ] Task 1.3.3: 创建数据库迁移脚本

## Task 2: 后端实时数据服务

### Task 2.1: 实时数据计算服务
- [ ] Task 2.1.1: 创建 BiRealtimeService 接口
- [ ] Task 2.1.2: 创建 BiRealtimeServiceImpl 实现类
  - 实现 GMV 实时计算（按分钟/小时）
  - 实现订单量实时计算
  - 实现活跃商户实时计算
  - 实现用户留存实时计算
- [ ] Task 2.1.3: 实现 Redis Stream 消费逻辑
- [ ] Task 2.1.4: 配置定时任务（每 5 秒计算一次）

### Task 2.2: 地域数据服务
- [ ] Task 2.2.1: 创建 BiRegionService 接口
- [ ] Task 2.2.2: 创建 BiRegionServiceImpl 实现类
  - 实现地域数据统计
  - 实现地域异常检测（销量突增识别）
  - 实现地域数据下钻查询
- [ ] Task 2.2.3: 实现地域数据聚合任务（每 10 分钟）

### Task 2.3: 预警自动处置服务
- [ ] Task 2.3.1: 创建 BiAlertActionService 接口
- [ ] Task 2.3.2: 创建 BiAlertActionServiceImpl 实现类
  - 实现预警触发逻辑
  - 实现自动处置措施（降权/冻结/下架）
  - 实现处置结果记录
- [ ] Task 2.3.3: 增强 BiAlertService
  - 增加实时预警检测（每 10 秒）
  - 增加店铺投诉率监控
  - 增加订单量骤降监控

### Task 2.4: 店铺权重服务
- [ ] Task 2.4.1: 创建 MerchantWeightService 接口
- [ ] Task 2.4.2: 创建 MerchantWeightServiceImpl 实现类
  - 实现店铺权重计算
  - 实现店铺降权/恢复
  - 实现店铺权重查询（用于搜索排序）

## Task 3: WebSocket 实时推送

### Task 3.1: WebSocket 配置
- [ ] Task 3.1.1: 创建 WebSocketConfig 配置类
  - 配置 WebSocket 端点（/ws/bi）
  - 配置 STOMP 消息代理
  - 配置跨域和认证
- [ ] Task 3.1.2: 创建 BiWebSocketHandler 处理器
  - 处理连接建立
  - 处理连接断开
  - 处理消息接收
- [ ] Task 3.1.3: 创建 BiMessageBroker 消息代理
  - 实现消息广播
  - 实现消息过滤

### Task 3.2: 实时数据推送服务
- [ ] Task 3.2.1: 创建 BiPushService 接口
- [ ] Task 3.2.2: 创建 BiPushServiceImpl 实现类
  - 实现核心指标推送（每 5 秒）
  - 实现预警信息推送（实时）
  - 实现地域数据推送（每 10 秒）
- [ ] Task 3.2.3: 配置定时推送任务

## Task 4: 后端 Controller 层

### Task 4.1: 实时数据 Controller
- [ ] Task 4.1.1: 创建 BiRealtimeController
  - GET /api/admin/bi/realtime/metrics - 获取实时指标
  - GET /api/admin/bi/realtime/gmv - 获取实时 GMV
  - GET /api/admin/bi/realtime/orders - 获取实时订单
  - GET /api/admin/bi/realtime/merchants - 获取活跃商户
  - GET /api/admin/bi/realtime/users - 获取用户留存

### Task 4.2: 地域数据 Controller
- [ ] Task 4.2.1: 创建 BiRegionController
  - GET /api/admin/bi/regions/stats - 获取地域统计数据
  - GET /api/admin/bi/regions/anomalies - 获取地域异常
  - POST /api/admin/bi/regions/drill-down - 地域下钻查询
  - GET /api/admin/bi/regions/heatmap - 获取热力图数据

### Task 4.3: 预警处置 Controller
- [ ] Task 4.3.1: 创建 BiAlertActionController
  - GET /api/admin/bi/alert-actions - 获取处置记录
  - POST /api/admin/bi/alert-actions/{id}/confirm - 确认处置
  - POST /api/admin/bi/alert-actions/{id}/undo - 撤销处置

### Task 4.4: 店铺权重 Controller
- [ ] Task 4.4.1: 创建 MerchantWeightController
  - GET /api/admin/bi/merchants/{id}/weight - 获取店铺权重
  - PUT /api/admin/bi/merchants/{id}/weight - 调整店铺权重
  - GET /api/admin/bi/merchants/weights - 获取店铺权重列表

## Task 5: 前端实时数据看板

### Task 5.1: 实时数据看板页面
- [ ] Task 5.1.1: 创建 realtime-dashboard/index.vue
  - 核心指标卡片区域（GMV/订单量/活跃商户/用户留存）
  - 实时趋势图表区域（ECharts 折线图）
  - 实时订单列表（滚动展示）
  - 活跃商户排行
- [ ] Task 5.1.2: 实现 WebSocket 连接
  - 连接 WebSocket 服务
  - 监听数据更新
  - 处理断线重连
- [ ] Task 5.1.3: 实现数据自动刷新（每 5 秒）
- [ ] Task 5.1.4: 实现数据对比（环比/同比）

### Task 5.2: 地域热力图页面
- [ ] Task 5.2.1: 创建 region-heatmap/index.vue
  - 全国地图组件（ECharts 地图）
  - 热力图渲染
  - 地域下钻功能（省→市→区县）
  - 数据筛选（订单/销售/用户/商品）
- [ ] Task 5.2.2: 实现异常检测面板
  - 显示销量突增区域
  - 显示突增幅度
  - 关联原因分析
- [ ] Task 5.2.3: 实现时间维度切换
  - 实时/今日/本周/自定义

### Task 5.3: 预警中心增强
- [ ] Task 5.3.1: 增强 alerts/index.vue
  - 增加实时预警标签页
  - 显示自动处置状态
  - 增加处置操作按钮（确认/撤销）
- [ ] Task 5.3.2: 创建 alert-actions/index.vue
  - 显示处置记录列表
  - 处置结果展示
  - 处置统计分析

### Task 5.4: 店铺权重管理页面
- [ ] Task 5.4.1: 创建 merchant-weights/index.vue
  - 店铺权重列表表格
  - 权重调整功能
  - 权重历史记录
  - 权重筛选（正常/降权/冻结）

## Task 6: 前端公共组件

### Task 6.1: 实时数据组件
- [ ] Task 6.1.1: 创建 RealtimeMetricCard.vue 组件
  - 显示实时指标卡片
  - 支持自动刷新
  - 支持环比显示
- [ ] Task 6.1.2: 创建 RealtimeChart.vue 组件
  - 实时数据折线图
  - 支持动态更新
  - 支持时间轴滚动

### Task 6.2: 热力图组件
- [ ] Task 6.2.1: 创建 RegionHeatmap.vue 组件
  - ECharts 地图渲染
  - 热力图数据映射
  - 支持下钻交互
- [ ] Task 6.2.2: 创建 RegionSelector.vue 组件
  - 地域选择器
  - 支持下钻选择

### Task 6.3: WebSocket 服务
- [ ] Task 6.3.1: 创建 src/utils/websocket.ts
  - WebSocket 连接管理
  - 消息订阅和发布
  - 断线重连逻辑
- [ ] Task 6.3.2: 创建 src/stores/bi/realtime.ts
  - 实时数据状态管理
  - WebSocket 状态管理
  - 数据更新处理

## Task 7: 配置和集成

### Task 7.1: Redis 配置
- [ ] Task 7.1.1: 配置 Redis Stream
  - 创建订单流（order_stream）
  - 创建支付流（payment_stream）
- [ ] Task 7.1.2: 配置 Redis 缓存
  - 实时指标缓存策略
  - 地域数据缓存策略

### Task 7.2: 定时任务配置
- [ ] Task 7.2.1: 配置实时计算任务
  - 每 5 秒计算核心指标
  - 每 10 秒检测预警
  - 每 10 分钟聚合地域数据
- [ ] Task 7.2.2: 配置数据清理任务
  - 清理过期实时数据
  - 清理过期预警

### Task 7.3: 搜索集成
- [ ] Task 7.3.1: 集成店铺权重到搜索
  - 修改搜索排序逻辑
  - 加入权重因子
- [ ] Task 7.3.2: 测试搜索排序
  - 验证降权店铺排名降低

## Task 8: 测试和文档

### Task 8.1: 后端测试
- [ ] Task 8.1.1: 编写实时数据服务测试
- [ ] Task 8.1.2: 编写 WebSocket 测试
- [ ] Task 8.1.3: 编写预警处置测试
- [ ] Task 8.1.4: 编写地域服务测试

### Task 8.2: 前端测试
- [ ] Task 8.2.1: 编写实时看板组件测试
- [ ] Task 8.2.2: 编写热力图组件测试
- [ ] Task 8.2.3: 编写 WebSocket 连接测试
- [ ] Task 8.2.4: 执行 E2E 测试

### Task 8.3: 文档编写
- [ ] Task 8.3.1: 编写实时数据功能说明
- [ ] Task 8.3.2: 编写预警规则配置指南
- [ ] Task 8.3.3: 编写 WebSocket 接入文档
- [ ] Task 8.3.4: 更新 API 文档

## Task 依赖关系

- Task 1 (数据库设计) 是所有任务的基础
- Task 2-4 (后端服务) 依赖于 Task 1，可以并行执行
- Task 6 (公共组件) 是前端任务的基础
- Task 5 (前端页面) 依赖于 Task 2-4 的后端 API 和 Task 6，可以并行执行
- Task 7 (配置集成) 在所有功能完成后执行
- Task 8 (测试文档) 在各模块完成后执行
