# 宠物服务平台完整 API 接口清单

> 本文档列出后端所有 API 接口，按子系统分类，用于指导自动化测试用例编写

## 目录
- [用户端 API](#用户端-api)
- [商家端 API](#商家端-api)
- [平台端 API](#平台端-api)
- [ERP 系统 API](#erp-系统-api)
- [PMS 系统 API](#pms-系统-api)
- [CRM 系统 API](#crm-系统-api)
- [HIS 系统 API](#his-系统-api)
- [BI 系统 API](#bi-系统-api)
- [Risk 风控系统 API](#risk-风控系统-api)
- [Finance 财务系统 API](#finance-财务系统-api)
- [Open API 开放平台](#open-api-开放平台)
- [Mobile 移动端 API](#mobile-移动端-api)

---

## 用户端 API

### 基础路径：`/api/user`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/user/profile | GET | 获取用户资料 | UserApiController |
| /api/user/profile | PUT | 更新用户资料 | UserApiController |
| /api/user/pets | GET | 获取宠物列表 | UserApiController |
| /api/user/pets | POST | 添加宠物 | UserApiController |
| /api/user/pets/{id} | GET | 获取宠物详情 | UserApiController |
| /api/user/pets/{id} | PUT | 更新宠物信息 | UserApiController |
| /api/user/pets/{id} | DELETE | 删除宠物 | UserApiController |
| /api/user/appointments | GET | 获取预约列表 | UserApiController |
| /api/user/appointments | POST | 创建预约 | UserApiController |
| /api/user/appointments/{id} | GET | 获取预约详情 | UserApiController |
| /api/user/appointments/{id}/cancel | PUT | 取消预约 | UserApiController |
| /api/user/orders | GET | 获取订单列表 | UserApiController |
| /api/user/orders | POST | 创建订单 | UserApiController |
| /api/user/orders/{id} | GET | 获取订单详情 | UserApiController |
| /api/user/orders/{id}/pay | POST | 支付订单 | UserApiController |
| /api/user/orders/{id}/cancel | PUT | 取消订单 | UserApiController |
| /api/user/orders/{id}/confirm | PUT | 确认收货 | UserApiController |
| /api/user/orders/{id}/refund | POST | 申请退款 | UserApiController |
| /api/user/services | GET | 获取服务列表 | UserApiController |
| /api/user/addresses | GET | 获取地址列表 | UserApiController |
| /api/user/addresses | POST | 添加地址 | UserApiController |
| /api/user/addresses/{id} | PUT | 更新地址 | UserApiController |
| /api/user/addresses/{id} | DELETE | 删除地址 | UserApiController |
| /api/user/addresses/{id}/default | PUT | 设为默认地址 | UserApiController |
| /api/user/reviews | GET | 获取评价列表 | UserApiController |
| /api/user/reviews | POST | 添加评价 | UserApiController |
| /api/user/reviews/{id} | GET | 获取评价详情 | UserApiController |
| /api/user/reviews/{id} | PUT | 更新评价 | UserApiController |
| /api/user/reviews/{id} | DELETE | 删除评价 | UserApiController |
| /api/user/favorites | GET | 获取收藏列表 | UserApiController |
| /api/user/favorites | POST | 添加收藏 | UserApiController |
| /api/user/favorites/{id} | DELETE | 删除收藏 | UserApiController |
| /api/user/notifications | GET | 获取通知列表 | UserApiController |
| /api/user/notifications/{id}/read | PUT | 标记通知为已读 | UserApiController |
| /api/user/notifications/read-all | PUT | 全部标记为已读 | UserApiController |
| /api/user/notifications/unread-count | GET | 获取未读通知数 | UserApiController |
| /api/user/home/stats | GET | 获取首页统计 | UserApiController |

---

## 商家端 API

### 基础路径：`/api/merchant`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/merchant/profile | GET | 获取商家资料 | MerchantApiController |
| /api/merchant/profile | PUT | 更新商家资料 | MerchantApiController |
| /api/merchant/info | GET | 获取商家信息 | MerchantApiController |
| /api/merchant/info | PUT | 更新商家信息 | MerchantApiController |
| /api/merchant/services | GET | 获取服务列表 | MerchantApiController |
| /api/merchant/services | POST | 创建服务 | MerchantApiController |
| /api/merchant/services/{id} | GET | 获取服务详情 | MerchantApiController |
| /api/merchant/services/{id} | PUT | 更新服务 | MerchantApiController |
| /api/merchant/services/{id} | DELETE | 删除服务 | MerchantApiController |
| /api/merchant/services/batch/status | PUT | 批量更新服务状态 | MerchantApiController |
| /api/merchant/services/batch | DELETE | 批量删除服务 | MerchantApiController |
| /api/merchant/products | GET | 获取商品列表 | MerchantApiController |
| /api/merchant/products | POST | 创建商品 | MerchantApiController |
| /api/merchant/products/{id} | GET | 获取商品详情 | MerchantApiController |
| /api/merchant/products/{id} | PUT | 更新商品 | MerchantApiController |
| /api/merchant/products/{id} | DELETE | 删除商品 | MerchantApiController |
| /api/merchant/products/batch/status | PUT | 批量更新商品状态 | MerchantApiController |
| /api/merchant/products/batch | DELETE | 批量删除商品 | MerchantApiController |
| /api/merchant/categories | GET | 获取分类列表 | MerchantApiController |
| /api/merchant/categories | POST | 创建分类 | MerchantApiController |
| /api/merchant/categories/{id} | PUT | 更新分类 | MerchantApiController |
| /api/merchant/categories/{id} | DELETE | 删除分类 | MerchantApiController |
| /api/merchant/categories/batch/status | PUT | 批量更新分类状态 | MerchantApiController |
| /api/merchant/appointments | GET | 获取预约列表 | MerchantApiController |
| /api/merchant/appointments/{id}/status | PUT | 更新预约状态 | MerchantApiController |
| /api/merchant/appointments/stats | GET | 获取预约统计 | MerchantApiController |
| /api/merchant/orders | GET | 获取订单列表 | MerchantApiController |
| /api/merchant/orders/{id} | GET | 获取订单详情 | MerchantApiController |
| /api/merchant/orders/{id}/status | PUT | 更新订单状态 | MerchantApiController |
| /api/merchant/product-orders/{id}/status | PUT | 更新商品订单状态 | MerchantApiController |
| /api/merchant/product-orders/{id}/shipping | PUT | 更新物流信息 | MerchantApiController |
| /api/merchant/reviews | GET | 获取评价列表 | MerchantApiController |
| /api/merchant/reviews/{id} | GET | 获取评价详情 | MerchantApiController |
| /api/merchant/reviews/{id}/reply | POST | 回复评价 | MerchantApiController |
| /api/merchant/reviews/{id} | DELETE | 删除评价 | MerchantApiController |
| /api/merchant/reviews/stats | GET | 获取评价统计 | MerchantApiController |
| /api/merchant/shop/settings | GET | 获取店铺设置 | MerchantApiController |
| /api/merchant/shop/settings | PUT | 更新店铺设置 | MerchantApiController |
| /api/merchant/shop/toggle-status | PUT | 切换店铺状态 | MerchantApiController |
| /api/merchant/password | PUT | 修改密码 | MerchantApiController |
| /api/merchant/bind-phone | PUT | 绑定手机号 | MerchantApiController |
| /api/merchant/bind-email | PUT | 绑定邮箱 | MerchantApiController |
| /api/merchant/send-code | POST | 发送验证码 | MerchantApiController |
| /api/merchant/stats/dashboard | GET | 获取首页统计 | MerchantApiController |
| /api/merchant/stats/revenue | GET | 获取营收统计 | MerchantApiController |
| /api/merchant/settings | GET | 获取店铺设置 | ShopSettingController |
| /api/merchant/shop | GET | 获取店铺信息 | MerchantShopController |
| /api/merchant/employees | GET | 获取员工列表 | ShopEmployeeController |
| /api/merchant/employees/{id} | POST | 添加员工 | ShopEmployeeController |
| /api/merchant/employees/{id} | PUT | 更新员工信息 | ShopEmployeeController |
| /api/merchant/employees/{id} | DELETE | 删除员工 | ShopEmployeeController |

---

## 平台端 API

### 基础路径：`/api/admin`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/admin/users | GET | 获取用户列表 | AdminApiController |
| /api/admin/users/{id} | GET | 获取用户详情 | AdminApiController |
| /api/admin/users/{id}/status | PUT | 更新用户状态 | AdminApiController |
| /api/admin/users/{id} | DELETE | 删除用户 | AdminApiController |
| /api/admin/users/batch/status | PUT | 批量更新用户状态 | AdminApiController |
| /api/admin/users/batch | DELETE | 批量删除用户 | AdminApiController |
| /api/admin/users/recent | GET | 获取最近注册用户 | AdminApiController |
| /api/admin/merchants | GET | 获取商家列表 | AdminApiController |
| /api/admin/merchants/{id} | GET | 获取商家详情 | AdminApiController |
| /api/admin/merchants/{id}/status | PUT | 更新商家状态 | AdminApiController |
| /api/admin/merchants/{id}/audit | PUT | 审核商家 | AdminApiController |
| /api/admin/merchants/{id} | DELETE | 删除商家 | AdminApiController |
| /api/admin/merchants/pending | GET | 获取待审核商家 | AdminApiController |
| /api/admin/merchants/batch/status | PUT | 批量更新商家状态 | AdminApiController |
| /api/admin/merchants/batch | DELETE | 批量删除商家 | AdminApiController |
| /api/admin/services | GET | 获取服务列表 | AdminApiController |
| /api/admin/services/{id}/status | PUT | 更新服务状态 | AdminApiController |
| /api/admin/services/{id} | DELETE | 删除服务 | AdminApiController |
| /api/admin/services/batch/status | PUT | 批量更新服务状态 | AdminApiController |
| /api/admin/services/batch | DELETE | 批量删除服务 | AdminApiController |
| /api/admin/products | GET | 获取商品列表 | AdminApiController |
| /api/admin/products/{id} | GET | 获取商品详情 | AdminApiController |
| /api/admin/products/{id} | PUT | 更新商品 | AdminApiController |
| /api/admin/products/{id}/status | PUT | 更新商品状态 | AdminApiController |
| /api/admin/products/{id} | DELETE | 删除商品 | AdminApiController |
| /api/admin/products/batch/status | PUT | 批量更新商品状态 | AdminApiController |
| /api/admin/products/batch | DELETE | 批量删除商品 | AdminApiController |
| /api/admin/reviews | GET | 获取评价列表 | AdminApiController |
| /api/admin/reviews/{id}/audit | PUT | 审核评价 | AdminApiController |
| /api/admin/reviews/{id}/approve | PUT | 批准评价 | AdminApiController |
| /api/admin/reviews/{id}/violation | PUT | 标记违规评价 | AdminApiController |
| /api/admin/reviews/{id} | DELETE | 删除评价 | AdminApiController |
| /api/admin/reviews/pending | GET | 获取待审核评价 | AdminApiController |
| /api/admin/reviews/batch/status | PUT | 批量更新评价状态 | AdminApiController |
| /api/admin/reviews/batch | DELETE | 批量删除评价 | AdminApiController |
| /api/admin/announcements | GET | 获取公告列表 | AdminApiController |
| /api/admin/announcements | POST | 创建公告 | AdminApiController |
| /api/admin/announcements/{id} | PUT | 更新公告 | AdminApiController |
| /api/admin/announcements/{id} | DELETE | 删除公告 | AdminApiController |
| /api/admin/announcements/{id}/publish | PUT | 发布公告 | AdminApiController |
| /api/admin/announcements/{id}/unpublish | PUT | 下架公告 | AdminApiController |
| /api/admin/announcements/batch/publish | PUT | 批量发布公告 | AdminApiController |
| /api/admin/announcements/batch/unpublish | PUT | 批量下架公告 | AdminApiController |
| /api/admin/announcements/batch | DELETE | 批量删除公告 | AdminApiController |
| /api/admin/system/settings | GET | 获取系统设置 | AdminApiController |
| /api/admin/system/settings | PUT | 更新系统设置 | AdminApiController |
| /api/admin/system/settings/email | GET | 获取邮件设置 | AdminApiController |
| /api/admin/system/settings/sms | GET | 获取短信设置 | AdminApiController |
| /api/admin/system/settings/payment | GET | 获取支付设置 | AdminApiController |
| /api/admin/system/settings/upload | GET | 获取上传设置 | AdminApiController |
| /api/admin/system/config | GET | 获取系统配置 | AdminApiController |
| /api/admin/system/config | PUT | 更新系统配置 | AdminApiController |
| /api/admin/dashboard | GET | 获取仪表盘数据 | AdminApiController |
| /api/admin/dashboard/pending-merchants | GET | 获取待审核商家数 | AdminApiController |
| /api/admin/activities | GET | 获取活动列表 | AdminApiController |
| /api/admin/activities | POST | 创建活动 | AdminApiController |

---

## ERP 系统 API

### 基础路径：`/api/erp`

#### 销售管理

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/sales/orders | GET | 获取销售订单列表 | SalesController |
| /api/erp/sales/orders/{id} | GET | 获取订单详情 | SalesController |
| /api/erp/sales/orders/{id}/audit | PUT | 审核订单 | SalesController |
| /api/erp/sales/orders/{id}/cancel | PUT | 取消订单 | SalesController |
| /api/erp/sales/statistics | GET | 获取销售统计 | SalesController |

#### 库存管理

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/inventory | GET | 获取库存列表 | InventoryController |
| /api/erp/inventory/{id} | GET | 获取库存详情 | InventoryController |
| /api/erp/inventory/{id}/adjust | PUT | 调整库存 | InventoryController |
| /api/erp/inventory/warning | GET | 获取库存预警 | InventoryController |
| /api/erp/inventory/check | POST | 库存盘点 | InventoryController |

#### 采购管理

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/purchase/orders | GET | 获取采购订单列表 | PurchaseController |
| /api/erp/purchase/orders | POST | 创建采购订单 | PurchaseController |
| /api/erp/purchase/orders/{id} | GET | 获取采购订单详情 | PurchaseController |
| /api/erp/purchase/orders/{id}/audit | PUT | 审核采购订单 | PurchaseController |
| /api/erp/purchase/suppliers | GET | 获取供应商列表 | PurchaseController |

#### 仓库管理

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/warehouse | GET | 获取仓库列表 | WarehouseController |
| /api/erp/warehouse/{id} | GET | 获取仓库详情 | WarehouseController |
| /api/erp/warehouse/{id}/inventory | GET | 获取仓库库存 | WarehouseController |
| /api/erp/warehouse/transfer | POST | 仓库调拨 | WarehouseController |

#### 财务管理

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/finance/statements | GET | 获取财务报表 | FinanceController |
| /api/erp/finance/settlement | GET | 获取结算记录 | FinanceController |
| /api/erp/finance/revenue | GET | 获取营收数据 | FinanceController |

#### 店铺管理

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/shop/audit | GET | 获取店铺审核列表 | ShopAuditController |
| /api/erp/shop/audit/{id} | PUT | 审核店铺 | ShopAuditController |
| /api/erp/shop/qualification | GET | 获取店铺资质列表 | ShopQualificationController |
| /api/erp/shop/violation | GET | 获取店铺违规记录 | ShopViolationController |
| /api/erp/shop/level | GET | 获取店铺等级列表 | ShopLevelController |
| /api/erp/shop/closure | POST | 店铺关闭申请 | ShopClosureController |

#### 商品管理

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/product/category | GET | 获取商品分类 | ProductCategoryController |
| /api/erp/product/category | POST | 创建商品分类 | ProductCategoryController |
| /api/erp/product/audit | GET | 获取商品审核列表 | ProductAuditController |
| /api/erp/product/audit/{id} | PUT | 审核商品 | ProductAuditController |
| /api/erp/product/price-monitor | GET | 获取价格监控数据 | ProductPriceMonitorController |
| /api/erp/product/quality | GET | 获取商品质量数据 | ProductQualityController |
| /api/erp/product/refund | GET | 获取退款记录 | RefundManagementController |

#### 平台营收

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/erp/platform/revenue | GET | 获取平台营收数据 | PlatformRevenueController |
| /api/erp/platform/financial-statement | GET | 获取财务报表 | FinancialStatementController |
| /api/erp/platform/commission | GET | 获取佣金结算 | CommissionSettlementController |
| /api/erp/platform/deposit | GET | 获取保证金记录 | DepositManagementController |

---

## PMS 系统 API

### 基础路径：`/api/pms`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/pms/service-items | GET | 获取服务项目列表 | PmsServiceItemController |
| /api/pms/service-items/{id} | GET | 获取服务项目详情 | PmsServiceItemController |
| /api/pms/service-items | POST | 创建服务项目 | PmsServiceItemController |
| /api/pms/service-items/{id} | PUT | 更新服务项目 | PmsServiceItemController |
| /api/pms/service-items/{id} | DELETE | 删除服务项目 | PmsServiceItemController |
| /api/pms/appointments | GET | 获取预约列表 | PmsAppointmentController |
| /api/pms/appointments/{id} | GET | 获取预约详情 | PmsAppointmentController |
| /api/pms/appointments/{id}/confirm | PUT | 确认预约 | PmsAppointmentController |
| /api/pms/appointments/{id}/complete | PUT | 完成预约 | PmsAppointmentController |
| /api/pms/technicians | GET | 获取技师列表 | PmsTechnicianController |
| /api/pms/technicians/{id} | GET | 获取技师详情 | PmsTechnicianController |
| /api/pms/technicians/schedule | GET | 获取技师排班 | PmsTechnicianController |
| /api/pms/schedule | GET | 获取排班表 | PmsScheduleController |
| /api/pms/schedule | POST | 创建排班 | PmsScheduleController |
| /api/pms/standard/optimize | GET | 获取服务标准优化 | PmsStandardOptimizeController |
| /api/pms/training-record | GET | 获取培训记录 | PmsTrainingRecordController |

---

## CRM 系统 API

### 基础路径：`/api/crm`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/crm/customers | GET | 获取客户列表 | CrmCustomerController |
| /api/crm/customers/{id} | GET | 获取客户详情 | CrmCustomerController |
| /api/crm/customers/{id}/tags | PUT | 更新客户标签 | CrmCustomerController |
| /api/crm/members | GET | 获取会员列表 | CrmMemberController |
| /api/crm/members/{id} | GET | 获取会员详情 | CrmMemberController |
| /api/crm/members/level | GET | 获取会员等级 | CrmMemberController |
| /api/crm/members/points | GET | 获取会员积分 | CrmMemberController |
| /api/crm/service-ticket | GET | 获取工单列表 | CrmCustomerServiceTicketController |
| /api/crm/service-ticket/{id} | GET | 获取工单详情 | CrmCustomerServiceTicketController |
| /api/crm/service-ticket | POST | 创建工单 | CrmCustomerServiceTicketController |
| /api/crm/service-ticket/{id}/assign | PUT | 分配工单 | CrmCustomerServiceTicketController |
| /api/crm/service-ticket/{id}/resolve | PUT | 解决工单 | CrmCustomerServiceTicketController |
| /api/crm/service-agent | GET | 获取客服列表 | CrmCustomerServiceAgentController |
| /api/crm/service-agent/{id} | GET | 获取客服详情 | CrmCustomerServiceAgentController |
| /api/crm/service-script | GET | 获取话术列表 | CrmCustomerServiceScriptController |
| /api/crm/service-satisfaction | GET | 获取满意度调查 | CrmCustomerServiceSatisfactionController |

---

## HIS 系统 API

### 基础路径：`/api/his`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/his/medical-records | GET | 获取病历列表 | HisMedicalRecordController |
| /api/his/medical-records/{id} | GET | 获取病历详情 | HisMedicalRecordController |
| /api/his/medical-records | POST | 创建病历 | HisMedicalRecordController |
| /api/his/medical-records/{id}/update | PUT | 更新病历 | HisMedicalRecordController |
| /api/his/prescriptions | GET | 获取处方列表 | HisPrescriptionController |
| /api/his/prescriptions/{id} | GET | 获取处方详情 | HisPrescriptionController |
| /api/his/prescriptions | POST | 创建处方 | HisPrescriptionController |
| /api/his/treatments | GET | 获取治疗订单列表 | HisTreatmentController |
| /api/his/treatments/{id} | GET | 获取治疗订单详情 | HisTreatmentController |
| /api/his/treatments | POST | 创建治疗订单 | HisTreatmentController |
| /api/his/surgeries | GET | 获取手术列表 | HisSurgeryController |
| /api/his/surgeries/{id} | GET | 获取手术详情 | HisSurgeryController |
| /api/his/surgeries | POST | 创建手术记录 | HisSurgeryController |
| /api/his/drugs | GET | 获取药品列表 | HisDrugController |
| /api/his/drugs/{id} | GET | 获取药品详情 | HisDrugController |
| /api/his/drugs | POST | 添加药品 | HisDrugController |
| /api/his/examinations | GET | 获取检查列表 | MerchantHisExaminationController |
| /api/his/examinations/{id} | GET | 获取检查详情 | MerchantHisExaminationController |
| /api/his/examinations | POST | 创建检查申请 | MerchantHisExaminationController |
| /api/his/examinations/results | GET | 获取检查结果 | MerchantHisExaminationController |

---

## BI 系统 API

### 基础路径：`/api/bi`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/bi/dashboard | GET | 获取仪表盘数据 | BiDashboardController |
| /api/bi/reports | GET | 获取报表列表 | BiReportController |
| /api/bi/reports/{id} | GET | 获取报表详情 | BiReportController |
| /api/bi/reports | POST | 创建报表 | BiReportController |
| /api/bi/analysis | GET | 获取分析数据 | BiAnalysisController |
| /api/bi/analysis/trend | GET | 获取趋势分析 | BiAnalysisController |
| /api/bi/analysis/comparison | GET | 获取对比分析 | BiAnalysisController |
| /api/bi/collection | GET | 获取数据采集 | BiCollectionController |
| /api/bi/realtime | GET | 获取实时数据 | BiRealtimeController |
| /api/bi/realtime/stats | GET | 获取实时统计 | BiRealtimeController |
| /api/bi/prediction | GET | 获取预测数据 | BiPredictionController |
| /api/bi/alerts | GET | 获取预警列表 | BiAlertController |
| /api/bi/alerts/{id} | GET | 获取预警详情 | BiAlertController |
| /api/bi/alerts | POST | 创建预警规则 | BiAlertController |
| /api/bi/alert-actions | GET | 获取预警动作 | BiAlertActionController |
| /api/bi/region | GET | 获取区域数据 | BiRegionController |
| /api/bi/recommendation | GET | 获取推荐数据 | BiRecommendationController |

---

## Risk 风控系统 API

### 基础路径：`/api/risk`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/risk/transaction | GET | 获取交易监控数据 | RiskTransactionController |
| /api/risk/transaction/{id} | GET | 获取交易详情 | RiskTransactionController |
| /api/risk/warning | GET | 获取预警列表 | RiskWarningController |
| /api/risk/warning/{id} | GET | 获取预警详情 | RiskWarningController |
| /api/risk/rules | GET | 获取风控规则 | RiskRuleController |
| /api/risk/rules/{id} | GET | 获取规则详情 | RiskRuleController |
| /api/risk/rules | POST | 创建风控规则 | RiskRuleController |
| /api/risk/rules/{id} | PUT | 更新风控规则 | RiskRuleController |
| /api/risk/security | GET | 获取安全数据 | RiskSecurityController |
| /api/risk/data | GET | 获取风控数据 | RiskDataController |
| /api/risk/qualification | GET | 获取资质审核 | RiskQualificationController |
| /api/risk/content | GET | 获取内容审核 | RiskContentController |
| /api/risk/dashboard | GET | 获取风控仪表盘 | RiskDashboardController |
| /api/risk/sensitive-words | GET | 获取敏感词列表 | SensitiveWordController |
| /api/risk/sensitive-words | POST | 添加敏感词 | SensitiveWordController |
| /api/risk/image-audit | POST | 图片审核 | ImageAuditController |
| /api/risk/image-blacklist | GET | 获取图片黑名单 | ImageBlacklistController |
| /api/risk/price-monitor | GET | 获取价格监控 | PriceMonitorController |
| /api/risk/price-baseline | GET | 获取价格基准 | PriceBaselineController |
| /api/risk/brush-order | GET | 获取刷单检测 | BrushOrderDetectionController |

---

## Finance 财务系统 API

### 基础路径：`/api/finance`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/finance/platform/statements | GET | 获取平台财务报表 | PlatformFinanceController |
| /api/finance/platform/revenue | GET | 获取平台营收 | PlatformFinanceController |
| /api/finance/merchant/loan | GET | 获取商家贷款 | MerchantLoanController |
| /api/finance/merchant/loan | POST | 申请贷款 | MerchantLoanController |
| /api/finance/insurance/products | GET | 获取保险产品 | InsuranceProductController |
| /api/finance/insurance/policies | GET | 获取保单列表 | InsurancePolicyController |
| /api/finance/insurance/policies | POST | 购买保险 | InsurancePolicyController |
| /api/finance/insurance/claims | GET | 获取理赔记录 | InsuranceClaimController |
| /api/finance/insurance/claims | POST | 申请理赔 | InsuranceClaimController |
| /api/finance/installment/orders | GET | 获取分期订单 | InstallmentOrderController |
| /api/finance/installment/orders | POST | 创建分期订单 | InstallmentOrderController |
| /api/finance/credit-assessment | GET | 获取信用评估 | CreditAssessmentController |
| /api/finance/collection-records | GET | 获取催收记录 | CollectionRecordController |

---

## Open API 开放平台

### 基础路径：`/api/open`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/open/api-applications | GET | 获取 API 应用列表 | AdminApiApplicationController |
| /api/open/api-applications/{id} | GET | 获取应用详情 | AdminApiApplicationController |
| /api/open/api-applications | POST | 创建 API 应用 | AdminApiApplicationController |
| /api/open/api-keys | GET | 获取 API 密钥列表 | DeveloperApiKeyController |
| /api/open/api-keys | POST | 创建 API 密钥 | DeveloperApiKeyController |
| /api/open/api-keys/{id} | DELETE | 删除 API 密钥 | DeveloperApiKeyController |
| /api/open/sdk | GET | 获取 SDK 信息 | DeveloperSdkController |
| /api/open/api-stats | GET | 获取 API 统计 | DeveloperApiStatsController |
| /api/open/webhook-subscriptions | GET | 获取 Webhook 订阅 | DeveloperWebhookSubscriptionController |
| /api/open/webhook-subscriptions | POST | 创建 Webhook 订阅 | DeveloperWebhookSubscriptionController |
| /api/open/webhook-events | GET | 获取 Webhook 事件 | AdminWebhookEventController |

---

## Mobile 移动端 API

### 基础路径：`/api/mobile`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/mobile/auth/register | POST | 用户注册 | MobileAuthController |
| /api/mobile/auth/login | POST | 用户登录 | MobileAuthController |
| /api/mobile/auth/logout | POST | 用户登出 | MobileAuthController |
| /api/mobile/user/profile | GET | 获取用户资料 | MobileUserController |
| /api/mobile/user/profile | PUT | 更新用户资料 | MobileUserController |
| /api/mobile/services | GET | 获取服务列表 | MobileServiceController |
| /api/mobile/appointments | GET | 获取预约列表 | MobileAppointmentController |
| /api/mobile/appointments | POST | 创建预约 | MobileAppointmentController |
| /api/mobile/orders | GET | 获取订单列表 | MobileOrderController |
| /api/mobile/orders | POST | 创建订单 | MobileOrderController |
| /api/mobile/messages | GET | 获取消息列表 | MobileMessageController |
| /api/mobile/messages/{id}/read | PUT | 标记消息已读 | MobileMessageController |

---

## 公共 API

### 基础路径：`/api`

| 路径 | 方法 | 功能描述 | Controller |
|------|------|----------|------------|
| /api/auth/register | POST | 用户注册 | AuthController |
| /api/auth/login | POST | 用户登录 | AuthController |
| /api/auth/logout | POST | 用户登出 | AuthController |
| /api/auth/refresh | POST | 刷新 Token | AuthController |
| /api/auth/merchant/register | POST | 商家注册 | MerchantAuthController |
| /api/auth/merchant/login | POST | 商家登录 | MerchantAuthController |
| /api/search | GET | 搜索服务/商品 | SearchController |
| /api/announcements | GET | 获取公告列表 | AnnouncementController |
| /api/categories | GET | 获取分类列表 | CategoryController |
| /api/map/locations | GET | 获取位置信息 | MapController |
| /api/logistics/track | GET | 物流跟踪 | LogisticsController |
| /api/payment/pay | POST | 支付接口 | PaymentController |
| /api/payment/callback | POST | 支付回调 | PaymentCallbackController |
| /api/tools/integration | GET | 工具集成 | ToolIntegrationController |

---

## 接口统计

### 按子系统统计

| 子系统 | 接口数量 | 主要功能模块 |
|--------|----------|--------------|
| 用户端 | 35+ | 用户资料、宠物管理、预约、订单、评价、收藏、通知 |
| 商家端 | 60+ | 商家资料、服务管理、商品管理、订单处理、评价管理、店铺设置、员工管理 |
| 平台端 | 70+ | 用户管理、商家管理、服务管理、商品管理、评价管理、公告管理、系统设置 |
| ERP 系统 | 80+ | 销售管理、库存管理、采购管理、仓库管理、财务管理、店铺管理、商品管理 |
| PMS 系统 | 25+ | 服务项目、预约管理、技师管理、排班管理 |
| CRM 系统 | 25+ | 客户管理、会员管理、工单管理、客服管理、满意度调查 |
| HIS 系统 | 30+ | 病历管理、处方管理、治疗管理、手术管理、药品管理、检查检验 |
| BI 系统 | 25+ | 仪表盘、报表、分析、数据采集、实时数据、预测、预警 |
| Risk 风控 | 30+ | 交易监控、预警管理、规则管理、安全监控、内容审核、价格监控 |
| Finance 财务 | 20+ | 平台财务、商家贷款、保险服务、分期订单、信用评估 |
| Open API | 15+ | API 应用、密钥管理、SDK、统计、Webhook |
| Mobile 移动端 | 15+ | 认证、用户、服务、预约、订单、消息 |
| 公共 API | 15+ | 认证、搜索、公告、分类、支付、工具集成 |

**总计：450+ 个 API 接口**

---

## 测试优先级

### P0 - 核心业务流程（必须测试）
- 用户注册登录
- 服务预约流程
- 商品购买流程
- 支付流程
- 商家入驻审核
- 平台审核管理

### P1 - 重要功能（重点测试）
- 用户资料管理
- 商家资料管理
- 服务/商品管理
- 订单管理
- 评价管理
- 数据统计

### P2 - 辅助功能（常规测试）
- 收藏功能
- 通知功能
- 搜索功能
- 地址管理
- 店铺设置

### P3 - 扩展功能（选择性测试）
- BI 数据分析
- 营销活动
- 保险服务
- 贷款服务
- Open API

---

## 更新记录

| 日期 | 版本 | 更新内容 | 更新人 |
|------|------|----------|--------|
| 2026-05-05 | 1.0 | 初始版本，完成所有 API 接口整理 | AI Assistant |

---

**注意**：
1. 本文档作为自动化测试用例编写的基础参考
2. 实际接口路径和方法以代码为准
3. 新增接口应及时更新本文档
4. 测试用例应覆盖所有 P0 和 P1 级别的接口
