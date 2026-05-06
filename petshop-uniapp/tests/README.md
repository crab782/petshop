# 宠物服务平台移动端 - 测试文档

## 目录

1. [测试概述](#测试概述)
2. [测试环境](#测试环境)
3. [单元测试](#单元测试)
4. [组件测试](#组件测试)
5. [E2E 测试](#e2e-测试)
6. [真机测试](#真机测试)
7. [测试报告](#测试报告)

## 测试概述

### 测试目标
- 确保核心功能的正确性和稳定性
- 提高代码质量和可维护性
- 降低回归测试成本
- 提升用户体验

### 测试策略
- **单元测试**: 覆盖工具函数、API 模块、Stores 等
- **组件测试**: 覆盖基础 UI 组件和业务组件
- **E2E 测试**: 覆盖关键用户流程
- **真机测试**: 在真实设备上验证性能和兼容性

### 测试覆盖率目标
- 行覆盖率：80%+
- 函数覆盖率：80%+
- 分支覆盖率：80%+
- 语句覆盖率：80%+

## 测试环境

### 开发环境
```bash
Node.js: >= 18.0.0
npm: >= 9.0.0
```

### 测试框架
- **单元测试**: Vitest 1.6.0
- **组件测试**: @vue/test-utils 2.4.6
- **E2E 测试**: Playwright 1.44.0
- **Mock 环境**: happy-dom 14.12.0

### 浏览器支持
- Chrome (最新版)
- Firefox (最新版)
- Safari (最新版)
- Mobile Chrome (Pixel 5)
- Mobile Safari (iPhone 12)

## 单元测试

### 测试文件位置
```
tests/unit/
├── utils/
│   ├── storage.test.ts      # 存储工具测试
│   ├── request.test.ts      # 请求工具测试
│   └── utils.test.ts        # 通用工具函数测试
└── stores/
    └── user.test.ts         # 用户状态测试
```

### 运行单元测试
```bash
# 运行所有单元测试
npm run test

# 运行并生成覆盖率报告
npm run test:coverage

# 运行 UI 模式
npm run test:ui

# 运行单次测试
npm run test:run
```

### 测试用例

#### storage.ts 测试
- ✅ setStorage - 设置字符串值
- ✅ setStorage - 设置对象值
- ✅ setStorage - 错误处理
- ✅ getStorage - 获取值
- ✅ getStorage - 空值处理
- ✅ getStorage - 获取对象
- ✅ removeStorage - 删除值
- ✅ clearStorage - 清空存储
- ✅ getStorageInfo - 获取存储信息

#### request.ts 测试
- ✅ GET 请求成功处理
- ✅ 401 错误和 token 刷新
- ✅ 网络错误处理
- ✅ 超时错误处理
- ✅ Loading 状态显示
- ✅ Authorization 头处理
- ✅ HTTP 方法辅助函数

#### utils.ts 测试
- ✅ formatDate - 日期格式化
- ✅ formatMoney - 金额格式化
- ✅ formatPhone - 手机号脱敏
- ✅ validatePhone - 手机号验证
- ✅ validateIdCard - 身份证验证
- ✅ validateEmail - 邮箱验证
- ✅ debounce - 防抖函数
- ✅ throttle - 节流函数
- ✅ deepClone - 深拷贝
- ✅ generateRandomId - 随机 ID 生成
- ✅ sleep - 睡眠函数

#### user store 测试
- ✅ 初始状态
- ✅ setToken - 设置 token
- ✅ setUserInfo - 设置用户信息
- ✅ logout - 登出
- ✅ checkLogin - 检查登录状态
- ✅ isLoggedIn 计算属性

## 组件测试

### 测试文件位置
```
tests/unit/components/
├── Button.test.ts           # 按钮组件测试
├── Card.test.ts             # 卡片组件测试
└── VirtualList.test.ts      # 虚拟列表组件测试
```

### 运行组件测试
```bash
# 运行组件测试
npm run test -- tests/unit/components

# 运行特定组件测试
npm run test -- tests/unit/components/Button.test.ts
```

### 测试用例

#### Button.vue 测试
- ✅ 渲染按钮文本
- ✅ 不同按钮类型
- ✅ 不同按钮尺寸
- ✅ 朴素按钮
- ✅ 圆角按钮
- ✅ 方形按钮
- ✅ 禁用状态
- ✅ 加载状态
- ✅ 点击事件
- ✅ 禁用时阻止点击
- ✅ 加载时阻止点击
- ✅ 图标显示
- ✅ 自定义颜色
- ✅ 块级按钮

#### Card.vue 测试
- ✅ 默认渲染
- ✅ 标题显示
- ✅ 副标题显示
- ✅ 阴影效果
- ✅ 自定义 header 插槽
- ✅ 自定义 footer 插槽
- ✅ 插槽优先级
- ✅ 条件渲染

#### VirtualList.vue 测试
- ✅ 基础渲染
- ✅ 可见项渲染
- ✅ 自定义 key 字段
- ✅ 自定义高度
- ✅ 加载更多事件
- ✅ 加载状态
- ✅ 无更多数据
- ✅ 自定义插槽
- ✅ 滚动事件
- ✅ 触底事件
- ✅ 暴露方法

## E2E 测试

### 测试文件位置
```
tests/e2e/
├── login.spec.ts                  # 登录流程测试
├── product-order.spec.ts          # 商品浏览和下单测试
└── appointment-merchant.spec.ts   # 预约和商家测试
```

### 运行 E2E 测试
```bash
# 运行所有 E2E 测试
npm run test:e2e

# 运行 UI 模式
npm run test:e2e:ui

# 查看测试报告
npm run test:e2e:report
```

### 测试用例

#### 登录流程 (login.spec.ts)
- ✅ 访问登录页面
- ✅ 导航到登录页
- ✅ 显示登录表单
- ✅ 输入手机号和密码
- ✅ 提交登录表单
- ✅ 错误提示
- ✅ 切换到注册页
- ✅ 记住登录状态

#### 商品浏览和下单 (product-order.spec.ts)
- ✅ 访问首页
- ✅ 浏览商品分类
- ✅ 查看商品列表
- ✅ 搜索商品
- ✅ 查看商品详情
- ✅ 加入购物车
- ✅ 立即购买
- ✅ 查看购物车
- ✅ 修改商品数量
- ✅ 删除商品
- ✅ 选择收货地址
- ✅ 选择支付方式
- ✅ 提交订单
- ✅ 查看订单列表
- ✅ 查看订单详情

#### 预约和商家流程 (appointment-merchant.spec.ts)
- ✅ 访问预约页面
- ✅ 选择服务类型
- ✅ 选择预约时间
- ✅ 选择门店
- ✅ 选择服务人员
- ✅ 选择宠物
- ✅ 填写备注
- ✅ 提交预约
- ✅ 查看预约记录
- ✅ 查看预约详情
- ✅ 取消预约
- ✅ 修改预约
- ✅ 商家登录
- ✅ 查看待处理订单
- ✅ 接单
- ✅ 拒单
- ✅ 查看订单详情
- ✅ 更新订单状态
- ✅ 查看统计数据
- ✅ 管理商品
- ✅ 添加商品

## 真机测试

### 测试设备

#### iOS 设备
- iPhone 12 Pro (iOS 15.0+)
- iPhone 13 (iOS 15.0+)
- iPad Air (iPadOS 15.0+)

#### Android 设备
- Huawei P40 (Android 10+)
- Xiaomi 11 (Android 11+)
- OPPO Find X3 (Android 11+)
- vivo X60 (Android 11+)

### 真机测试项目

#### 功能测试
- [ ] 用户登录/注册
- [ ] 商品浏览
- [ ] 购物车操作
- [ ] 订单流程
- [ ] 预约服务
- [ ] 支付流程
- [ ] 消息通知

#### 性能测试
- [ ] 首屏加载时间 (< 3s)
- [ ] 页面切换流畅度
- [ ] 列表滚动性能
- [ ] 图片加载速度
- [ ] 内存占用

#### 兼容性测试
- [ ] 不同屏幕尺寸适配
- [ ] 不同系统版本兼容
- [ ] 不同浏览器内核
- [ ] 深色模式适配
- [ ] 横竖屏切换

#### 网络测试
- [ ] WiFi 环境
- [ ] 4G/5G 网络
- [ ] 弱网环境
- [ ] 网络切换

### 真机测试工具
- **iOS**: Xcode Instruments, Safari Web Inspector
- **Android**: Chrome DevTools, ADB
- **跨平台**: vConsole, Eruda

## 测试报告

### 生成测试报告

#### 单元测试报告
```bash
# 生成 HTML 覆盖率报告
npm run test:coverage

# 查看报告
open coverage/index.html
```

#### E2E 测试报告
```bash
# 生成 HTML 测试报告
npm run test:e2e

# 查看报告
npm run test:e2e:report
```

### 报告内容

#### 单元测试报告
- 测试文件列表
- 测试用例通过率
- 代码覆盖率统计
  - 行覆盖率
  - 函数覆盖率
  - 分支覆盖率
  - 语句覆盖率
- 未覆盖文件列表

#### E2E 测试报告
- 测试套件执行结果
- 测试用例详细结果
- 失败用例截图
- 失败用例视频
- 性能指标

### 报告示例

```
测试套件：tests/unit/utils/storage.test.ts
状态：✅ 通过
测试用例：9
通过：9
失败：0
跳过：0
覆盖率：
  - 行：95.2%
  - 函数：100%
  - 分支：90.0%
  - 语句：94.7%
```

## 持续集成

### CI/CD 配置
```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run unit tests
        run: npm run test:coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
      
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Upload test results
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## 最佳实践

### 编写测试
1. **命名规范**: 使用描述性的测试名称
2. **AAA 模式**: Arrange(准备) -> Act(执行) -> Assert(断言)
3. **独立性**: 每个测试用例应该独立运行
4. **可重复性**: 测试结果应该一致
5. **简洁性**: 保持测试代码简洁

### Mock 数据
1. 使用 vi.fn() 创建 mock 函数
2. 使用 vi.spyOn() 监控系统 API
3. 使用 beforeEach 清理 mock
4. 避免过度 mock

### 测试维护
1. 及时更新测试用例
2. 删除过时的测试
3. 重构重复的测试代码
4. 保持测试文档更新

## 常见问题

### Q: 如何处理异步测试？
```typescript
test('should handle async operation', async () => {
  const result = await asyncFunction()
  expect(result).toBe(expected)
})
```

### Q: 如何测试定时器？
```typescript
test('should use fake timers', () => {
  vi.useFakeTimers()
  
  // 测试代码
  
  vi.advanceTimersByTime(1000)
  
  vi.useRealTimers()
})
```

### Q: 如何调试 E2E 测试？
```bash
# 使用 UI 模式
npm run test:e2e:ui

# 单步调试
npx playwright test --debug
```

## 联系方式

如有测试相关问题，请联系开发团队。
