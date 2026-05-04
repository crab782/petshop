# 宠物服务平台测试文档

本文档集合包含了 petshop-vue 项目的完整测试指南，涵盖测试策略、执行方法、维护规范和最佳实践。

## 文档结构

| 文档 | 说明 |
|------|------|
| [TESTING_STRATEGY.md](./TESTING_STRATEGY.md) | 测试策略文档，定义测试目标、金字塔模型、覆盖率要求和通过标准 |
| [TESTING_GUIDE.md](./TESTING_GUIDE.md) | 测试执行指南，包含运行测试、调试和编写测试的详细说明 |
| [TESTING_MAINTENANCE.md](./TESTING_MAINTENANCE.md) | 测试维护指南，提供代码规范、Mock使用和数据管理规范 |
| [MOCK_USAGE.md](./MOCK_USAGE.md) | Mock使用指南，详细介绍各种Mock场景和技术方案 |
| [BEST_PRACTICES.md](./BEST_PRACTICES.md) | 最佳实践指南，总结测试命名、结构、断言等最佳实践 |

## 快速开始

### 运行所有测试

```powershell
# 单元测试和集成测试
npm test

# 带UI界面的测试
npm run test:ui

# 带覆盖率报告的测试
npm run test:coverage

# E2E测试
npm run test:e2e

# E2E测试（交互模式）
npm run test:e2e:ui
```

### 测试命令对照表

| 命令 | 说明 |
|------|------|
| `npm test` | 运行所有单元测试 |
| `npm run test:ui` | 运行测试并打开Vitest UI界面 |
| `npm run test:coverage` | 运行测试并生成覆盖率报告 |
| `npm run test:e2e` | 运行Playwright E2E测试 |
| `npm run test:e2e:ui` | 运行Playwright E2E测试（交互模式） |
| `npm run test:e2e:report` | 查看Playwright HTML报告 |
| `npm run type-check` | TypeScript类型检查 |

## 测试技术栈

| 类型 | 工具 | 版本 |
|------|------|------|
| 单元测试 | Vitest | 4.1.5 |
| 组件测试 | @vue/test-utils | 2.4.8 |
| E2E测试 | Playwright | 1.59.1 |
| 覆盖率 | @vitest/coverage-v8 | 4.1.5 |
| Mock环境 | happy-dom / jsdom | 20.9.0 / 29.0.2 |
| 状态管理测试 | @pinia/testing | 1.0.3 |

## 项目测试目录结构

```
petshop-vue/
├── src/
│   ├── components/__tests__/     # 组件单元测试
│   ├── composables/__tests__/    # 组合式函数测试
│   ├── utils/__tests__/          # 工具函数测试
│   └── views/**/__tests__/       # 页面视图测试
├── tests/
│   └── e2e/
│       ├── specs/                # E2E测试规范
│       │   ├── page-objects/     # 页面对象模型
│       │   ├── fixtures.ts       # 测试夹具
│       │   ├── auth.spec.ts     # 认证测试
│       │   ├── user.spec.ts      # 用户端测试
│       │   ├── merchant.spec.ts  # 商家端测试
│       │   └── admin.spec.ts     # 管理端测试
│       ├── erp/                  # ERP模块E2E测试
│       ├── pms/                  # PMS模块E2E测试
│       └── risk/                 # 风控模块E2E测试
├── vitest.config.ts              # 单元测试配置
├── vitest.component.config.ts    # 组件测试配置
└── playwright.config.ts          # E2E测试配置
```

## 测试数据

测试使用的默认账号：

| 角色 | 手机号 | 密码 |
|------|--------|------|
| 用户 | 13800138001 | user123456 |
| 商家 | 13800138002 | merchant123 |
| 平台管理员 | 13800138003 | admin123 |

## 持续集成

在CI环境中，测试将自动运行：

- 所有单元测试必须通过
- 覆盖率必须达到策略要求
- E2E测试在Chromium、Firefox和WebKit三浏览器中执行

## 常见问题

1. **测试运行缓慢**：尝试使用 `npm run test -- --parallel` 并行执行
2. **E2E测试超时**：检查开发服务器是否正常运行
3. **覆盖率不准确**：确保测试文件符合命名规范（.test.ts/.spec.ts）
4. **Mock不生效**：检查import路径是否正确引用mock模块

## 更多信息

- [Vitest官方文档](https://vitest.dev/)
- [Playwright官方文档](https://playwright.dev/)
- [Vue Test Utils官方文档](https://vue-test-utils.vuejs.org/)
