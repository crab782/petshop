# SonarQube 快速使用指南

## 首次登录

1. 访问 http://localhost:9000
2. 使用默认凭据登录：
   - 用户名：`admin`
   - 密码：`admin`
3. 首次登录会强制要求修改密码
4. 设置强密码并保存

## 创建项目

### 方法 1: 通过 Web 界面

1. 登录后点击 "Create my first project"
2. 选择 "Locally" (本地分析)
3. 输入项目信息：
   - Project name: `petshop-backend`
   - Project key: `petshop-backend`
4. 点击 "Set Up" 继续

### 方法 2: 使用 API

```powershell
# 创建项目
$adminPassword = "your-admin-password"
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(("admin:{0}" -f $adminPassword)))

Invoke-RestMethod -Uri "http://localhost:9000/api/projects/create" `
  -Method Post `
  -Headers @{ Authorization = "Basic $base64AuthInfo" } `
  -Body @{ name = "petshop-backend"; project = "petshop-backend" }
```

```bash
# 创建项目
curl -u admin:your-admin-password \
  -X POST "http://localhost:9000/api/projects/create" \
  -d "name=petshop-backend&project=petshop-backend"
```

## 运行代码扫描

### 使用 Maven (推荐)

```bash
# 进入后端项目目录
cd E:\g\petshop

# 运行 Maven 构建和 SonarQube 扫描
mvn clean verify sonar:sonar `
  -Dsonar.projectKey=petshop-backend `
  -Dsonar.projectName="Petshop Backend" `
  -Dsonar.host.url=http://localhost:9000 `
  -Dsonar.login=admin `
  -Dsonar.password=your-admin-password
```

### 使用 SonarScanner

#### 步骤 1: 安装 SonarScanner

**Windows (PowerShell)**:

```powershell
# 下载并解压
$url = "https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-5.0.1.3006-windows.zip"
$output = "$env:TEMP\sonar-scanner.zip"
Invoke-WebRequest -Uri $url -OutFile $output
Expand-Archive -Path $output -DestinationPath "C:\tools\sonar-scanner"

# 添加到 PATH
$env:Path += ";C:\tools\sonar-scanner\sonar-scanner-5.0.1.3006-windows\bin"
[Environment]::SetEnvironmentVariable("Path", $env:Path, [System.EnvironmentVariableTarget]::Machine)
```

**Linux/macOS**:

```bash
# 使用 Homebrew (macOS)
brew install sonar-scanner

# 或手动安装
wget https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-5.0.1.3006-linux.zip
unzip sonar-scanner-cli-5.0.1.3006-linux.zip
sudo mv sonar-scanner-5.0.1.3006-linux /opt/sonar-scanner
echo 'export PATH=$PATH:/opt/sonar-scanner/bin' >> ~/.bashrc
source ~/.bashrc
```

#### 步骤 2: 创建配置文件

在项目根目录创建 `sonar-project.properties`:

```properties
# 项目基本信息
sonar.projectKey=petshop-backend
sonar.projectName=Petshop Backend
sonar.projectVersion=1.0.0

# 源代码路径
sonar.sources=src/main/java
sonar.sourceEncoding=UTF-8

# 编译后的代码路径 (用于字节码分析)
sonar.java.binaries=target/classes

# 测试配置
sonar.tests=src/test/java
sonar.java.test.binaries=target/test-classes

# 排除的文件
sonar.exclusions=**/entity/**,**/dto/**,**/config/**

# 测试覆盖率报告
sonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml

# 代码重复检测
sonar.cpd.exclusions=**/entity/**,**/dto/**

# SonarQube 服务器
sonar.host.url=http://localhost:9000
sonar.login=admin
sonar.password=your-admin-password
```

#### 步骤 3: 运行扫描

```bash
# 在项目根目录运行
sonar-scanner

# 或指定配置文件
sonar-scanner -Dproject.settings=sonar-project.properties
```

### 使用 Gradle

```groovy
// build.gradle
plugins {
    id 'org.sonarqube' version '4.3.1.3277'
}

sonarqube {
    properties {
        property 'sonar.projectKey', 'petshop-backend'
        property 'sonar.projectName', 'Petshop Backend'
        property 'sonar.host.url', 'http://localhost:9000'
        property 'sonar.login', 'admin'
        property 'sonar.password', 'your-admin-password'
        property 'sonar.sources', 'src/main/java'
        property 'sonar.tests', 'src/test/java'
        property 'sonar.java.binaries', 'build/classes/java/main'
        property 'sonar.coverage.jacoco.xmlReportPaths', 'build/reports/jacoco/test/jacocoTestReport.xml'
    }
}
```

```bash
# 运行扫描
gradle sonarqube
```

## 查看分析结果

### 仪表板指标

登录后进入项目页面，可以看到以下指标：

1. **可靠性 (Reliability)**
   - Bugs 数量
   - 可靠性评级 (A-E)

2. **安全性 (Security)**
   - Vulnerabilities 数量
   - 安全评级 (A-E)
   - 安全热点 (Security Hotspots)

3. **可维护性 (Maintainability)**
   - Code Smells 数量
   - 可维护性评级 (A-E)
   - 技术债务 (Technical Debt)

4. **测试覆盖率 (Coverage)**
   - 代码覆盖率 (%)
   - 未覆盖的行数

5. **重复代码 (Duplication)**
   - 重复代码块数量
   - 重复率 (%)

### 问题分类

- **Blocker**: 阻塞级问题，必须立即修复
- **Critical**: 严重问题，需要优先处理
- **Major**: 主要问题，应该修复
- **Minor**: 次要问题，可以稍后修复
- **Info**: 信息级问题，建议修复

## 配置质量阈 (Quality Gate)

### 创建自定义质量阈

1. 进入 "Quality Gates" 页面
2. 点击 "Create"
3. 设置条件：
   - Bugs: 必须为 0
   - Vulnerabilities: 必须为 0
   - Coverage: 必须 >= 80%
   - Duplications: 必须 <= 3%
   - Code Smells: 必须 <= 50
4. 保存并设置为默认

### 应用到项目

1. 进入项目设置
2. 选择 "Quality Gate"
3. 选择创建的质量阈
4. 保存

## 常见问题修复

### 1. 代码异味 (Code Smells)

**问题**: 方法过长

```java
// ❌ 不好的做法
public void processOrder(Order order) {
    // 100 行代码...
}

// ✅ 好的做法
public void processOrder(Order order) {
    validateOrder(order);
    calculateTotal(order);
    saveOrder(order);
    sendConfirmation(order);
}
```

**问题**: 重复代码

```java
// ❌ 不好的做法 - 重复代码
public void processUser(User user) {
    if (user == null) {
        throw new IllegalArgumentException("User cannot be null");
    }
    // ...
}

public void processOrder(Order order) {
    if (order == null) {
        throw new IllegalArgumentException("Order cannot be null");
    }
    // ...
}

// ✅ 好的做法 - 提取公共方法
private <T> void validateNotNull(T obj, String name) {
    if (obj == null) {
        throw new IllegalArgumentException(name + " cannot be null");
    }
}
```

### 2. 安全漏洞 (Vulnerabilities)

**问题**: SQL 注入风险

```java
// ❌ 不好的做法
String query = "SELECT * FROM user WHERE id = " + userId;

// ✅ 好的做法
String query = "SELECT * FROM user WHERE id = ?";
preparedStatement.setInt(1, userId);
```

**问题**: 硬编码密码

```java
// ❌ 不好的做法
String password = "admin123";

// ✅ 好的做法
@Value("${app.default-password}")
private String defaultPassword;
```

### 3. Bug 修复

**问题**: 空指针异常风险

```java
// ❌ 不好的做法
if (user.getName().equals("admin")) {
    // ...
}

// ✅ 好的做法
if ("admin".equals(user.getName())) {
    // ...
}

// 或使用 Optional
if (Optional.ofNullable(user)
    .map(User::getName)
    .filter(name -> name.equals("admin"))
    .isPresent()) {
    // ...
}
```

## 持续集成

### GitHub Actions

```yaml
name: SonarQube Scan

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  sonarqube:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      
      - name: Set up JDK 17
        uses: actions/setup-java@v3
        with:
          java-version: '17'
          distribution: 'temurin'
          cache: maven
      
      - name: Build and test
        run: mvn clean verify
      
      - name: SonarQube Scan
        uses: SonarSource/sonarqube-scan-action@v3
        with:
          server-url: ${{ secrets.SONAR_HOST_URL }}
          token: ${{ secrets.SONAR_TOKEN }}
      
      - name: SonarQube Quality Gate Check
        uses: SonarSource/sonarqube-quality-gate-action@v1
        timeout-minutes: 5
```

### Jenkins Pipeline

```groovy
pipeline {
    agent any
    
    tools {
        maven 'Maven 3.8'
        jdk 'JDK 17'
    }
    
    environment {
        SONAR_HOST = 'http://localhost:9000'
        SONAR_CREDENTIALS = credentials('sonarqube-credentials')
    }
    
    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/your-org/petshop.git'
            }
        }
        
        stage('Build') {
            steps {
                sh 'mvn clean verify -DskipTests'
            }
        }
        
        stage('Test') {
            steps {
                sh 'mvn test'
            }
        }
        
        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    sh '''
                    mvn sonar:sonar \
                      -Dsonar.projectKey=petshop-backend \
                      -Dsonar.host.url=$SONAR_HOST \
                      -Dsonar.login=$SONAR_CREDENTIALS
                    '''
                }
            }
        }
    }
    
    post {
        always {
            junit 'target/surefire-reports/*.xml'
        }
    }
}
```

## 最佳实践

### 1. 定期扫描

- 开发环境：每次提交前
- 测试环境：每天自动扫描
- 生产环境：每周扫描

### 2. 质量阈设置

```properties
# 推荐的质量阈配置
# 可靠性
sonar.issue.ignore.multicriteria=e1
sonar.issue.ignore.multicriteria.e1.ruleKey=java:S001
sonar.issue.ignore.multicriteria.e1.resourceKey=**/entity/**

# 安全
sonar.security.hotspots.inheritedRules=true

# 覆盖率
sonar.coverage.minimum=80
sonar.coverage.maximum=100
```

### 3. 排除配置

```properties
# 排除不需要扫描的文件
sonar.exclusions=**/gen/**,**/generated/**,**/entity/**,**/dto/**,**/vo/**

# 排除测试代码
sonar.test.exclusions=**/test/**,**/*Test.java

# 排除重复检测
sonar.cpd.exclusions=**/entity/**,**/dto/**,**/model/**
```

### 4. 技术债务管理

- 每天分配时间修复技术问题
- 优先修复阻塞级和严重级问题
- 设置技术债务比率目标 (< 5%)

## 性能优化

### 增加内存

```bash
# 修改 sonar-scanner 内存
export SONAR_SCANNER_OPTS="-Xmx1024m -Xms256m"
```

### 增量分析

```bash
# 只分析变更的文件
sonar-scanner \
  -Dsonar.scm.disabled=false \
  -Dsonar.scm.forceReloadAll=false
```

### 并行执行

```properties
# sonar-project.properties
sonar.core.serverBaseURL=http://localhost:9000
sonar.branch.name=feature-branch
```

## 相关资源

- [SonarQube 官方文档](https://docs.sonarqube.org/)
- [SonarQube 规则](https://rules.sonarsource.com/)
- [SonarJava 插件](https://github.com/SonarSource/sonar-java)
- [SonarQube Community Plugins](https://www.sonarqube.org/plugins/)
