# 检查清单

## 第一阶段：商家端 PMS 完整功能

### Task 1: 技师排班管理
- [ ] merchant-pms-schedule.ts API 模块包含排班相关方法
- [ ] technician/schedule.vue 显示周/月视图排班
- [ ] technician/leave.vue 请假申请和审批
- [ ] 路由配置正确

### Task 2: 服务项目管理
- [ ] merchant-service-item.ts API 模块完整
- [ ] service-item/list.vue 服务列表展示
- [ ] service-item/edit.vue 服务编辑表单
- [ ] 路由配置正确

### Task 3: 服务质量监控
- [ ] merchant-quality.ts API 模块完整
- [ ] quality/monitor.vue 质量数据展示
- [ ] quality/complaint.vue 投诉处理流程
- [ ] 路由配置正确

## 第二阶段：商家端 HIS 医疗管理

### Task 4: 电子病历管理
- [ ] merchant-his.ts API 模块包含病历相关方法
- [ ] medical-record/list.vue 病历列表
- [ ] medical-record/detail.vue 病历详情（SOAP 格式）
- [ ] medical-record/edit.vue 病历编辑
- [ ] 路由配置正确

### Task 5: 处方管理
- [ ] merchant-prescription.ts API 模块完整
- [ ] prescription/list.vue 处方列表
- [ ] prescription/detail.vue 处方详情
- [ ] prescription/edit.vue 处方编辑
- [ ] 路由配置正确

### Task 6: 药品管理
- [ ] merchant-medicine.ts API 模块完整
- [ ] medicine/list.vue 药品列表
- [ ] medicine/stock.vue 库存管理
- [ ] 路由配置正确

## 第三阶段：商家端 ERP 进销存

### Task 7: 库存管理
- [ ] merchant-inventory.ts API 模块包含入库/出库/盘点方法
- [ ] inventory/list.vue 库存列表
- [ ] inventory/in.vue 入库管理
- [ ] inventory/out.vue 出库管理
- [ ] inventory/check.vue 库存盘点
- [ ] 路由配置正确

### Task 8: 采购管理
- [ ] merchant-purchase.ts API 模块完整
- [ ] purchase/order-list.vue 采购订单列表
- [ ] purchase/supplier-list.vue 供应商列表
- [ ] 路由配置正确

### Task 9: 销售管理
- [ ] merchant-sales.ts API 模块完整
- [ ] sales/order-list.vue 销售订单列表
- [ ] sales/analysis.vue 销售分析图表
- [ ] 路由配置正确

## 第四阶段：平台端高级功能

### Task 10: 工作流管理
- [ ] admin-workflow.ts API 模块完整
- [ ] workflow/designer.vue 流程设计器
- [ ] workflow/instances.vue 流程实例列表
- [ ] workflow/tasks.vue 任务管理
- [ ] 路由配置正确

### Task 11: OpenAPI 管理
- [ ] admin-openapi.ts API 模块完整
- [ ] openapi/applications.vue 应用管理
- [ ] openapi/keys.vue API 密钥管理
- [ ] 路由配置正确

### Task 12: 完整 BI 系统
- [ ] admin-bi-advanced.ts API 模块完整
- [ ] bi/multi-dimension.vue 多维分析
- [ ] bi/custom-report.vue 自定义报表
- [ ] 路由配置正确

## 第五阶段：用户端特色功能

### Task 13: 竞拍功能
- [ ] auction.ts API 模块包含竞拍相关方法
- [ ] auction/list.vue 竞拍列表
- [ ] auction/detail.vue 竞拍详情（实时出价）
- [ ] 路由配置正确

### Task 14: 繁殖服务
- [ ] breeding.ts API 模块完整
- [ ] breeding/list.vue 繁殖列表
- [ ] breeding/detail.vue 繁殖详情
- [ ] 路由配置正确

### Task 15: 地图服务
- [ ] map.ts API 模块完整
- [ ] map/nearby.vue 附近商家（地图展示）
- [ ] map/route.vue 路线规划
- [ ] 路由配置正确

## 第六阶段：性能优化与测试

### Task 16: 性能优化
- [ ] 图片懒加载实现
- [ ] 列表虚拟滚动组件实现
- [ ] 包体积优化配置
- [ ] 性能测试报告

### Task 17: 测试完善
- [ ] API 模块单元测试覆盖
- [ ] 组件单元测试覆盖
- [ ] E2E 测试脚本
- [ ] 真机测试报告

## 迁移进度追踪

### 总体进度
- [ ] 第一阶段完成（3/3 任务）
- [ ] 第二阶段完成（3/3 任务）
- [ ] 第三阶段完成（3/3 任务）
- [ ] 第四阶段完成（3/3 任务）
- [ ] 第五阶段完成（3/3 任务）
- [ ] 第六阶段完成（2/2 任务）

### 迁移完成度目标
- [ ] 用户端页面：85% → 90%
- [ ] 商家端页面：50% → 75%
- [ ] 平台端页面：40% → 60%
- [ ] API 模块：60% → 80%
- [ ] 总体完成度：70% → 85%
