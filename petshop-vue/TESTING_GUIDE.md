# ERP 系统前端测试运行指南

## 前置要求

确保已安装所有依赖：
```bash
npm install
```

## 运行组件测试

### 运行所有组件测试
```bash
npm run test
```

### 运行特定模块测试
```bash
# 店铺管理模块
npm run test -- --run src/views/admin/erp/shop/**/index.test.ts

# 商品管控模块
npm run test -- --run src/views/admin/erp/product/**/index.test.ts

# 供应链管理模块
npm run test -- --run src/views/admin/erp/supply/**/index.test.ts

# 财务管理模块
npm run test -- --run src/views/admin/erp/finance/**/index.test.ts

# 库存管理模块
npm run test -- --run src/views/admin/erp/inventory/**/index.test.ts
```

### 运行单个测试文件
```bash
npm run test -- --run src/views/admin/erp/shop/audit/index.test.ts
```

### 生成测试覆盖率报告
```bash
npm run test:coverage
```

### 打开测试 UI 界面
```bash
npm run test:ui
```

## 运行 E2E 测试

### 运行所有 E2E 测试
```bash
npm run test:e2e
```

### 运行特定浏览器测试
```bash
# 仅运行 Chromium 测试
npm run test:e2e -- --project=chromium

# 仅运行 Firefox 测试
npm run test:e2e -- --project=firefox
```

### 运行特定测试文件
```bash
# 店铺审核测试
npm run test:e2e -- tests/e2e/erp/shop-audit.spec.ts

# 商品审核测试
npm run test:e2e -- tests/e2e/erp/product-audit.spec.ts

# 供应商管理测试
npm run test:e2e -- tests/e2e/erp/supplier.spec.ts

# 财务管理测试
npm run test:e2e -- tests/e2e/erp/finance.spec.ts

# 库存管理测试
npm run test:e2e -- tests/e2e/erp/inventory.spec.ts
```

### 打开测试 UI 界面
```bash
npm run test:e2e:ui
```

### 查看测试报告
```bash
npm run test:e2e:report
```

## 测试文件结构

```
petshop-vue/
├── src/
│   ├── test/erp/mocks/           # Mock 数据
│   │   ├── shop-mock.ts
│   │   ├── product-mock.ts
│   │   ├── supply-mock.ts
│   │   ├── finance-mock.ts
│   │   └── inventory-mock.ts
│   └── views/admin/erp/          # 组件测试
│       ├── shop/
│       │   ├── audit/index.test.ts
│       │   ├── qualification/index.test.ts
│       │   ├── level/index.test.ts
│       │   ├── violation/index.test.ts
│       │   └── closure/index.test.ts
│       ├── product/
│       │   ├── audit/index.test.ts
│       │   ├── category/index.test.ts
│       │   ├── quality/index.test.ts
│       │   └── price/index.test.ts
│       ├── supply/
│       │   ├── supplier/index.test.ts
│       │   ├── purchase/index.test.ts
│       │   ├── logistics/index.test.ts
│       │   └── cold-chain/index.test.ts
│       ├── finance/
│       │   ├── revenue/index.test.ts
│       │   ├── commission/index.test.ts
│       │   ├── deposit/index.test.ts
│       │   ├── refund/index.test.ts
│       │   └── statement/index.test.ts
│       └── inventory/
│           ├── summary/index.test.ts
│           ├── warning/index.test.ts
│           ├── transfer/index.test.ts
│           ├── slow-moving/index.test.ts
│           └── expiring/index.test.ts
├── tests/
│   └── e2e/erp/                  # E2E 测试
│       ├── erp-test-helpers.ts
│       ├── shop-audit.spec.ts
│       ├── product-audit.spec.ts
│       ├── supplier.spec.ts
│       ├── finance.spec.ts
│       ├── inventory.spec.ts
│       ├── shop-violation-closure.spec.ts
│       └── logistics-coldchain.spec.ts
├── vitest.config.ts              # Vitest 配置
├── playwright.config.ts          # Playwright 配置
└── TEST_REPORT.md                # 测试报告
```

## 测试统计

### 组件测试
- **测试文件数**: 23 个
- **测试用例数**: ~460 个
- **覆盖模块**: 5 个（店铺、商品、供应链、财务、库存）

### E2E 测试
- **测试文件数**: 8 个
- **测试场景数**: 82 个
- **支持浏览器**: Chromium, Firefox, WebKit

## 常见问题

### 1. 测试运行失败
如果遇到依赖缺失错误：
```bash
npm install
```

### 2. E2E 测试无法启动浏览器
安装 Playwright 浏览器：
```bash
npx playwright install
```

### 3. 测试覆盖率不生成
确保安装了 vitest 和覆盖率工具：
```bash
npm install --save-dev vitest @vitest/coverage-v8
```

## 最佳实践

### 1. 编写测试
- 使用描述性的测试名称
- 每个测试只验证一个功能点
- 使用 beforeEach 进行初始化
- 使用 Mock 数据隔离依赖

### 2. 组件测试
- 测试组件渲染
- 测试用户交互
- 测试 props 和 events
- 测试计算属性和方法

### 3. E2E 测试
- 测试完整用户流程
- 测试页面跳转
- 测试表单提交
- 测试数据展示

## CI/CD 集成示例

### GitHub Actions
```yaml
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
          node-version: '20'
      
      - name: Install dependencies
        run: npm install
      
      - name: Run component tests
        run: npm run test -- --run
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      
      - name: Run E2E tests
        run: npm run test:e2e
```

## 测试命令速查表

| 命令 | 说明 |
|------|------|
| `npm run test` | 运行所有组件测试 |
| `npm run test:ui` | 打开组件测试 UI |
| `npm run test:coverage` | 生成测试覆盖率报告 |
| `npm run test:e2e` | 运行所有 E2E 测试 |
| `npm run test:e2e:ui` | 打开 E2E 测试 UI |
| `npm run test:e2e:report` | 查看 E2E 测试报告 |

## 联系支持

如有测试相关问题，请参考：
- [Vitest 文档](https://vitest.dev/)
- [Playwright 文档](https://playwright.dev/)
- [Vue Test Utils 文档](https://test-utils.vuejs.org/)
