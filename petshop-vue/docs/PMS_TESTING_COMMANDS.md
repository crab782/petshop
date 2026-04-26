# PMS 测试快速参考

## 快速开始

### 安装依赖
```powershell
npm install
```

### 运行测试
```powershell
# 单元测试
npm run test

# E2E 测试
npm run test:e2e
```

---

## 单元测试命令

### 基本命令
```powershell
# 运行所有单元测试
npm run test

# 运行特定测试文件
npm run test service-items.test.ts
npm run test appointments.test.ts
npm run test technicians.test.ts
npm run test pms-analysis.test.ts

# 运行匹配模式的测试
npm run test -- --run --reporter=verbose
```

### UI 模式（推荐开发使用）
```powershell
# 打开测试 UI 界面
npm run test:ui

# UI 模式运行特定测试
npm run test:ui -- service-items.test.ts
```

### 覆盖率
```powershell
# 生成覆盖率报告
npm run test:coverage

# 查看覆盖率报告（HTML）
# 打开 coverage/index.html
```

### 监听模式
```powershell
# 文件变化时自动重新运行
npm run test -- --watch

# 监听特定文件
npm run test -- --watch service-items.test.ts
```

### 调试
```powershell
# 单个测试文件
npm run test -- --run --reporter=verbose service-items.test.ts

# 使用测试名称过滤
npm run test -- --run -t "should render correctly"
```

---

## E2E 测试命令

### 基本命令
```powershell
# 运行所有 E2E 测试
npm run test:e2e

# 运行特定测试文件
npm run test:e2e tests/e2e/pms/service-items.spec.ts
npm run test:e2e tests/e2e/pms/appointments.spec.ts
```

### UI 模式（推荐开发使用）
```powershell
# 打开 Playwright UI
npm run test:e2e:ui

# 在 UI 中运行特定测试
npm run test:e2e:ui -- service-items.spec.ts
```

### 查看报告
```powershell
# 打开 HTML 测试报告
npm run test:e2e:report
```

### 浏览器选项
```powershell
# 在 Chromium 中运行
npm run test:e2e -- --project chromium

# 在 Firefox 中运行
npm run test:e2e -- --project firefox

# 在 WebKit 中运行
npm run test:e2e -- --project webkit

# 在所有浏览器中运行
npm run test:e2e
```

### 调试模式
```powershell
# 有头模式（显示浏览器）
npm run test:e2e -- --headed

# 调试模式（逐行执行）
npm run test:e2e -- --debug

# 单个测试文件调试
npm run test:e2e -- --debug tests/e2e/pms/service-items.spec.ts
```

### 录制测试
```powershell
# 录制新的 E2E 测试
npx playwright codegen http://localhost:5173

# 录制并生成测试文件
npx playwright codegen --test http://localhost:5173
```

---

## 测试特定模块

### 服务项目管理
```powershell
# 单元测试
npm run test service-items.test.ts

# E2E 测试
npm run test:e2e tests/e2e/pms/service-items.spec.ts
```

### 预约管理
```powershell
# 单元测试
npm run test appointments.test.ts

# E2E 测试
npm run test:e2e tests/e2e/pms/appointments.spec.ts
```

### 技师管理
```powershell
# 单元测试
npm run test technicians.test.ts
```

### 数据分析
```powershell
# 单元测试
npm run test pms-analysis.test.ts
```

---

## 常用测试模式

### 开发模式
```powershell
# 1. 打开测试 UI（单元测试）
npm run test:ui

# 2. 打开 Playwright UI（E2E 测试）
npm run test:e2e:ui

# 3. 启动开发服务器
npm run dev
```

### CI 模式
```powershell
# 运行所有测试（无头模式）
npm run test -- --run
npm run test:e2e

# 生成覆盖率报告
npm run test:coverage
```

### 调试模式
```powershell
# 1. 单元测试调试
npm run test:ui

# 2. E2E 测试调试
npm run test:e2e -- --debug

# 3. 浏览器调试
npm run test:e2e -- --headed
```

---

## 测试文件位置

### 单元测试
```
petshop-vue/src/views/merchant/pms/
├── service-items/
│   └── index.test.ts
├── appointments/
│   └── index.test.ts
├── technicians/
│   └── index.test.ts
└── analysis/
    └── index.test.ts
```

### E2E 测试
```
petshop-vue/tests/e2e/pms/
├── service-items.spec.ts
└── appointments.spec.ts
```

### 测试报告
```
petshop-vue/
├── coverage/          # 单元测试覆盖率报告
├── playwright-report/ # E2E 测试报告
└── test-results/      # E2E 测试结果
```

---

## 故障排除

### 常见问题

**问题 1**: `Cannot find module '@vue/test-utils'`
```powershell
# 解决：安装依赖
npm install
```

**问题 2**: `Cannot find module 'vue'`
```powershell
# 解决：重新安装依赖
npm install
```

**问题 3**: 测试超时
```powershell
# 解决：增加超时时间
npm run test -- --test-timeout=30000
```

**问题 4**: E2E 测试无法连接服务器
```powershell
# 解决：手动启动开发服务器
npm run dev

# 然后在另一个终端运行测试
npm run test:e2e
```

### 查看日志
```powershell
# 详细输出
npm run test -- --reporter=verbose

# E2E 详细输出
npm run test:e2e -- --reporter=list
```

### 清理缓存
```powershell
# 清理 Vitest 缓存
npx vitest clean

# 清理 Playwright 缓存
npx playwright clean
```

---

## 性能优化

### 加速测试
```powershell
# 并行运行测试
npm run test -- --parallel

# 只运行失败测试
npm run test -- --bail

# 跳过类型检查
npm run test -- --typecheck=false
```

### 增量测试
```powershell
# 只测试变更文件
npm run test -- --changed

# 测试上次提交以来的变更
npm run test -- --changed=main
```

---

## 最佳实践

### 编写测试
1. 使用有意义的测试名称
2. 每个测试只测试一个行为
3. 使用 beforeEach 清理状态
4. Mock 外部依赖
5. 测试边界情况

### 运行测试
1. 开发时使用 UI 模式
2. 提交前运行所有测试
3. CI 中使用无头模式
4. 定期查看覆盖率报告

### 调试测试
1. 使用 UI 模式查看测试详情
2. 使用 console.log 输出调试信息
3. 使用 debugger 断点
4. 使用 Playwright 的 --debug 模式

---

## 相关文档

- [完整测试指南](./PMS_TESTING_GUIDE.md)
- [测试总结](./PMS_TESTING_SUMMARY.md)
- [Vitest 文档](https://vitest.dev/)
- [Playwright 文档](https://playwright.dev/)
- [@vue/test-utils 文档](https://test-utils.vuejs.org/)

---

## 快速参考表

| 命令 | 描述 | 使用场景 |
|------|------|----------|
| `npm run test` | 运行所有单元测试 | 日常开发 |
| `npm run test:ui` | UI 模式运行单元测试 | 开发调试 |
| `npm run test:coverage` | 生成覆盖率报告 | 代码审查 |
| `npm run test:e2e` | 运行所有 E2E 测试 | 发布前验证 |
| `npm run test:e2e:ui` | UI 模式运行 E2E 测试 | E2E 调试 |
| `npm run test:e2e:report` | 查看 E2E 测试报告 | 结果分析 |
| `npm run test:e2e -- --debug` | 调试模式运行 E2E | 问题排查 |
| `npm run test:e2e -- --headed` | 有头模式运行 E2E | 可视化测试 |

---

**最后更新**: 2026-01-26
