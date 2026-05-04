# Vue 前端测试框架完善规范

## Why
当前前端项目虽然已有 Vitest 和 Playwright 配置，但测试覆盖率不足，缺少关键业务逻辑和组件测试。需要完善测试体系，确保代码质量和功能稳定性。

## What Changes
- **增强测试配置**: 完善 Vitest 配置，支持更好的覆盖率和报告
- **添加单元测试**: 为工具函数、自定义 Hooks、Composables 编写测试
- **添加组件测试**: 为核心业务组件编写测试
- **添加 E2E 测试**: 为关键用户流程编写端到端测试
- **完善测试文档**: 编写测试策略、执行方法和维护指南
- **集成测试报告**: 配置完整的覆盖率报告

## Impact
- **Affected specs**: 所有现有模块
- **Affected code**:
  - petshop-vue/src/test/ - 测试工具和配置
  - petshop-vue/src/views/*/__tests__/ - 组件测试
  - petshop-vue/src/components/__tests__/ - 组件测试
  - petshop-vue/src/api/__tests__/ - API 测试
  - petshop-vue/src/utils/__tests__/ - 工具函数测试
  - petshop-vue/src/composables/__tests__/ - Composables 测试
  - petshop-vue/tests/e2e/ - E2E 测试

## ADDED Requirements

### Requirement: 测试环境配置
系统 SHALL 提供完整的测试环境：
- Vitest 配置（jest-dom 匹配器、覆盖率阈值）
- Vue Test Utils 配置
- Playwright E2E 配置
- 测试辅助工具（Mock 数据、测试工厂函数）
- 测试脚本配置（单个/批量/带覆盖率）

#### Scenario: 测试环境初始化
- **WHEN** 运行 `npm install`
- **THEN** 所有测试依赖安装成功
- **AND** 运行 `npm run test` 执行所有单元测试
- **AND** 运行 `npm run test:e2e` 执行所有 E2E 测试
- **AND** 运行 `npm run test:coverage` 生成覆盖率报告

### Requirement: 单元测试覆盖
系统 SHALL 提供单元测试覆盖：
- **工具函数测试** (src/utils/*): 覆盖率 > 90%
- **Composables/Hooks 测试**: 覆盖率 > 80%
- **API 模块测试**: 覆盖率 > 70%
- **Store (Pinia) 测试**: 覆盖率 > 80%

#### Scenario: 工具函数测试
- **WHEN** 编写 formatDate、validatePhone、calculateDiscount 等工具函数测试
- **THEN** 测试正常输入
- **AND** 测试边界情况（空值、极值、错误格式）
- **AND** 测试异常情况（抛出错误）

### Requirement: 组件测试覆盖
系统 SHALL 提供组件测试：
- **基础 UI 组件测试**: Button, Card, Table, Form, Input, Select, Modal
- **业务组件测试**: ProductTypeTag, ReviewCard, ImageGallery, VideoPlayer
- **布局组件测试**: UserLayout, MerchantLayout, AdminLayout

#### Scenario: Button 组件测试
- **WHEN** 测试 Button 组件
- **THEN** 测试不同类型（primary, secondary, danger）
- **AND** 测试不同尺寸（small, medium, large）
- **AND** 测试禁用状态
- **AND** 测试加载状态
- **AND** 测试点击事件

### Requirement: E2E 测试覆盖
系统 SHALL 提供 E2E 测试：
- **用户认证流程**: 登录、注册、登出
- **核心业务流程**: 商品浏览、预约服务、下单支付
- **商家管理流程**: 店铺管理、服务管理、订单处理
- **平台管理流程**: 用户管理、商家审核、数据统计

#### Scenario: 用户登录 E2E 测试
- **WHEN** 用户访问登录页面
- **THEN** 输入正确的用户名和密码
- **AND** 点击登录按钮
- **THEN** 成功跳转到首页
- **AND** 显示用户信息

### Requirement: 测试覆盖率报告
系统 SHALL 提供测试覆盖率报告：
- 使用 V8 作为覆盖率提供者
- 生成 HTML 覆盖率报告
- 显示行覆盖率、分支覆盖率、函数覆盖率
- 设置覆盖率阈值（整体 > 80%，核心逻辑 > 90%）
- 在 CI 中强制执行覆盖率要求

### Requirement: 测试文档
系统 SHALL 提供测试文档：
- 测试策略文档
- 测试执行指南
- 测试维护指南
- 测试最佳实践
- Mock 数据使用指南

## 测试框架对比

| 类型 | 框架 | 用途 |
|------|------|------|
| 单元测试 | Vitest | 测试工具函数、Composables、API 模块 |
| 组件测试 | Vitest + Vue Test Utils | 测试 Vue 组件 |
| E2E 测试 | Playwright | 测试完整用户流程 |

## 测试目录结构

```
petshop-vue/
├── src/
│   ├── test/
│   │   ├── utils/
│   │   │   ├── test-helpers.ts       # 测试辅助函数
│   │   │   ├── mock-data.ts         # Mock 数据
│   │   │   └── setup.ts             # 测试环境配置
│   │   └── mocks/
│   │       └── *.ts                 # Mock 模块
│   ├── utils/__tests__/
│   │   ├── format.test.ts
│   │   ├── validate.test.ts
│   │   └── calculate.test.ts
│   ├── composables/__tests__/
│   │   ├── useAsync.test.ts
│   │   ├── useForm.test.ts
│   │   ├── usePagination.test.ts
│   │   └── useSearch.test.ts
│   ├── stores/__tests__/
│   │   ├── user.test.ts
│   │   ├── merchant.test.ts
│   │   └── admin.test.ts
│   ├── api/__tests__/
│   │   ├── request.test.ts
│   │   └── *.test.ts
│   ├── components/
│   │   ├── ui/__tests__/
│   │   │   ├── Button.test.ts
│   │   │   ├── Card.test.ts
│   │   │   └── ...
│   │   └── business/__tests__/
│   │       ├── ProductTypeTag.test.ts
│   │       └── ...
│   └── views/
│       └── */__tests__/
│           └── *.test.ts
├── tests/
│   └── e2e/
│       ├── fixtures/
│       │   └── *.ts
│       ├── specs/
│       │   ├── auth.spec.ts
│       │   ├── user.spec.ts
│       │   ├── merchant.spec.ts
│       │   └── admin.spec.ts
│       └── playwright.config.ts
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

## 验收标准

1. ✅ 所有工具函数有单元测试
2. ✅ 所有 Composables/Hooks 有单元测试
3. ✅ 所有核心业务组件有组件测试
4. ✅ 关键用户流程有 E2E 测试
5. ✅ 测试覆盖率报告可生成
6. ✅ 测试覆盖率达标（> 80%）
7. ✅ 测试文档完整
8. ✅ 测试脚本可正常执行
