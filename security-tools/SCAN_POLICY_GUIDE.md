# 安全扫描策略配置指南

## 目录

1. [OWASP ZAP 扫描策略](#owasp-zap-扫描策略)
2. [SonarQube 质量门禁](#sonarqube-质量门禁)
3. [扫描范围配置](#扫描范围配置)
4. [参数优化](#参数优化)
5. [配置验证](#配置验证)

---

## OWASP ZAP 扫描策略

### 配置文件位置
- 策略配置：`security-tools/zap/zap-policy.conf`
- 扫描脚本：`security-tools/zap/zap-scan.sh`

### 主动扫描配置

#### 扫描强度设置
```conf
activeScan.strength=MEDIUM
activeScan.alertThreshold=MEDIUM
```

**说明**：
- `LOW`: 快速扫描，覆盖基本漏洞
- `MEDIUM`: 平衡扫描时间和覆盖率（推荐）
- `HIGH`: 深度扫描，覆盖所有可能漏洞

#### 性能参数
```conf
activeScan.threadPerHost=5
activeScan.maxConnectionsPerHost=10
activeScan.timeoutInSecs=3600
activeScan.delayInMs=100
```

**环境建议**：

| 环境 | 线程数 | 延迟 (ms) | 超时 (s) |
|------|--------|-----------|----------|
| 开发 | 2-3 | 0-50 | 1800 |
| 测试 | 5-8 | 100-200 | 3600 |
| 生产 | 10-15 | 500-1000 | 7200 |

#### 启用的扫描器
```conf
# 注入类
activeScan.inject=true
activeScan.sqlInjection=true
activeScan.commandInjection=true
activeScan.ldapInjection=true

# XSS
activeScan.xss=true

# 路径遍历
activeScan.pathTraversal=true

# 文件包含
activeScan.remoteFileInclude=true
activeScan.localFileInclude=true

# 其他
activeScan.crlfInjection=true
activeScan.csrf=true
activeScan.insecureDeserialization=true
```

### 被动扫描配置

```conf
passiveScan.enabled=true
passiveScan.maxAlertsPerRule=10
passiveScan.scanAllResponses=true
```

**被动扫描规则**：
- 信息泄露检测
- Cookie 安全属性检查
- HTTP 头安全设置
- SSL/TLS 配置检查
- 敏感数据暴露检测

### 漏洞阈值配置

```conf
threshold.high=0      # 高危漏洞：0 容忍
threshold.medium=5    # 中危漏洞：最多 5 个
threshold.low=10      # 低危漏洞：最多 10 个
threshold.info=100    # 信息级别：仅记录
```

**阻断策略**：
- 发现任何高危漏洞 → 立即阻断并告警
- 中危漏洞超过阈值 → 警告并生成修复任务
- 低危漏洞超过阈值 → 记录并安排修复

### 扫描范围配置

#### URL 白名单
```conf
scope.urls=http://localhost:5173,http://localhost:8080
scope.includeRegex=http://localhost:.*
```

#### 排除项
```conf
scope.excludeRegex=http://(?!localhost).*,.*\.(css|js|png|jpg|gif|ico|svg|woff|woff2|ttf|eot)
scope.excludeExtensions=css,js,png,jpg,gif,ico,svg,woff,woff2,ttf,eot,pdf,zip,rar
```

### 认证会话配置

#### FORM 认证
```conf
authentication.type=FORM
authentication.loginUrl=http://localhost:8080/api/auth/login
authentication.logoutUrl=http://localhost:8080/api/auth/logout
authentication.loginRequestData={"phone":"{{username}}","password":"{{password}}"}
authentication.loggedInIndicator=\Q"token":\E
authentication.loggedOutIndicator=\Q"code":401\E
```

#### Cookie 会话管理
```conf
sessionManagement.type=COOKIE
sessionManagement.cookieName=Authorization
```

### 执行扫描

```bash
# 设置环境变量
export ZAP_HOST=localhost
export ZAP_PORT=8080
export ZAP_API_KEY=your-api-key
export TARGET_URL=http://localhost:5173

# 执行扫描
cd security-tools/zap
./zap-scan.sh
```

---

## SonarQube 质量门禁

### 配置文件位置
- 项目配置：`security-tools/sonarqube/sonar-project.properties`
- 质量门禁脚本：`security-tools/sonarqube/configure-quality-gate.sh`
- 扫描脚本：`security-tools/sonarqube/sonar-scan.sh`

### 质量门禁条件

#### 创建质量门禁
```bash
./configure-quality-gate.sh
```

#### 配置的条件
1. **新漏洞数 = 0**
   - 指标：`new_violations`
   - 操作符：`EQ`
   - 阈值：`0`

2. **新 Bug 数 = 0**
   - 指标：`new_bugs`
   - 操作符：`EQ`
   - 阈值：`0`

3. **新代码异味数 = 0**
   - 指标：`new_code_smells`
   - 操作符：`EQ`
   - 阈值：`0`

4. **代码覆盖率 > 80%**
   - 指标：`coverage`
   - 操作符：`LT`
   - 阈值：`80`

5. **重复代码率 < 3%**
   - 指标：`duplicated_lines_density`
   - 操作符：`GT`
   - 阈值：`3`

6. **安全评级 = A**
   - 指标：`security_rating`
   - 操作符：`GT`
   - 阈值：`A`

7. **可靠性评级 = A**
   - 指标：`reliability_rating`
   - 操作符：`GT`
   - 阈值：`A`

8. **可维护性评级 >= A**
   - 指标：`sqale_rating`
   - 操作符：`GT`
   - 阈值：`A`

### 规则集配置

#### Java 规则
```properties
sonar.java.source=17
sonar.java.target=17
sonar.java.binaries=target/classes
```

**启用的规则类别**：
- ✅ Security (OWASP Top 10)
- ✅ Bugs
- ✅ Code Smells
- ✅ Vulnerabilities
- ✅ Code Duplication
- ✅ Complexity

#### TypeScript/JavaScript 规则
```properties
sonar.javascript.file.suffixes=.js,.jsx
sonar.typescript.file.suffixes=.ts,.tsx
```

**启用的规则类别**：
- ✅ Security (OWASP)
- ✅ Bugs
- ✅ Code Smells
- ✅ Vulnerabilities
- ✅ Coverage

### 扫描范围

#### 包含的目录
```properties
sonar.sources=src/main/java,petshop-vue/src
sonar.tests=src/test/java,petshop-vue/tests
```

#### 排除的目录
```properties
sonar.exclusions=**/node_modules/**,**/target/**,**/build/**,**/dist/**,**/*.spec.ts,**/*.test.ts,**/mock/**
```

### 执行扫描

```bash
# 设置环境变量
export SONAR_HOST=http://localhost:9000
export SONAR_TOKEN=admin
export PROJECT_KEY=petshop
export WORKSPACE=$(pwd)

# 执行扫描
cd security-tools/sonarqube
./sonar-scan.sh
```

---

## 扫描范围配置

### 配置文件
- 范围配置：`security-tools/scan-scope.toml`

### OWASP ZAP 扫描范围

#### API 端点列表
```toml
[zap.api.endpoints]
auth = [
    "POST /api/auth/login",
    "POST /api/auth/logout",
    "GET /api/auth/info"
]

user = [
    "GET /api/user/profile",
    "GET /api/user/pets",
    "GET /api/user/appointments"
]

merchant = [
    "GET /api/merchant/profile",
    "GET /api/merchant/services",
    "GET /api/merchant/products"
]

admin = [
    "GET /api/admin/users",
    "GET /api/admin/merchants",
    "GET /api/admin/reviews"
]
```

### SonarQube 扫描范围

#### 源代码文件
```toml
[sonarqube.sources]
include = [
    "src/main/java/**/*.java",
    "petshop-vue/src/**/*.ts",
    "petshop-vue/src/**/*.tsx",
    "petshop-vue/src/**/*.vue"
]
```

#### 测试文件
```toml
[sonarqube.tests]
include = [
    "src/test/java/**/*Test.java",
    "petshop-vue/tests/**/*.spec.ts"
]
```

---

## 参数优化

### 配置文件
- 参数配置：`security-tools/scan-params.toml`

### OWASP ZAP 优化

#### 性能调优
```toml
[zap.performance]
scan_threads = 5
max_connections_per_host = 10
request_delay_ms = 100
scan_timeout_secs = 3600
memory_limit_mb = 2048
```

#### 爬虫优化
```toml
[zap.spider]
max_depth = 10
max_duration_mins = 30
max_entries = 500
ajax_enabled = true
```

### SonarQube 优化

#### 性能调优
```toml
[sonarqube.performance]
thread_count = 4
batch_size = 50
timeout_secs = 3600
jvm_xms = 512
jvm_xmx = 2048
```

#### 覆盖率优化
```toml
[sonarqube.coverage]
enabled = true
minimum_coverage = 80
exclusions = [
    "**/entity/**",
    "**/dto/**",
    "**/config/**"
]
```

---

## 配置验证

### OWASP ZAP 验证

1. **验证 ZAP 可访问性**
```bash
curl http://localhost:8080
```

2. **验证 API**
```bash
curl http://localhost:8080/JSON/core/view/version/
```

3. **测试扫描**
```bash
cd security-tools/zap
./zap-scan.sh
```

### SonarQube 验证

1. **验证 SonarQube 可访问性**
```bash
curl http://localhost:9000/api/system/health
```

2. **验证质量门禁**
```bash
curl -u admin: http://localhost:9000/api/qualitygates/list
```

3. **测试扫描**
```bash
cd security-tools/sonarqube
./sonar-scan.sh
```

### 配置检查清单

- [ ] OWASP ZAP 策略配置文件语法正确
- [ ] SonarQube 项目配置文件语法正确
- [ ] 质量门禁条件已配置
- [ ] 扫描范围已定义
- [ ] 排除项已配置
- [ ] 认证配置正确
- [ ] 性能参数已优化
- [ ] 测试扫描执行成功
- [ ] 报告生成正常

---

## 故障排除

### OWASP ZAP 常见问题

**问题 1**: 扫描超时
- **解决**: 增加 `activeScan.timeoutInSecs` 值
- **解决**: 减少扫描线程数

**问题 2**: 认证失败
- **解决**: 检查 `authentication.loginRequestData` 格式
- **解决**: 验证 `loggedInIndicator` 正则表达式

### SonarQube 常见问题

**问题 1**: 质量门禁失败
- **解决**: 查看具体失败的指标
- **解决**: 调整阈值或修复代码

**问题 2**: 覆盖率低
- **解决**: 增加单元测试
- **解决**: 调整覆盖率排除目录

---

## 下一步

配置完成后，继续执行：
1. ✅ 任务 2: 扫描策略配置 ← **当前**
2. ⏭️ 任务 3: 自动化扫描调度
3. ⏭️ 任务 4: 漏洞修复流程建立
4. ⏭️ 任务 5: 安全改进跟踪
