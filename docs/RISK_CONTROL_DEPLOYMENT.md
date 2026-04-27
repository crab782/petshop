# 内容与交易风控模块 - 部署指南

## 一、环境要求

### 1.1 后端环境
- Java 17+
- Maven 3.6+
- MySQL 8.0+
- Redis 6.0+（可选，用于刷单识别高性能计数）

### 1.2 前端环境
- Node.js 18+
- npm 9+
- Vue 3.5+

### 1.3 数据库
- 字符集：utf8mb4
- 排序规则：utf8mb4_unicode_ci

## 二、数据库迁移

### 2.1 执行迁移脚本

按顺序执行以下 SQL 脚本：

```bash
# 1. 基础风控系统表（20 张表）
mysql -u root -p petshop < migrations/platform-risk-control-system.sql

# 2. 风控增强表（7 张表）
mysql -u root -p petshop < migrations/V20260426__create_risk_control_enhancements.sql
```

### 2.2 验证迁移

```sql
-- 检查表是否创建成功
SHOW TABLES LIKE 'risk_%';

-- 应该看到以下表：
-- risk_sensitive_word
-- risk_content_audit
-- risk_content_report
-- risk_audit_log
-- risk_transaction_record
-- risk_brush_order_detection
-- risk_malicious_order
-- risk_transaction_warning
-- risk_image_audit
-- risk_image_blacklist
-- risk_price_baseline
-- risk_price_monitor
-- risk_rule_config
-- risk_rule_hit_log
-- risk_brush_user
-- ... 等共 27 张表
```

### 2.3 初始化数据

数据库迁移脚本已自动插入：
- 敏感词：50+ 条（政治、色情、暴力、诈骗等类别）
- 价格基准：8 条（活体宠物、宠物食品、宠物用品）
- 风控规则：9 条（敏感词、价格监控、刷单识别）

## 三、后端配置

### 3.1 配置文件

编辑 `src/main/resources/application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/petshop?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: your_password
  
  redis:
    host: localhost
    port: 6379
    password: 
    database: 0

# 风控配置
risk-control:
  enabled: true
  # 敏感词检测
  sensitive-word:
    enabled: true
    cache-enabled: true
  # 图片审核
  image-audit:
    enabled: true
    ai-service: aliyun  # aliyun/baidu/tencent
    aliyun:
      access-key-id: your_access_key_id
      access-key-secret: your_access_key_secret
  # 刷单识别
  brush-order:
    enabled: true
    redis-enabled: true
    ip-threshold: 5  # 同一 IP 账号数阈值
    device-threshold: 3  # 同一设备账号数阈值
    frequency-threshold: 10  # 下单频率阈值（次/5 分钟）
  # 价格监控
  price-monitor:
    enabled: true
    low-price-threshold: 0.5  # 低于基准价 50%
    high-price-threshold: 3.0  # 高于基准价 200%
    auto-block-critical: true  # 自动拦截危急级别
```

### 3.2 添加依赖

确认 `pom.xml` 包含以下依赖：

```xml
<!-- MyBatis Plus -->
<dependency>
    <groupId>com.baomidou</groupId>
    <artifactId>mybatis-plus-boot-starter</artifactId>
    <version>3.5.5</version>
</dependency>

<!-- Redis -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis</artifactId>
</dependency>

<!-- Apache POI (Excel 导出) -->
<dependency>
    <groupId>org.apache.poi</groupId>
    <artifactId>poi-ooxml</artifactId>
    <version>5.2.3</version>
</dependency>

<!-- Spring Security (权限控制) -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
```

### 3.3 编译和运行

```bash
# 编译
mvn clean compile

# 打包
mvn clean package -DskipTests

# 运行
mvn spring-boot:run
```

## 四、前端配置

### 4.1 环境变量

编辑 `petshop-vue/.env.development`：

```bash
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_TITLE=宠物服务平台
```

编辑 `petshop-vue/.env.production`：

```bash
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://api.pet-service.com
VITE_APP_TITLE=宠物服务平台
```

### 4.2 安装依赖

```bash
cd petshop-vue
npm install
```

### 4.3 开发和构建

```bash
# 开发环境
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

### 4.4 路由配置

编辑 `petshop-vue/src/router/index.ts`，添加风控管理路由：

```typescript
{
  path: '/risk-control',
  name: 'RiskControl',
  component: () => import('@/views/risk-control/dashboard/index.vue'),
  meta: { 
    title: '风控管理',
    requiresAuth: true,
    roles: ['ADMIN']
  },
  children: [
    {
      path: 'dashboard',
      name: 'RiskDashboard',
      component: () => import('@/views/risk-control/dashboard/index.vue'),
      meta: { title: '风控仪表板' }
    },
    {
      path: 'sensitive-words',
      name: 'SensitiveWords',
      component: () => import('@/views/risk-control/sensitive-words/index.vue'),
      meta: { title: '敏感词管理' }
    },
    {
      path: 'image-audits',
      name: 'ImageAudits',
      component: () => import('@/views/risk-control/image-audits/index.vue'),
      meta: { title: '图片审核' }
    },
    {
      path: 'brush-orders',
      name: 'BrushOrders',
      component: () => import('@/views/risk-control/brush-orders/index.vue'),
      meta: { title: '刷单监控' }
    },
    {
      path: 'price-monitors',
      name: 'PriceMonitors',
      component: () => import('@/views/risk-control/price-monitors/index.vue'),
      meta: { title: '价格监控' }
    },
    {
      path: 'rules',
      name: 'RiskRules',
      component: () => import('@/views/risk-control/rules/index.vue'),
      meta: { title: '风控规则' }
    },
    {
      path: 'audit-logs',
      name: 'AuditLogs',
      component: () => import('@/views/risk-control/audit-logs/index.vue'),
      meta: { title: '审计日志' }
    }
  ]
}
```

## 五、功能验证

### 5.1 敏感词过滤测试

```bash
# 访问敏感词管理页面
http://localhost:5173/risk-control/sensitive-words

# 验证点：
1. 敏感词列表显示正常
2. 可以添加新的敏感词
3. 可以编辑和删除敏感词
4. 可以批量导入/导出
```

### 5.2 图片审核测试

```bash
# 访问图片审核页面
http://localhost:5173/risk-control/image-audits

# 验证点：
1. 图片审核列表显示正常
2. 图片预览功能正常
3. 人工复审功能正常
4. 黑名单管理功能正常
```

### 5.3 刷单识别测试

```bash
# 访问刷单监控页面
http://localhost:5173/risk-control/brush-orders

# 验证点：
1. 刷单记录列表显示正常
2. 风险等级标签显示正确
3. 确认刷单、标记误报功能正常
4. 统计图表显示正常
```

### 5.4 价格监控测试

```bash
# 访问价格监控页面
http://localhost:5173/risk-control/price-monitors

# 验证点：
1. 价格监控列表显示正常
2. 异常价格详情显示正确
3. 1 元秒杀特殊标记显示
4. 处理操作功能正常
```

### 5.5 风控规则测试

```bash
# 访问风控规则页面
http://localhost:5173/risk-control/rules

# 验证点：
1. 规则列表显示正常
2. 可以创建和编辑规则
3. 规则表达式配置正常
4. 启用/禁用规则功能正常
```

### 5.6 审计日志测试

```bash
# 访问审计日志页面
http://localhost:5173/risk-control/audit-logs

# 验证点：
1. 日志列表显示正常
2. 多维度筛选功能正常
3. 日志导出功能正常
4. 统计图表显示正常
```

## 六、常见问题

### 6.1 数据库迁移失败

**问题**：执行 SQL 脚本时报错

**解决方案**：
1. 检查 MySQL 版本是否>=8.0
2. 检查数据库字符集是否为 utf8mb4
3. 检查是否有足够的权限

### 6.2 Redis 连接失败

**问题**：后端启动时报 Redis 连接错误

**解决方案**：
1. 检查 Redis 服务是否启动
2. 检查配置文件中的 Redis 连接信息
3. 如果不需要 Redis 功能，可以设置 `risk-control.brush-order.redis-enabled: false`

### 6.3 前端页面空白

**问题**：访问风控页面时显示空白

**解决方案**：
1. 检查路由配置是否正确
2. 检查浏览器控制台是否有错误信息
3. 检查 API 接口是否可访问
4. 确认前端 API 模块路径正确

### 6.4 敏感词检测不生效

**问题**：发布内容时敏感词未被过滤

**解决方案**：
1. 检查 `risk-control.sensitive-word.enabled` 是否为 true
2. 检查敏感词库是否有数据
3. 检查是否需要手动刷新敏感词缓存

### 6.5 图片审核失败

**问题**：图片上传后未触发审核

**解决方案**：
1. 检查 `risk-control.image-audit.enabled` 是否为 true
2. 如果使用第三方 AI 服务，检查配置是否正确
3. 检查网络连接是否正常

## 七、性能优化建议

### 7.1 数据库优化
- 为所有查询字段添加索引
- 定期清理过期日志（建议保留 2 年）
- 使用读写分离（如果数据量大）

### 7.2 缓存优化
- 敏感词库使用 Redis 缓存
- 价格基准数据使用本地缓存
- 规则配置使用内存缓存

### 7.3 应用优化
- 使用连接池（HikariCP）
- 调整 JVM 参数
- 启用 GZIP 压缩

## 八、监控和告警

### 8.1 监控指标
- API 接口响应时间
- 风控规则命中率
- 异常事件数量
- 系统资源使用率

### 8.2 告警配置
- 危急级别风险事件发生
- 风控规则大量命中
- 系统异常错误
- 性能指标超标

## 九、安全建议

### 9.1 权限控制
- 只有 ADMIN 角色可以访问风控管理
- 所有操作记录审计日志
- 敏感操作需要二次确认

### 9.2 数据安全
- 数据库定期备份
- 敏感数据加密存储
- API 接口使用 HTTPS

### 9.3 网络安全
- 配置防火墙规则
- 限制 API 访问频率
- 防止 SQL 注入和 XSS 攻击

## 十、联系支持

如有问题，请联系：
- 技术支持：tech@petshop.com
- 文档版本：v1.0
- 最后更新：2026-04-27
