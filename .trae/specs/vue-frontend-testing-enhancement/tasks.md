# Vue 前端测试框架完善任务清单

## 阶段 1: 测试环境配置

- [x] **Task 1: 配置 Vitest 环境**
  - [x] 更新 vitest.config.ts 配置
  - [x] 配置覆盖率阈值（整体 80%，核心 90%）
  - [x] 配置 V8 覆盖率提供者
  - [x] 配置测试环境（jsdom）
  - [x] 配置全局 API 模拟
  - [x] 配置测试别名（@ 测试路径）

- [x] **Task 2: 配置 Vue Test Utils**
  - [x] 安装 @vue/test-utils
  - [x] 配置全局 mount 和 shallowMount
  - [x] 配置常见 Mock（router, store, i18n）
  - [x] 创建测试辅助函数

- [x] **Task 3: 配置 Playwright E2E**
  - [x] 更新 playwright.config.ts 配置
  - [x] 配置测试目录
  - [x] 配置浏览器（chromium, firefox, webkit）
  - [x] 配置超时和重试
  - [x] 配置报告生成器

- [x] **Task 4: 创建测试工具和 Mock**
  - [x] 创建 test-helpers.ts 辅助函数
  - [x] 创建 mock-data.ts Mock 数据
  - [x] 创建 setup.ts 测试环境配置
  - [x] 创建常见 Mock 模块

## 阶段 2: 工具函数单元测试

- [x] **Task 5: 工具函数测试 - 格式化和验证**
  - [x] formatDate 测试（正常、时区、边界）
  - [x] formatCurrency 测试（货币格式、本地化）
  - [x] validatePhone 测试（正确、错误，空值）
  - [x] validateEmail 测试（正确、错误，空值）
  - [x] validateURL 测试（正确、错误）

- [x] **Task 6: 工具函数测试 - 数据处理**
  - [x] calculateDiscount 测试（正常、极值、错误）
  - [x] deepClone 测试（对象、数组、嵌套）
  - [x] debounce 测试（防抖、立即执行）
  - [x] throttle 测试（节流、立即执行）
  - [x] generateUUID 测试（唯一性、格式）

- [x] **Task 7: 工具函数测试 - 业务逻辑**
  - [x] calcPrice 测试（原价、折扣、优惠券）
  - [x] formatOrderStatus 测试（各状态）
  - [x] formatAppointmentStatus 测试（各状态）
  - [x] calcDistance 测试（坐标、距离计算）

## 阶段 3: Composables/Hooks 测试

- [x] **Task 8: useAsync 测试**
  - [x] 测试加载状态
  - [x] 测试成功响应
  - [x] 测试错误处理
  - [x] 测试重试功能
  - [x] 测试取消功能

- [x] **Task 9: useForm 测试**
  - [x] 测试表单值绑定
  - [x] 测试表单验证
  - [x] 测试重置功能
  - [x] 测试提交状态
  - [x] 测试自定义验证规则

- [x] **Task 10: usePagination 测试**
  - [x] 测试分页状态
  - [x] 测试页码切换
  - [x] 测试每页条数切换
  - [x] 测试边界检查
  - [x] 测试跳转功能

- [x] **Task 11: useSearch 测试**
  - [x] 测试搜索防抖
  - [x] 测试筛选器
  - [x] 测试清空筛选
  - [x] 测试多条件搜索
  - [x] 测试搜索历史

- [x] **Task 12: useToast 测试**
  - [x] 测试成功提示
  - [x] 测试错误提示
  - [x] 测试警告提示
  - [x] 测试信息提示
  - [x] 测试自动关闭

## 阶段 4: Pinia Store 测试

- [x] **Task 13: User Store 测试**
  - [x] 测试登录状态
  - [x] 测试用户信息
  - [x] 测试 Token 管理
  - [x] 测试登出
  - [x] 测试持久化

- [x] **Task 14: Merchant Store 测试**
  - [x] 测试商家信息
  - [x] 测试店铺状态
  - [x] 测试员工列表
  - [x] 测试预约列表

- [x] **Task 15: Admin Store 测试**
  - [x] 测试管理员信息
  - [x] 测试权限管理
  - [x] 测试系统配置

## 阶段 5: 组件测试

- [x] **Task 16: UI 基础组件测试**
  - [x] Button 组件测试（类型、尺寸、状态、事件）
  - [x] Card 组件测试（标题、内容、操作）
  - [x] Input 组件测试（输入、验证、禁用）
  - [x] Select 组件测试（选择、多选、搜索）
  - [x] Table 组件测试（列配置、分页、排序）
  - [x] Modal 组件测试（打开、关闭、确认）

- [x] **Task 17: 业务组件测试**
  - [x] ProductTypeTag 测试（类型显示、颜色）
  - [x] ReviewCard 测试（评价显示、评分）
  - [x] ImageGallery 测试（图片列表、预览）
  - [x] VideoPlayer 测试（播放控制）
  - [x] DeliveryMethodSelector 测试（配送方式选择）
  - [x] RecommendProductsDialog 测试（推荐商品）

- [x] **Task 18: 布局组件测试**
  - [x] UserLayout 测试（侧边栏、导航、响应式）
  - [x] MerchantLayout 测试（侧边栏、导航、权限）
  - [x] AdminLayout 测试（侧边栏、导航、权限）

## 阶段 6: API 模块测试

- [x] **Task 19: HTTP 请求测试**
  - [x] GET 请求测试
  - [x] POST 请求测试
  - [x] PUT 请求测试
  - [x] DELETE 请求测试
  - [x] 错误处理测试（401, 403, 404, 500）
  - [x] Token 自动添加测试

- [x] **Task 20: API 模块测试**
  - [x] auth API 测试（登录、注册、登出）
  - [x] user API 测试（CRUD）
  - [x] merchant API 测试（CRUD）
  - [x] admin API 测试（CRUD）

## 阶段 7: E2E 测试

- [x] **Task 21: 用户认证 E2E 测试**
  - [x] 登录成功流程
  - [x] 登录失败流程（错误密码）
  - [x] 注册流程
  - [x] 登出流程

- [x] **Task 22: 用户端 E2E 测试**
  - [x] 商品浏览流程
  - [x] 添加购物车流程
  - [x] 下单支付流程
  - [x] 预约服务流程
  - [x] 查看订单流程

- [x] **Task 23: 商家端 E2E 测试**
  - [x] 商家登录流程
  - [x] 店铺管理流程
  - [x] 服务管理流程
  - [x] 订单处理流程
  - [x] 员工管理流程

- [x] **Task 24: 平台端 E2E 测试**
  - [x] 平台登录流程
  - [x] 用户管理流程
  - [x] 商家审核流程
  - [x] 数据统计查看流程

## 阶段 8: 测试文档和报告

- [x] **Task 25: 测试文档编写**
  - [x] 编写测试策略文档
  - [x] 编写测试执行指南
  - [x] 编写测试维护指南
  - [x] 编写 Mock 使用指南
  - [x] 编写最佳实践指南

- [x] **Task 26: 测试覆盖率报告**
  - [x] 配置覆盖率报告生成
  - [x] 设置覆盖率阈值
  - [x] 配置 CI 覆盖率检查
  - [x] 生成覆盖率徽章

---

# 任务依赖关系

## 关键路径
- Task 1-4（环境配置） → 所有其他任务的基础
- Task 5-7（工具函数） → Task 8-12（Composables） → Task 13-15（Stores）
- Task 1-4（环境配置） → Task 16-18（组件测试）
- Task 1-4（环境配置） → Task 19-20（API 测试）
- Task 1-4（环境配置） → Task 21-24（E2E 测试）

## 并行路径
- **路径 A**: Task 5-7（工具函数测试）
- **路径 B**: Task 8-12（Composables 测试）
- **路径 C**: Task 16-17（UI 和业务组件测试）
- **路径 D**: Task 21-24（E2E 测试）

## 依赖说明
- Task 5-26 依赖于 Task 1-4 完成
- Task 13-15 依赖于 Task 8-12 完成
- Task 16-18 依赖于 Task 5-7 完成
- Task 25-26 可以在其他任务完成后执行

---

# 资源分配建议

## 团队配置（建议 4-6 人）
- **前端测试工程师 (2 人)**: Task 1-4, 5-12, 16-20, 25-26
- **E2E 测试工程师 (2 人)**: Task 21-24
- **开发人员 (2 人)**: 辅助编写组件测试和修复问题

## 时间估算
- **阶段 1** (环境配置): 2 天
- **阶段 2-3** (工具函数 + Composables): 3 天
- **阶段 4-5** (Stores + API): 2 天
- **阶段 6** (组件测试): 3 天
- **阶段 7** (E2E 测试): 3 天
- **阶段 8** (文档报告): 1 天
- **总计**: 约 14 个工作日（3 周）
