# BI 实时数据功能验收清单

## Task 1: 数据库设计验收

### 实时指标表
- [ ] bi_realtime_metrics 表结构正确，包含所有必要字段
- [ ] 索引优化合理，支持按类型和时间查询
- [ ] 数据库迁移脚本可正确执行

### 地域统计表
- [ ] bi_region_stats 表结构正确，支持省市区三级地域
- [ ] bi_region_anomaly 表支持异常检测记录
- [ ] 数据库迁移脚本可正确执行

### 预警处置表
- [ ] bi_alert_action 表支持处置记录
- [ ] merchant_weight 表支持店铺权重管理
- [ ] 数据库迁移脚本可正确执行

## Task 2: 后端实时数据服务验收

### 实时数据计算服务
- [ ] BiRealtimeService 接口定义完整
- [ ] BiRealtimeServiceImpl 实现所有实时计算方法
  - [ ] GMV 实时计算准确（误差 < 1%）
  - [ ] 订单量实时计算准确
  - [ ] 活跃商户实时计算准确
  - [ ] 用户留存实时计算准确
- [ ] Redis Stream 消费逻辑正常
- [ ] 定时任务每 5 秒执行一次

### 地域数据服务
- [ ] BiRegionService 接口定义完整
- [ ] BiRegionServiceImpl 实现所有功能
  - [ ] 地域数据统计准确
  - [ ] 地域异常检测准确（识别突增 > 300%）
  - [ ] 地域下钻查询正常
- [ ] 地域数据聚合任务每 10 分钟执行

### 预警自动处置服务
- [ ] BiAlertActionService 接口定义完整
- [ ] BiAlertActionServiceImpl 实现所有功能
  - [ ] 预警触发逻辑正确
  - [ ] 自动处置措施执行正常（降权/冻结/下架）
  - [ ] 处置结果记录完整
- [ ] BiAlertService 增强完成
  - [ ] 实时预警检测每 10 秒执行
  - [ ] 店铺投诉率监控正常
  - [ ] 订单量骤降监控正常

### 店铺权重服务
- [ ] MerchantWeightService 接口定义完整
- [ ] MerchantWeightServiceImpl 实现所有功能
  - [ ] 店铺权重计算准确
  - [ ] 店铺降权/恢复功能正常
  - [ ] 店铺权重查询接口正常

## Task 3: WebSocket 实时推送验收

### WebSocket 配置
- [ ] WebSocketConfig 配置正确
  - [ ] WebSocket 端点配置（/ws/bi）
  - [ ] STOMP 消息代理配置
  - [ ] 跨域和认证配置
- [ ] BiWebSocketHandler 处理器正常
  - [ ] 连接建立处理正确
  - [ ] 连接断开处理正确
  - [ ] 消息接收处理正确
- [ ] BiMessageBroker 消息代理正常
  - [ ] 消息广播正常
  - [ ] 消息过滤正常

### 实时数据推送服务
- [ ] BiPushService 接口定义完整
- [ ] BiPushServiceImpl 实现所有功能
  - [ ] 核心指标推送每 5 秒执行
  - [ ] 预警信息推送实时执行
  - [ ] 地域数据推送每 10 秒执行
- [ ] 推送延迟 < 1 秒
- [ ] 支持 100+ 并发连接

## Task 4: 后端 Controller 层验收

### 实时数据 Controller
- [ ] BiRealtimeController 所有接口可正常访问
  - [ ] GET /api/admin/bi/realtime/metrics 返回实时指标
  - [ ] GET /api/admin/bi/realtime/gmv 返回实时 GMV
  - [ ] GET /api/admin/bi/realtime/orders 返回实时订单
  - [ ] GET /api/admin/bi/realtime/merchants 返回活跃商户
  - [ ] GET /api/admin/bi/realtime/users 返回用户留存
- [ ] API 响应时间 < 200ms

### 地域数据 Controller
- [ ] BiRegionController 所有接口可正常访问
  - [ ] GET /api/admin/bi/regions/stats 返回地域统计
  - [ ] GET /api/admin/bi/regions/anomalies 返回地域异常
  - [ ] POST /api/admin/bi/regions/drill-down 地域下钻成功
  - [ ] GET /api/admin/bi/regions/heatmap 返回热力图数据
- [ ] API 响应时间 < 500ms

### 预警处置 Controller
- [ ] BiAlertActionController 所有接口可正常访问
  - [ ] GET /api/admin/bi/alert-actions 返回处置记录
  - [ ] POST /api/admin/bi/alert-actions/{id}/confirm 确认处置成功
  - [ ] POST /api/admin/bi/alert-actions/{id}/undo 撤销处置成功

### 店铺权重 Controller
- [ ] MerchantWeightController 所有接口可正常访问
  - [ ] GET /api/admin/bi/merchants/{id}/weight 返回店铺权重
  - [ ] PUT /api/admin/bi/merchants/{id}/weight 调整权重成功
  - [ ] GET /api/admin/bi/merchants/weights 返回权重列表

## Task 5: 前端实时数据看板验收

### 实时数据看板页面
- [ ] realtime-dashboard/index.vue 页面正常渲染
  - [ ] 核心指标卡片显示正确（GMV/订单量/活跃商户/用户留存）
  - [ ] 实时趋势图表渲染正常（ECharts）
  - [ ] 实时订单列表滚动展示正常
  - [ ] 活跃商户排行显示正确
- [ ] WebSocket 连接正常
  - [ ] 连接建立成功
  - [ ] 数据更新正常
  - [ ] 断线重连正常
- [ ] 数据自动刷新每 5 秒执行
- [ ] 数据对比功能正常（环比/同比）
- [ ] 页面加载时间 < 2 秒

### 地域热力图页面
- [ ] region-heatmap/index.vue 页面正常渲染
  - [ ] 全国地图组件渲染正常
  - [ ] 热力图渲染正常（颜色深度正确）
  - [ ] 地域下钻功能正常（省→市→区县）
  - [ ] 数据筛选功能正常（订单/销售/用户/商品）
- [ ] 异常检测面板正常
  - [ ] 销量突增区域高亮显示
  - [ ] 突增幅度显示正确
  - [ ] 关联原因分析显示
- [ ] 时间维度切换正常（实时/今日/本周/自定义）

### 预警中心增强
- [ ] alerts/index.vue 增强完成
  - [ ] 实时预警标签页正常
  - [ ] 自动处置状态显示正确
  - [ ] 处置操作按钮正常（确认/撤销）
- [ ] alert-actions/index.vue 页面正常
  - [ ] 处置记录列表显示正确
  - [ ] 处置结果展示正常
  - [ ] 处置统计分析正确

### 店铺权重管理页面
- [ ] merchant-weights/index.vue 页面正常
  - [ ] 店铺权重列表显示正确
  - [ ] 权重调整功能正常
  - [ ] 权重历史记录显示
  - [ ] 权重筛选功能正常（正常/降权/冻结）

## Task 6: 前端公共组件验收

### 实时数据组件
- [ ] RealtimeMetricCard.vue 组件正常
  - [ ] 实时指标显示正确
  - [ ] 自动刷新正常
  - [ ] 环比显示正确
- [ ] RealtimeChart.vue 组件正常
  - [ ] 实时数据折线图渲染正常
  - [ ] 动态更新正常
  - [ ] 时间轴滚动正常

### 热力图组件
- [ ] RegionHeatmap.vue 组件正常
  - [ ] ECharts 地图渲染正常
  - [ ] 热力图数据映射正确
  - [ ] 下钻交互正常
- [ ] RegionSelector.vue 组件正常
  - [ ] 地域选择器功能正常
  - [ ] 下钻选择功能正常

### WebSocket 服务
- [ ] src/utils/websocket.ts 功能正常
  - [ ] WebSocket 连接管理正常
  - [ ] 消息订阅和发布正常
  - [ ] 断线重连逻辑正常
- [ ] src/stores/bi/realtime.ts 功能正常
  - [ ] 实时数据状态管理正常
  - [ ] WebSocket 状态管理正常
  - [ ] 数据更新处理正常

## Task 7: 配置和集成验收

### Redis 配置
- [ ] Redis Stream 配置正确
  - [ ] 订单流（order_stream）正常工作
  - [ ] 支付流（payment_stream）正常工作
- [ ] Redis 缓存配置正确
  - [ ] 实时指标缓存生效
  - [ ] 地域数据缓存生效

### 定时任务配置
- [ ] 实时计算任务配置正确
  - [ ] 每 5 秒计算核心指标
  - [ ] 每 10 秒检测预警
  - [ ] 每 10 分钟聚合地域数据
- [ ] 数据清理任务配置正确
  - [ ] 清理过期实时数据
  - [ ] 清理过期预警

### 搜索集成
- [ ] 店铺权重集成到搜索
  - [ ] 搜索排序逻辑已修改
  - [ ] 权重因子生效
- [ ] 搜索排序测试通过
  - [ ] 降权店铺排名确实降低

## Task 8: 测试和文档验收

### 后端测试
- [ ] 实时数据服务单元测试通过率 100%
- [ ] WebSocket 测试通过率 100%
- [ ] 预警处置测试通过率 100%
- [ ] 地域服务测试通过率 100%
- [ ] 测试覆盖率 > 80%

### 前端测试
- [ ] 实时看板组件测试通过
- [ ] 热力图组件测试通过
- [ ] WebSocket 连接测试通过
- [ ] E2E 测试通过

### 文档
- [ ] 实时数据功能说明完整
- [ ] 预警规则配置指南完整
- [ ] WebSocket 接入文档完整
- [ ] API 文档已更新

## 最终验收标准

### 功能完整性
- [ ] 核心指标实时看板功能正常
- [ ] 地域热力图功能正常
- [ ] 实时预警与自动处置功能正常
- [ ] WebSocket 实时推送功能正常
- [ ] 所有页面可正常访问

### 性能指标
- [ ] 核心指标更新延迟 < 5 秒
- [ ] 预警触发延迟 < 10 秒
- [ ] WebSocket 推送延迟 < 1 秒
- [ ] 热力图加载时间 < 2 秒
- [ ] 支持 100+ 并发 WebSocket 连接

### 数据准确性
- [ ] 实时 GMV 计算误差 < 1%
- [ ] 实时订单量统计误差 < 1%
- [ ] 地域异常检测准确率 > 95%
- [ ] 预警触发准确率 > 98%

### 场景验证
- [ ] 场景 1：店铺投诉率 > 5% 自动降权验证通过
- [ ] 场景 2：某城市猫粮销量突增 300% 检测验证通过
- [ ] 场景 3：实时看板数据每 5 秒自动刷新验证通过
- [ ] 场景 4：WebSocket 断线重连验证通过

### 系统稳定性
- [ ] 系统可 7x24 小时稳定运行
- [ ] 定时任务执行成功率 > 99%
- [ ] WebSocket 连接稳定性 > 99%
- [ ] 异常自动恢复能力
