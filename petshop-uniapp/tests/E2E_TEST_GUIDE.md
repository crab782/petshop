# Petshop UniApp E2E 测试套件

## 测试文件概览

本 E2E 测试套件使用 Playwright 测试框架，采用 TypeScript 编写，支持多浏览器和多设备测试。

### 测试文件列表

#### 1. 用户认证流程测试 (auth-flow.spec.ts)
- **文件路径**: `tests/e2e/auth-flow.spec.ts`
- **测试用例数**: 45 个
- **测试内容**:
  - 用户注册流程 (15 个测试用例)
    - 正常注册、验证码、邮箱验证
    - 手机号验证、密码强度验证
    - 用户协议、切换到登录页
  - 用户登录流程 (15 个测试用例)
    - 账号密码登录、验证码登录、手机号登录
    - 登录状态保持、自动登录、退出登录
    - Token 刷新、第三方登录
  - 找回密码流程 (15 个测试用例)
    - 手机号找回、邮箱找回
    - 验证码验证、新密码设置

#### 2. 用户端核心功能测试 (user-core-flow.spec.ts)
- **文件路径**: `tests/e2e/user-core-flow.spec.ts`
- **测试用例数**: 65 个
- **测试内容**:
  - 商品浏览和搜索 (20 个测试用例)
    - 商品分类、列表、详情
    - 搜索功能、筛选排序
    - 商品规格、图片轮播、收藏
  - 购物车和下单 (20 个测试用例)
    - 添加购物车、修改数量、删除商品
    - 选择商品、去结算
    - 收货地址、支付方式、提交订单
  - 支付流程 (15 个测试用例)
    - 微信支付、支付宝、银行卡
    - 分期支付、余额支付、组合支付
    - 支付结果、取消支付
  - 预约服务 (15 个测试用例)
    - 服务选择、门店选择、技师选择
    - 时间选择、宠物选择、预约确认

#### 3. 商家端核心功能测试 (merchant-core-flow.spec.ts)
- **文件路径**: `tests/e2e/merchant-core-flow.spec.ts`
- **测试用例数**: 50 个
- **测试内容**:
  - 商家接单 (10 个测试用例)
    - 订单接收、确认、开始服务
    - 订单详情、拒绝订单、联系客户
  - 服务管理 (15 个测试用例)
    - 添加服务、编辑服务、上下架
    - 服务分类、图片上传、库存设置
    - 服务预览、统计查看
  - 客户管理 (15 个测试用例)
    - 客户列表、详情、搜索
    - 客户等级、消费记录、预约记录
    - 客户标记、备注、导出
  - 预约管理 (15 个测试用例)
    - 预约列表、待确认预约
    - 预约确认、拒绝、修改
    - 排班设置、时间段管理
    - 批量确认、统计查看

#### 4. 平台端核心功能测试 (admin-core-flow.spec.ts)
- **文件路径**: `tests/e2e/admin-core-flow.spec.ts`
- **测试用例数**: 60 个
- **测试内容**:
  - 审核管理 (15 个测试用例)
    - 商家审核、商品审核、服务审核
    - 审核通过、拒绝、批量审核
    - 审核记录查看
  - 监管功能 (15 个测试用例)
    - 店铺监管、商品监管
    - 违规处理、警告、罚款
    - 封禁店铺、投诉处理
  - 数据分析 (15 个测试用例)
    - 数据概览、用户数据、订单数据
    - 商品数据、商家数据
    - 销售趋势、用户增长
    - 数据导出、排行榜
  - 用户管理 (15 个测试用例)
    - 用户列表、详情、搜索
    - 用户封禁、解封
    - 余额调整、积分调整
    - 订单查看、评价查看

#### 5. 边界条件和异常处理测试 (edge-cases.spec.ts)
- **文件路径**: `tests/e2e/edge-cases.spec.ts`
- **测试用例数**: 50 个
- **测试内容**:
  - 网络异常 (10 个测试用例)
    - 断网处理、网络错误提示
    - 请求超时、慢速网络
    - API 错误 (500/502/503)
    - 自动重试机制
  - 数据为空 (10 个测试用例)
    - 空商品列表、空订单列表
    - 空购物车、空预约列表
    - 空消息、空搜索结果
    - 空客户列表、空评价列表
  - 超时处理 (10 个测试用例)
    - 登录超时、支付超时
    - 下单超时、图片加载超时
    - 文件上传超时、加载动画
    - 取消请求、自动重试
  - 错误处理 (15 个测试用例)
    - HTTP 错误 (404/401/403/500/502/503)
    - 权限错误、数据格式错误
    - Token 过期、重复提交
    - 库存不足、余额不足
    - 参数验证、业务逻辑错误

#### 6. 跨模块交互测试 (cross-module-flow.spec.ts)
- **文件路径**: `tests/e2e/cross-module-flow.spec.ts`
- **测试用例数**: 30 个
- **测试内容**:
  - 商品 + 订单 + 支付跨模块 (10 个测试用例)
    - 完整购物流程
    - 修改购物车后重新下单
    - 删除商品后重新下单
    - 支付前修改订单
    - 使用优惠券后下单
    - 不同支付方式选择
    - 取消订单后重新下单
    - 再次购买
    - 合并下单、部分结算
  - 预约 + 服务 + 评价跨模块 (10 个测试用例)
    - 完整预约流程
    - 修改预约后确认服务
    - 取消预约后重新预约
    - 查看服务详情后预约
    - 查看技师信息后预约
    - 完成服务后评价
    - 查看评价后预约
    - 选择门店后预约
    - 查看预约记录联系商家
    - 查看服务套餐并预约
  - 用户 + 商家 + 平台跨模块 (10 个测试用例)
    - 用户下单后商家接单
    - 用户预约后商家确认
    - 商家上架商品后平台审核
    - 用户投诉后平台处理
    - 用户注册后平台审核商家
    - 商家违规后平台处罚
    - 用户评价后商家回复
    - 平台统计数据联动
    - 商家修改商品后用户端同步
    - 完整业务闭环

## 测试用例统计

### 总计
- **测试文件数**: 9 个
- **新增测试文件**: 6 个
- **总测试用例数**: 300+ 个
- **新增测试用例数**: 300 个

### 分类统计
| 测试类别 | 测试用例数 | 占比 |
|---------|-----------|------|
| 用户认证 | 45 | 15% |
| 用户端功能 | 65 | 21.7% |
| 商家端功能 | 50 | 16.7% |
| 平台端功能 | 60 | 20% |
| 边界异常 | 50 | 16.7% |
| 跨模块交互 | 30 | 10% |

## 运行测试

### 前置条件

1. 安装依赖
```bash
cd petshop-uniapp
npm install
```

2. 安装 Playwright 浏览器
```bash
npx playwright install
```

3. 启动开发服务器
```bash
npm run dev:h5
```

### 运行命令

#### 运行所有测试
```bash
npm run test:e2e
```

#### 运行特定测试文件
```bash
# 运行用户认证测试
npm run test:e2e -- tests/e2e/auth-flow.spec.ts

# 运行用户端核心功能测试
npm run test:e2e -- tests/e2e/user-core-flow.spec.ts

# 运行商家端核心功能测试
npm run test:e2e -- tests/e2e/merchant-core-flow.spec.ts

# 运行平台端核心功能测试
npm run test:e2e -- tests/e2e/admin-core-flow.spec.ts

# 运行边界条件测试
npm run test:e2e -- tests/e2e/edge-cases.spec.ts

# 运行跨模块交互测试
npm run test:e2e -- tests/e2e/cross-module-flow.spec.ts
```

#### 运行特定测试用例
```bash
# 运行包含特定关键词的测试
npm run test:e2e -- --grep "登录"

npm run test:e2e -- --grep "支付"

npm run test:e2e -- --grep "预约"
```

#### 使用 UI 模式运行
```bash
npm run test:e2e:ui
```

#### 查看测试报告
```bash
npm run test:e2e:report
```

### 浏览器选项

```bash
# 只在 Chromium 上运行
npm run test:e2e -- --project=chromium

# 只在 Firefox 上运行
npm run test:e2e -- --project=firefox

# 只在 WebKit 上运行
npm run test:e2e -- --project=webkit

# 在 Mobile Chrome 上运行
npm run test:e2e -- --project='Mobile Chrome'

# 在 Mobile Safari 上运行
npm run test:e2e -- --project='Mobile Safari'
```

### 调试模式

```bash
# 调试模式 (有头模式)
npm run test:e2e -- --debug

# 慢速执行 (便于观察)
npm run test:e2e -- --slowmo=1000

# 单步调试
npm run test:e2e -- --trace on
```

### CI/CD 集成

```bash
# CI 环境运行 (无头模式，重试 2 次)
CI=true npm run test:e2e

# 生成 HTML 报告
npm run test:e2e -- --reporter=html

# 生成 JUnit 报告
npm run test:e2e -- --reporter=junit

# 生成 JSON 报告
npm run test:e2e -- --reporter=json
```

## 测试配置

### Playwright 配置文件
位置：`petshop-uniapp/playwright.config.ts`

主要配置项:
- ** baseURL**: `http://localhost:5174`
- **超时设置**: 30 秒
- **期望超时**: 5 秒
- **并行执行**: 开启
- **重试次数**: CI 环境 2 次，开发环境 0 次
- **截图**: 仅在失败时
- **录像**: 仅在失败时保留
- **追踪**: 在第一次重试时开启

### 支持的浏览器
- Desktop Chrome
- Desktop Firefox
- Desktop Safari (WebKit)
- Mobile Chrome (Pixel 5)
- Mobile Safari (iPhone 12)

## 测试规范

### 命名规范
- 测试文件：`*.spec.ts`
- 测试用例 ID: `TC-模块 - 序号`
- 测试描述：使用中文，清晰描述测试场景

### 测试用例编号规则
- **TC-AUTH-XXX**: 用户认证相关
- **TC-LOGIN-XXX**: 登录相关
- **TC-FORGOT-XXX**: 找回密码相关
- **TC-PRODUCT-XXX**: 商品相关
- **TC-CART-XXX**: 购物车相关
- **TC-CHECKOUT-XXX**: 结算相关
- **TC-PAY-XXX**: 支付相关
- **TC-SERVICE-XXX**: 服务相关
- **TC-MERCHANT-XXX**: 商家端相关
- **TC-ADMIN-XXX**: 平台端相关
- **TC-EDGE-XXX**: 边界条件相关
- **TC-CROSS-XXX**: 跨模块交互相关

### 断言规范
使用 Playwright 内置断言:
```typescript
await expect(element).toBeVisible()
await expect(element).not.toBeVisible()
await expect(element).toBeEnabled()
await expect(element).toBeDisabled()
await expect(element).toContainText('expected text')
await expect(element).toHaveClass(/active/)
await expect(page).toHaveURL(/pattern/)
await expect(page).toHaveTitle(/pattern/)
```

### Page Object 模式
虽然本测试套件未严格使用 Page Object 模式，但测试代码遵循了以下原则:
- 使用一致的 CSS 选择器
- 封装常用的操作
- 保持测试用例独立性
- 使用 beforeEach 进行初始化

## 测试数据管理

### 测试账号
- 用户账号：`13812345678` / `123456`
- 商家账号：`13700000000` / `123456`
- 管理员账号：`admin` / `admin123`

### 数据隔离
- 每个测试用例独立
- 使用不同的测试数据
- 测试后清理数据

## 最佳实践

### 1. 测试用例编写
- 每个测试用例只测试一个功能点
- 使用清晰的测试描述
- 包含必要的前置条件
- 包含明确的断言验证
- 测试用例之间相互独立

### 2. 选择器使用
- 优先使用 data-testid
- 使用语义化的选择器
- 避免使用绝对路径
- 使用可见性检查

### 3. 等待处理
- 使用自动等待
- 避免硬编码等待
- 使用 waitForURL 等待页面跳转
- 使用 toBeVisible 等待元素显示

### 4. 错误处理
- 包含错误场景测试
- 验证错误提示信息
- 测试异常恢复流程

## 常见问题

### 1. 测试失败怎么办？
- 查看测试报告中的截图
- 查看测试日志
- 使用调试模式重新运行
- 检查测试数据是否正确

### 2. 测试超时怎么办？
- 增加超时时间
- 检查网络请求
- 检查页面加载
- 使用慢速模式调试

### 3. 如何在本地调试？
```bash
# 使用 UI 模式
npm run test:e2e:ui

# 使用调试模式
npm run test:e2e -- --debug

# 只运行单个测试
npm run test:e2e -- --grep "TC-AUTH-001"
```

### 4. 如何查看测试报告？
```bash
# 生成并打开 HTML 报告
npm run test:e2e:report
```

## 持续集成

### GitHub Actions 配置
测试已集成到 CI/CD 流程中，每次提交会自动运行 E2E 测试。

### Jenkins 配置
```groovy
pipeline {
    agent any
    stages {
        stage('E2E Tests') {
            steps {
                sh 'cd petshop-uniapp && npm install'
                sh 'cd petshop-uniapp && npx playwright install'
                sh 'cd petshop-uniapp && npm run test:e2e'
            }
            post {
                always {
                    junit 'test-results/junit.xml'
                    publishHTML 'E2E Test Report'
                }
            }
        }
    }
}
```

## 维护指南

### 定期更新
- 更新 Playwright 版本
- 更新浏览器版本
- 更新测试用例

### 测试用例维护
- 删除过时的测试用例
- 添加新功能的测试用例
- 修复失败的测试用例

### 性能优化
- 使用并行执行
- 减少不必要的等待
- 优化测试数据

## 联系方式

如有问题或建议，请联系开发团队。
