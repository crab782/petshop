# 性能测试和安全审计使用指南

**项目**: petshop-uniapp  
**版本**: 1.0  
**更新日期**: 2026-05-06

---

## 目录

1. [性能基准测试](#性能基准测试)
2. [安全审计](#安全审计)
3. [报告查看](#报告查看)
4. [持续集成](#持续集成)
5. [常见问题](#常见问题)

---

## 性能基准测试

### 快速开始

#### 1. 运行性能基准测试

```bash
# 运行 Playwright 性能基准测试
npm run perf:benchmark

# 或者使用完整命令
npx playwright test tests/performance/benchmark.ts
```

#### 2. 运行 Lighthouse 测试

```bash
# 确保开发服务器运行
npm run dev:h5

# 在另一个终端运行 Lighthouse
npm run perf:lighthouse
```

#### 3. 运行完整性能测试 (推荐)

```bash
# 使用 PowerShell 脚本运行完整测试
npm run perf:report
```

### 测试覆盖的页面

性能测试会自动测试以下页面:

| 页面 | 路径 | 测试项目 |
|------|------|---------|
| 首页 | `/` | 启动时间、加载速度、资源大小 |
| 商品列表 | `/pages/product/list` | 列表渲染、图片加载 |
| 商品详情 | `/pages/product/detail` | 详情加载、交互响应 |
| 购物车 | `/pages/cart/index` | 数据同步、计算性能 |
| 订单列表 | `/pages/order/list` | 数据加载、筛选性能 |
| 预约列表 | `/pages/appointment/list` | 表单交互、数据验证 |

### 性能指标说明

#### Core Web Vitals

| 指标 | 全称 | 目标值 | 说明 |
|------|------|--------|------|
| FCP | First Contentful Paint | < 1.8s | 首次内容绘制时间 |
| LCP | Largest Contentful Paint | < 2.5s | 最大内容绘制时间 |
| TTI | Time to Interactive | < 3.8s | 页面可交互时间 |
| TBT | Total Blocking Time | < 300ms | 总阻塞时间 |
| CLS | Cumulative Layout Shift | < 0.1 | 累积布局偏移 |

#### 启动性能

| 指标 | 说明 | 目标值 |
|------|------|--------|
| 冷启动 | 清除缓存后首次加载 | < 3s |
| 热启动 | 使用缓存再次加载 | < 1.5s |

#### 资源指标

| 指标 | 说明 | 目标值 |
|------|------|--------|
| 总资源大小 | 所有资源总和 | < 2MB |
| JavaScript | JS 文件大小 | < 500KB |
| 图片 | 图片资源大小 | < 1MB |
| 请求数 | HTTP 请求总数 | < 100 |

### 自定义测试配置

编辑 `tests/performance/lighthouse-config.json`:

```json
{
  "settings": {
    "emulatedFormFactor": "mobile",
    "throttling": {
      "rttMs": 150,
      "throughputKbps": 1638.4
    }
  }
}
```

### 性能预算

查看 `tests/performance/performance-budget.json` 了解性能预算配置。

---

## 安全审计

### 快速开始

#### 1. 运行安全审计

```bash
# 运行完整安全审计 (推荐)
npm run security:audit

# 或者使用 PowerShell 脚本
powershell -ExecutionPolicy Bypass -File scripts/security-audit.ps1
```

#### 2. 运行依赖扫描

```bash
# 扫描依赖漏洞
npm audit

# 自动修复
npm audit fix

# 强制修复 (可能破坏兼容性)
npm audit fix --force
```

#### 3. 查看安全检查清单

```bash
npm run security:checklist
```

### 审计内容

#### 代码安全扫描

- ✅ 敏感信息泄露 (密码、密钥、Token)
- ✅ SQL 注入风险
- ✅ XSS 注入风险
- ✅ 硬编码 URL
- ✅ console.log 残留
- ✅ 调试代码

#### 依赖安全扫描

- ✅ npm 包漏洞
- ✅ 许可证合规性
- ✅ 依赖版本更新
- ✅ 废弃的包

#### 配置安全扫描

- ✅ 环境变量配置
- ✅ CORS 配置
- ✅ HTTPS 配置
- ✅ 权限配置

### 审计报告

审计完成后，报告保存在:

```
reports/security/
├── security-audit-summary.md    # 摘要报告
├── npm-audit-report.txt         # npm audit 原文
├── npm-audit.json               # npm audit JSON
├── code-security-report.txt     # 代码扫描报告
├── snyk-test-report.txt         # Snyk 测试报告 (如有)
└── license-report.txt           # 许可证报告 (如有)
```

### 修复安全问题

#### 高危漏洞修复

```bash
# 1. 查看漏洞详情
npm audit

# 2. 自动修复
npm audit fix

# 3. 手动修复 (如需要)
npm install <package>@<safe-version>

# 4. 验证修复
npm audit
```

#### 代码安全问题修复

参考 `tests/security/security-checklist.md` 中的检查项进行修复。

---

## 报告查看

### 性能报告

#### 查看 Lighthouse 报告

```bash
# 打开最新的 Lighthouse HTML 报告
start tests/performance/reports/lighthouse-report-*.html
```

#### 查看性能基准报告

```bash
# 查看汇总报告
cat docs/PERFORMANCE_BENCHMARK_REPORT.md
```

### 安全报告

#### 查看安全审计摘要

```bash
# 查看 Markdown 报告
cat reports/security/security-audit-summary.md

# 或在浏览器中打开
start reports/security/security-audit-summary.md
```

#### 查看 npm audit 详情

```bash
# 查看文本报告
cat reports/security/npm-audit-report.txt

# 查看 JSON 报告 (使用 jq)
cat reports/security/npm-audit.json | jq '.vulnerabilities'
```

---

## 持续集成

### GitHub Actions 配置

创建 `.github/workflows/performance-security.yml`:

```yaml
name: Performance and Security

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  performance:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build application
        run: npm run build:h5
      
      - name: Run performance tests
        run: npm run perf:benchmark
      
      - name: Upload performance report
        uses: actions/upload-artifact@v3
        with:
          name: performance-report
          path: tests/performance/reports/

  security:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run security audit
        run: npm run security:audit
      
      - name: Upload security report
        uses: actions/upload-artifact@v3
        with:
          name: security-report
          path: reports/security/
```

### 性能预算检查

在 CI 中集成性能预算检查:

```yaml
- name: Check performance budget
  run: |
    npm install -g lhci-cli
    lhci autorun --config=./tests/performance/lighthouse-config.json
```

### 安全门禁

在 PR 中设置安全门禁:

```yaml
- name: Security Gate
  run: |
    npm audit --audit-level=high
    if [ $? -ne 0 ]; then
      echo "发现高危漏洞，请修复后重新提交"
      exit 1
    fi
```

---

## 常见问题

### 性能测试相关

#### Q: 性能测试结果不稳定怎么办？

**A**: 性能测试受多种因素影响，建议:
1. 运行多次测试取平均值 (默认 3 次)
2. 在相同网络环境下测试
3. 关闭其他占用资源的程序
4. 使用相同的测试设备

#### Q: 如何提高 Lighthouse 得分？

**A**: 参考报告中的"优化建议"部分，常见问题:
1. 优化图片大小 (使用 WebP 格式)
2. 减少 JavaScript 体积 (代码分割)
3. 启用缓存策略
4. 减少第三方脚本

#### Q: 本地测试结果与生产环境差异大？

**A**: 这是正常的，因为:
1. 网络条件不同
2. 服务器响应时间不同
3. CDN 加速效果
4. 建议在生产环境也进行测试

### 安全审计相关

#### Q: npm audit 报告很多漏洞怎么办？

**A**: 按优先级处理:
1. 先修复 Critical 和 High 级别
2. 使用 `npm audit fix` 自动修复
3. 对于无法自动修复的，手动升级
4. 评估实际影响，有些可能用不到

#### Q: 如何判断漏洞是否影响项目？

**A**: 检查以下几点:
1. 漏洞影响的包是否在使用
2. 漏洞触发的代码路径是否存在
3. 是否有缓解措施
4. 参考 Snyk 的详细分析

#### Q: 安全审计通过但仍有问题？

**A**: 自动化审计有局限:
1. 业务逻辑漏洞无法检测
2. 配置问题需要人工审查
3. 建议结合人工代码审查
4. 定期进行渗透测试

### 工具使用相关

#### Q: Playwright 测试失败？

**A**: 检查以下配置:
```bash
# 安装 Playwright 浏览器
npx playwright install

# 安装系统依赖 (Linux)
npx playwright install-deps
```

#### Q: Lighthouse 无法连接？

**A**: 确保:
1. 开发服务器已启动 (`npm run dev:h5`)
2. 端口正确 (默认 5173)
3. 防火墙未阻止
4. Chrome/Chromium 已安装

#### Q: 安全审计脚本无法运行？

**A**: PowerShell 执行策略问题:
```bash
# 临时允许执行
powershell -ExecutionPolicy Bypass -File script.ps1

# 或永久允许 (需要管理员权限)
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

## 最佳实践

### 性能优化

1. **定期测试**: 每周运行一次性能测试
2. **设置预算**: 在 CI 中设置性能预算门禁
3. **监控趋势**: 关注性能趋势而非单次数值
4. **真实环境**: 在真实设备上测试

### 安全加固

1. **定期审计**: 每月运行一次安全审计
2. **及时更新**: 每周检查依赖更新
3. **代码审查**: 将安全检查纳入代码审查
4. **持续培训**: 定期进行安全培训

### 报告管理

1. **保存历史**: 归档每次测试报告
2. **对比分析**: 与历史数据对比
3. **问题跟踪**: 建立问题跟踪机制
4. **持续改进**: 根据报告持续优化

---

## 相关文档

- [性能基准测试报告](../../docs/PERFORMANCE_BENCHMARK_REPORT.md)
- [安全审计报告](../../docs/SECURITY_AUDIT_REPORT.md)
- [安全检查清单](./tests/security/security-checklist.md)
- [安全政策](./SECURITY.md)

---

## 联系方式

**技术支持**: dev@pet-service.com  
**安全报告**: security@pet-service.com  

---

**文档版本**: 1.0  
**最后更新**: 2026-05-06  
**维护团队**: 开发团队
