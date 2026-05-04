# 前端 Vue3 到 React 迁移任务清单

## 阶段 1: 项目初始化和配置 (Day 1-2)

- [x] **Task 1: 创建 React 项目基础结构**
  - [x] 创建新的项目目录 `petshop-react`
  - [x] 初始化 package.json 配置
  - [x] 安装 React 核心依赖（react, react-dom, typescript）
  - [x] 配置 Vite 5.x + @vitejs/plugin-react
  - [x] 配置 TypeScript (tsconfig.json)
  - [x] 配置路径别名 `@` 指向 `src`
  - [x] 配置 ESLint + Prettier
  - [x] 配置环境变量文件（.env.development, .env.production）

- [x] **Task 2: 安装和配置 UI 组件库**
  - [x] 安装 Ant Design 5.x
  - [x] 配置 Ant Design 按需加载
  - [x] 配置 Ant Design 主题定制
  - [x] 安装 Ant Design Icons
  - [x] 测试 Ant Design 组件正常渲染

- [x] **Task 3: 配置路由系统**
  - [x] 安装 React Router 6.x
  - [x] 创建路由配置文件结构
  - [x] 配置路由守卫
  - [x] 配置权限路由
  - [x] 实现动态路由加载

- [x] **Task 4: 配置状态管理**
  - [x] 安装 Zustand
  - [x] 创建 Zustand store 基础结构
  - [x] 实现状态持久化（localStorage）
  - [x] 创建中间件（日志、持久化）

- [x] **Task 5: 配置 HTTP 客户端**
  - [x] 安装 Axios
  - [x] 创建 Axios 实例
  - [x] 配置请求拦截器（添加 Token）
  - [x] 配置响应拦截器（错误处理）
  - [x] 实现统一错误处理

## 阶段 2: 基础设施迁移 (Day 3-4)

- [x] **Task 6: 迁移路由配置**
  - [x] 分析现有 Vue Router 配置
  - [x] 创建用户端路由模块
  - [x] 创建商家端路由模块
  - [x] 创建平台端路由模块
  - [x] 创建 BI 模块路由
  - [x] 创建 ERP 模块路由
  - [x] 创建 CRM 模块路由
  - [x] 创建 OA 模块路由
  - [x] 创建 PMS 模块路由
  - [x] 配置路由懒加载

- [x] **Task 7: 迁移权限系统**
  - [x] 实现路由守卫（登录检查）
  - [x] 实现权限指令（按钮级权限）
  - [x] 实现角色权限验证
  - [x] 测试权限控制

- [x] **Task 8: 迁移工具函数和 Composables**
  - [x] 迁移 composables 到 React Hooks
  - [x] 创建 useAsync Hook
  - [x] 创建 useForm Hook
  - [x] 创建 usePagination Hook
  - [x] 创建 useSearch Hook
  - [x] 创建 useToast Hook

## 阶段 3: 公共组件迁移 (Day 5-7)

- [x] **Task 9: 迁移 UI 基础组件**
  - [x] 迁移 Button 组件
  - [x] 迁移 Card 组件
  - [x] 迁移 Table 组件
  - [x] 迁移 Form 组件
  - [x] 迁移 Input 组件
  - [x] 迁移 Select 组件
  - [x] 迁移 Modal/Dialog 组件
  - [x] 迁移 Tabs 组件
  - [x] 迁移 Menu 组件
  - [x] 迁移 Breadcrumb 组件

- [x] **Task 10: 迁移业务组件**
  - [x] 迁移 ProductTypeTag 组件
  - [x] 迁移 ReviewCard 组件
  - [x] 迁移 ImageGallery 组件
  - [x] 迁移 VideoPlayer 组件
  - [x] 迁移 DocumentPreview 组件
  - [x] 迁移 MessageCenter 组件
  - [x] 迁移 DeliveryMethodSelector 组件
  - [x] 迁移 RecommendProductsDialog 组件

- [x] **Task 11: 迁移图表组件**
  - [x] 迁移 BaseChart 组件
  - [x] 迁移 StatCard 组件
  - [x] 配置 ECharts for React
  - [x] 测试图表渲染

- [x] **Task 12: 迁移布局组件**
  - [x] 创建 UserLayout 组件
  - [x] 创建 MerchantLayout 组件
  - [x] 创建 AdminLayout 组件
  - [x] 迁移侧边栏菜单组件
  - [x] 迁移顶部导航组件
  - [x] 迁移面包屑组件
  - [x] 迁移 Footer 组件

## 阶段 4: 状态管理迁移 (Day 8-9)

- [ ] **Task 13: 迁移用户相关 Stores**
  - [ ] 迁移 user store
  - [ ] 迁移 member store
  - [ ] 迁移 merchant store
  - [ ] 迁移 admin store
  - [ ] 测试用户状态管理

- [ ] **Task 14: 迁移业务 Stores**
  - [ ] 迁移 appointment store
  - [ ] 迁移 bi store
  - [ ] 迁移 bi/dashboard store
  - [ ] 迁移 bi/realtime store
  - [ ] 迁移 bi/reports store
  - [ ] 迁移 crm/customer-service store
  - [ ] 迁移 crm/marketing store

## 阶段 5: API 层迁移 (Day 10-11)

- [ ] **Task 15: 迁移用户端 API**
  - [ ] 迁移 user.ts
  - [ ] 迁移 auth.ts
  - [ ] 迁移 appointment.ts
  - [ ] 迁移 product 相关 API
  - [ ] 迁移 order 相关 API
  - [ ] 迁移 payment.ts
  - [ ] 迁移 message.ts

- [ ] **Task 16: 迁移商家端 API**
  - [ ] 迁移 merchant.ts
  - [ ] 迁移 merchant/shop.ts
  - [ ] 迁移 merchant/staff.ts
  - [ ] 迁移 merchant/statistics.ts
  - [ ] 迁移 merchant/erp/* 相关 API
  - [ ] 迁移 merchant/oa/* 相关 API
  - [ ] 迁移 merchant/pms/* 相关 API

- [ ] **Task 17: 迁移平台端 API**
  - [ ] 迁移 admin.ts
  - [ ] 迁移 admin/* 相关 API
  - [ ] 迁移 erp/* 相关 API
  - [ ] 迁移 bi/* 相关 API
  - [ ] 迁移 risk/* 相关 API
  - [ ] 迁移 open-api/* 相关 API

- [ ] **Task 18: 迁移通用 API**
  - [ ] 迁移 category 相关 API
  - [ ] 迁移 search.ts
  - [ ] 迁移 logistics.ts
  - [ ] 迁移 insurance.ts
  - [ ] 迁移 promotion.ts
  - [ ] 迁移 announcement.ts

## 阶段 6: 用户端页面迁移 (Day 12-16) - **并行处理 A**

- [x] **Task 19: 迁移用户认证页面**
  - [x] 迁移 Login 页面
  - [x] 迁移 Register 页面
  - [x] 迁移 ForgotPassword 页面
  - [x] 实现登录逻辑
  - [x] 实现注册逻辑
  - [x] 测试认证流程

- [x] **Task 20: 迁移用户首页和布局**
  - [x] 迁移 UserLayout 布局
  - [x] 迁移 user-home 首页
  - [x] 迁移 UserLayout 侧边栏
  - [x] 迁移 UserLayout 顶部导航
  - [x] 测试布局响应式

- [x] **Task 21: 迁移用户个人中心页面**
  - [x] 迁移 user-profile 页面
  - [x] 迁移 profile-edit 页面
  - [x] 迁移 user-pets 页面
  - [x] 迁移 pet-edit 页面
  - [x] 迁移 user-addresses 页面
  - [x] 迁移 user-favorites 页面
  - [x] 迁移 user-orders 页面
  - [x] 迁移 order-detail 页面

- [x] **Task 22: 迁移用户购物相关页面**
  - [x] 迁移 user-cart 页面
  - [x] 迁移 product-detail 页面
  - [x] 迁移 search 页面
  - [x] 迁移 checkout 页面
  - [x] 迁移 pay 页面
  - [x] 迁移 pay-success 页面

- [x] **Task 23: 迁移用户服务相关页面**
  - [x] 迁移 service-list 页面
  - [x] 迁移 service-detail 页面
  - [x] 迁移 user-appointments 页面
  - [x] 迁移 user-book 页面
  - [x] 迁移 user-shop 页面
  - [x] 迁移 user-merchant 页面

- [x] **Task 24: 迁移用户其他页面**
  - [x] 迁移 my-reviews 页面
  - [x] 迁移 user-services 页面
  - [x] 迁移 user-reviews 页面
  - [x] 迁移 membership 页面
  - [x] 迁移 insurance 页面
  - [x] 迁移 health-package 页面
  - [x] 迁移 medical-record 页面
  - [x] 迁移 message 页面
  - [x] 迁移 notifications 页面
  - [x] 迁移 reminder 页面
  - [x] 迁移 check-in 页面
  - [x] 迁移 adoption 相关页面

## 阶段 7: 商家端页面迁移 (Day 17-21) - **并行处理 B**

- [ ] **Task 25: 迁移商家认证页面**
  - [ ] 迁移 Merchant Login 页面
  - [ ] 迁移 Merchant Register 页面
  - [ ] 迁移 application 页面
  - [ ] 迁移 application/status 页面
  - [ ] 测试商家入驻流程

- [ ] **Task 26: 迁移商家首页和布局**
  - [ ] 迁移 MerchantLayout 布局
  - [ ] 迁移 merchant-home 首页
  - [ ] 迁移 home 首页
  - [ ] 迁移 MerchantLayout 侧边栏
  - [ ] 测试商家布局

- [ ] **Task 27: 迁移商家商品管理页面**
  - [ ] 迁移 categories 页面
  - [ ] 迁移 services 页面
  - [ ] 迁移 service-edit 页面
  - [ ] 迁移 product-edit 页面
  - [ ] 迁移 reviews 页面
  - [ ] 迁移 settings/* 页面

- [ ] **Task 28: 迁移商家订单和预约页面**
  - [ ] 迁移 appointments 页面
  - [ ] 迁移 appointments/edit 页面
  - [ ] 迁移 appointments/queue 页面
  - [ ] 迁移 queue 页面
  - [ ] 迁移 schedule 页面
  - [ ] 迁移 schedule/edit 页面

- [ ] **Task 29: 迁移商家员工管理页面**
  - [ ] 迁移 shop-staff 页面
  - [ ] 迁移 staff 页面
  - [ ] 迁移 staff/edit 页面
  - [ ] 迁移 staff/detail 页面
  - [ ] 迁移 staff/attendance 页面
  - [ ] 迁移 staff/salary 页面
  - [ ] 迁移 roles 页面
  - [ ] 迁移 roles/edit 页面

- [ ] **Task 30: 迁移商家 CRM 页面**
  - [ ] 迁移 crm 页面
  - [ ] 迁移 crm/dashboard 页面
  - [ ] 迁移 crm/members 页面
  - [ ] 迁移 crm/members/detail 页面
  - [ ] 迁移 crm/customers 页面
  - [ ] 迁移 crm/levels 页面
  - [ ] 迁移 crm/points 页面
  - [ ] 迁移 crm/tags 页面
  - [ ] 迁移 crm/followups 页面
  - [ ] 迁移 crm/marketing 页面

- [ ] **Task 31: 迁移商家 ERP 页面**
  - [ ] 迁移 erp/inventory 页面
  - [ ] 迁移 erp/purchase 页面
  - [ ] 迁移 erp/sales 页面
  - [ ] 迁移 erp/warehouse 页面
  - [ ] 迁移 erp/finance 页面
  - [ ] 测试 ERP 功能

- [ ] **Task 32: 迁移商家 OA 页面**
  - [ ] 迁移 oa 页面
  - [ ] 迁移 oa/approvals 页面
  - [ ] 迁移 oa/documents 页面
  - [ ] 迁移 oa/materials 页面
  - [ ] 迁移 oa/meetings 页面
  - [ ] 迁移 oa/tasks 页面
  - [ ] 迁移 oa/statistics 页面
  - [ ] 测试 OA 功能

- [ ] **Task 33: 迁移商家 PMS 和 HIS 页面**
  - [ ] 迁移 pms/analysis 页面
  - [ ] 迁移 his 页面
  - [ ] 迁移 his/medicine 页面
  - [ ] 迁移 his/treatment 页面
  - [ ] 迁移 medical-record 页面
  - [ ] 迁移 prescription 页面
  - [ ] 迁移 examination 页面

- [ ] **Task 34: 迁移商家统计页面**
  - [ ] 迁移 statistics 页面
  - [ ] 迁移 stats-revenue 页面
  - [ ] 迁移 referral 页面
  - [ ] 迁移 shop-info 页面
  - [ ] 迁移 shop-settings 页面
  - [ ] 迁移 shop-edit 页面

## 阶段 8: 平台端页面迁移 (Day 22-28) - **并行处理 C**

- [ ] **Task 35: 迁移平台认证页面**
  - [ ] 迁移 Admin Login 页面
  - [ ] 迁移 Admin Register 页面
  - [ ] 测试平台登录流程

- [ ] **Task 36: 迁移平台首页和布局**
  - [ ] 迁移 AdminLayout 布局
  - [ ] 迁移 admin-dashboard 首页
  - [ ] 迁移 AdminLayout 侧边栏
  - [ ] 测试平台布局

- [ ] **Task 37: 迁移平台用户管理页面**
  - [ ] 迁移 admin-users 页面
  - [ ] 迁移 user-detail 页面
  - [ ] 迁移 admin-merchants 页面
  - [ ] 迁移 merchant-detail 页面
  - [ ] 迁移 admin-products 页面
  - [ ] 迁移 admin-services 页面
  - [ ] 迁移 admin-reviews 页面

- [ ] **Task 38: 迁移平台审核管理页面**
  - [ ] 迁移 merchant-audit 页面
  - [ ] 迁移 shop-audit 页面
  - [ ] 迁移 review-audit 页面
  - [ ] 迁移 compliance-audit 页面
  - [ ] 迁移 service-dispute 页面

- [ ] **Task 39: 迁移平台 BI 页面**
  - [ ] 迁移 bi/dashboard 页面
  - [ ] 迁移 bi/analysis 页面
  - [ ] 迁移 bi/reports 页面
  - [ ] 迁移 bi/predictions 页面
  - [ ] 迁移 bi/alerts 页面
  - [ ] 迁移 bi/collection 页面
  - [ ] 迁移 bi/alerts-logs 页面
  - [ ] 迁移 bi/alert-actions 页面
  - [ ] 测试 BI 功能

- [ ] **Task 40: 迁移平台 ERP 页面**
  - [ ] 迁移 erp/shop/* 页面
  - [ ] 迁移 erp/financial-statement 页面
  - [ ] 迁移 erp/logistics 页面
  - [ ] 迁移 erp/supplier 页面
  - [ ] 迁移 erp/purchase 页面
  - [ ] 迁移 erp/product-* 页面
  - [ ] 迁移 erp/commission-settlement 页面
  - [ ] 迁移 erp/refund-management 页面
  - [ ] 迁移 erp/cold-chain 页面
  - [ ] 迁移 erp/deposit-management 页面
  - [ ] 迁移 erp/platform-revenue 页面
  - [ ] 测试 ERP 功能

- [ ] **Task 41: 迁移平台 CRM 页面**
  - [ ] 迁移 crm 页面
  - [ ] 迁移 crm/marketing/* 页面
  - [ ] 迁移 crm/reputation/* 页面
  - [ ] 测试 CRM 功能

- [ ] **Task 42: 迁移平台 OA 页面**
  - [ ] 迁移 oa 页面
  - [ ] 迁移 oa/approval 页面
  - [ ] 迁移 oa/approval-todo 页面
  - [ ] 迁移 oa/approval-done 页面
  - [ ] 迁移 oa/document 页面
  - [ ] 迁移 oa/material 页面
  - [ ] 迁移 oa/meeting 页面
  - [ ] 迁移 oa/meeting-room 页面
  - [ ] 迁移 oa/task 页面
  - [ ] 迁移 oa/task/my-tasks 页面
  - [ ] 测试 OA 功能

- [ ] **Task 43: 迁移平台 PMS 页面**
  - [ ] 迁移 pms/dashboard 页面
  - [ ] 迁移 pms/project/* 页面
  - [ ] 迁移 pms/analysis 页面
  - [ ] 迁移 pms/quality-control 页面
  - [ ] 迁移 pms/service-control 页面
  - [ ] 迁移 pms/technician 页面
  - [ ] 迁移 pms/appointment-control 页面
  - [ ] 测试 PMS 功能

- [ ] **Task 44: 迁移平台风控页面**
  - [ ] 迁移 risk/dashboard 页面
  - [ ] 迁移 risk/rules 页面
  - [ ] 迁移 risk/content-control 页面
  - [ ] 迁移 risk/data-control 页面
  - [ ] 迁移 risk/qualification-control 页面
  - [ ] 迁移 risk/security-control 页面
  - [ ] 迁移 risk/transaction-control 页面
  - [ ] 迁移 risk/warning-management 页面
  - [ ] 测试风控功能

- [ ] **Task 45: 迁移平台其他管理页面**
  - [ ] 迁移 admin-activities 页面
  - [ ] 迁移 admin-tasks 页面
  - [ ] 迁移 admin-system 页面
  - [ ] 迁移 department 页面
  - [ ] 迁移 operation-users 页面
  - [ ] 迁移 operation-roles 页面
  - [ ] 迁移 operation-salary 页面
  - [ ] 迁移 distribution 页面
  - [ ] 迁移 flash-sale 页面
  - [ ] 迁移 group-buying 页面
  - [ ] 迁移 pricing-rules 页面
  - [ ] 迁移 promotion-rules 页面
  - [ ] 迁移 service-category 页面
  - [ ] 迁移 service-templates 页面
  - [ ] 迁移 pet-type 页面
  - [ ] 迁移 pet-type-config 页面
  - [ ] 迁移 category-config 页面
  - [ ] 迁移 category-logs 页面
  - [ ] 迁移 platform-info 页面
  - [ ] 迁移 platform-rule 页面
  - [ ] 迁移 privacy-config 页面
  - [ ] 迁移 data-statistics 页面
  - [ ] 迁移 data-export 页面
  - [ ] 迁移 message/template 页面
  - [ ] 迁移 finance/* 页面
  - [ ] 迁移 workflow/* 页面
  - [ ] 迁移 analytics/* 页面
  - [ ] 迁移 open-api/* 页面

## 阶段 9: 特殊模块迁移 (Day 29-30)

- [ ] **Task 46: 迁移金融相关模块**
  - [ ] 迁移 finance/collection 页面
  - [ ] 迁移 finance/credit 页面
  - [ ] 迁移 finance/insurance 页面
  - [ ] 测试金融功能

- [ ] **Task 47: 迁移合规相关模块**
  - [ ] 迁移 compliance/pet-identity 页面
  - [ ] 测试合规功能

- [ ] **Task 48: 迁移 Developer 模块**
  - [ ] 迁移 DeveloperLayout 布局
  - [ ] 迁移 developer 相关页面

## 阶段 10: 测试和优化 (Day 31-35)

- [ ] **Task 49: 配置测试环境**
  - [ ] 安装 Jest
  - [ ] 安装 React Testing Library
  - [ ] 配置测试工具
  - [ ] 创建测试辅助函数

- [ ] **Task 50: 编写单元测试**
  - [ ] 测试公共组件
  - [ ] 测试 Hooks
  - [ ] 测试 Stores
  - [ ] 测试 API 调用
  - [ ] 测试工具函数
  - [ ] 覆盖率达到 80%

- [ ] **Task 51: 编写 E2E 测试**
  - [ ] 配置 Playwright
  - [ ] 编写用户端 E2E 测试
  - [ ] 编写商家端 E2E 测试
  - [ ] 编写平台端 E2E 测试
  - [ ] 运行 E2E 测试

- [ ] **Task 52: 性能优化**
  - [ ] 代码分割
  - [ ] 懒加载优化
  - [ ] 图片优化
  - [ ] 打包体积优化
  - [ ] 首屏加载优化
  - [ ] 性能测试

- [ ] **Task 53: 代码质量检查**
  - [ ] 运行 ESLint
  - [ ] 运行 Prettier
  - [ ] 修复所有警告
  - [ ] 代码审查
  - [ ] 文档完善

## 阶段 11: 部署和验收 (Day 36-37)

- [ ] **Task 54: 构建生产版本**
  - [ ] 运行生产构建
  - [ ] 检查构建输出
  - [ ] 优化构建配置
  - [ ] 生成构建报告

- [ ] **Task 55: 部署测试**
  - [ ] 部署到测试环境
  - [ ] 冒烟测试
  - [ ] 回归测试
  - [ ] 用户验收测试

- [ ] **Task 56: 文档和交接**
  - [ ] 编写部署文档
  - [ ] 编写开发文档
  - [ ] 编写 API 文档
  - [ ] 项目交接

---

# 任务依赖关系

## 关键路径
1. **Task 1-5** (项目初始化) → 所有后续任务的基础
2. **Task 6-8** (基础设施) → **Task 19+** (页面迁移)
3. **Task 9-12** (组件迁移) → **Task 19+** (页面迁移)
4. **Task 13-14** (状态管理) → **Task 19+** (页面迁移)
5. **Task 15-18** (API 迁移) → **Task 19+** (页面迁移)

## 并行路径
- **路径 A (用户端)**: Task 19-24
- **路径 B (商家端)**: Task 25-34
- **路径 C (平台端)**: Task 35-45
- **路径 D (测试)**: Task 49-53 (可与页面迁移并行)

## 依赖说明
- Task 19-48 依赖于 Task 1-18 完成
- Task 49-53 可与 Task 19-48 部分并行（已完成迁移的模块可先测试）
- Task 54-56 必须在所有迁移完成后执行

---

# 资源分配建议

## 团队配置（建议 6-8 人）
- **前端架构师 (1 人)**: Task 1-8, 52-53
- **用户端开发 (2 人)**: Task 19-24
- **商家端开发 (2-3 人)**: Task 25-34
- **平台端开发 (2-3 人)**: Task 35-45
- **测试工程师 (1-2 人)**: Task 49-51, 55

## 时间估算
- **阶段 1-2** (初始化 + 基础设施): 4 天
- **阶段 3** (组件迁移): 3 天
- **阶段 4-5** (状态管理 + API): 4 天
- **阶段 6-9** (页面迁移): 19 天（并行处理）
- **阶段 10** (测试优化): 5 天
- **阶段 11** (部署验收): 2 天
- **总计**: 约 37 个工作日（约 7-8 周）

## 里程碑
1. **M1 (Day 4)**: 项目初始化完成，基础设施就绪
2. **M2 (Day 11)**: 组件、状态管理、API 迁移完成
3. **M3 (Day 21)**: 用户端 + 商家端迁移完成
4. **M4 (Day 28)**: 平台端迁移完成
5. **M5 (Day 35)**: 测试完成，准备部署
6. **M6 (Day 37)**: 项目交付
