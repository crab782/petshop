# 安全工具部署文档

本文档介绍如何在宠物服务平台部署 OWASP ZAP 和 SonarQube 安全扫描工具。

## 目录

- [概述](#概述)
- [系统要求](#系统要求)
- [组件介绍](#组件介绍)
- [快速开始](#快速开始)
- [详细部署步骤](#详细部署步骤)
- [使用说明](#使用说明)
- [API 集成](#api 集成)
- [常见问题](#常见问题)
- [维护指南](#维护指南)

---

## 概述

本部署方案包含两个核心安全工具：

1. **OWASP ZAP (Zed Attack Proxy)** - Web 应用安全扫描器
2. **SonarQube** - 代码质量管理平台

这两个工具将帮助开发团队发现和修复安全漏洞，提高代码质量。

---

## 系统要求

### 硬件要求

| 组件 | 最低配置 | 推荐配置 |
|------|---------|---------|
| CPU | 4 核心 | 8 核心 |
| 内存 | 4GB | 8GB |
| 磁盘空间 | 10GB | 20GB SSD |

### 软件要求

- **操作系统**: Windows 10/11, macOS, Linux
- **Docker**: Docker Desktop 4.0+ 或 Docker Engine 20.10+
- **Docker Compose**: 2.0+ (Docker Desktop 已内置)

### 网络要求

以下端口必须可用：

- **8080** - OWASP ZAP Web 界面
- **8090** - OWASP ZAP API
- **9000** - SonarQube Web 界面

---

## 组件介绍

### OWASP ZAP

OWASP Zed Attack Proxy 是世界上最受欢迎的免费 Web 应用安全扫描器。

**主要功能**:
- 自动化安全扫描
- 被动和主动扫描
- API 安全测试
- 漏洞检测
- 渗透测试工具

**技术栈**:
- 镜像：`owasp/zap2docker-stable`
- 端口：8080 (Web), 8090 (API)
- 存储：持久化卷配置

### SonarQube

SonarQube 是一个开源平台，用于持续检查代码质量。

**主要功能**:
- 代码异味检测
- Bug 检测
- 安全漏洞检测
- 代码覆盖率分析
- 技术债务管理

**技术栈**:
- 镜像：`sonarqube:lts-community`
- 数据库：PostgreSQL 15
- 端口：9000
- 存储：数据、日志、扩展持久化

---

## 快速开始

### Windows (PowerShell)

```powershell
# 进入安全工具目录
cd E:\g\petshop\security-tools

# 部署并启动所有服务
.\deploy-security-tools.ps1 deploy

# 或手动启动
docker compose -p petshop-security up -d
```

### Linux/macOS (Bash)

```bash
# 进入安全工具目录
cd /path/to/petshop/security-tools

# 添加执行权限
chmod +x deploy-security-tools.sh

# 部署并启动所有服务
./deploy-security-tools.sh deploy

# 或手动启动
docker compose -p petshop-security up -d
```

### 访问服务

部署完成后，访问以下地址：

- **OWASP ZAP**: http://localhost:8080
- **SonarQube**: http://localhost:9000
  - 默认账号：`admin`
  - 默认密码：`admin` (首次登录需修改)

---

## 详细部署步骤

### 步骤 1: 准备工作

1. **安装 Docker Desktop**
   
   从官网下载并安装 Docker Desktop：
   - Windows: https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe
   - macOS: https://desktop.docker.com/mac/main/amd64/Docker.dmg
   - Linux: https://docs.docker.com/engine/install/

2. **验证安装**

   ```powershell
   # PowerShell
   docker --version
   docker compose version
   ```

   ```bash
   # Bash
   docker --version
   docker compose version
   ```

3. **启动 Docker Desktop**
   
   确保 Docker Desktop 正在运行。

### 步骤 2: 配置文件说明

#### docker-compose.yml

配置文件包含三个服务：

```yaml
services:
  owasp-zap:        # OWASP ZAP 安全扫描器
  postgresql:       # PostgreSQL 数据库 (SonarQube 依赖)
  sonarqube:        # SonarQube 代码质量管理平台
```

**关键配置**:

- **网络隔离**: 所有服务在 `security-network` 网络中
- **持久化存储**: 使用 Docker volumes 持久化数据
- **资源限制**: 配置 CPU 和内存限制
- **健康检查**: 每个服务都有健康检查配置

### 步骤 3: 部署服务

#### 方法 A: 使用部署脚本 (推荐)

**Windows PowerShell**:

```powershell
cd E:\g\petshop\security-tools

# 部署服务
.\deploy-security-tools.ps1 deploy

# 查看状态
.\deploy-security-tools.ps1 status

# 停止服务
.\deploy-security-tools.ps1 stop

# 重启服务
.\deploy-security-tools.ps1 restart

# 清理所有数据
.\deploy-security-tools.ps1 clean
```

**Linux/macOS Bash**:

```bash
cd /path/to/petshop/security-tools

# 添加执行权限
chmod +x deploy-security-tools.sh

# 部署服务
./deploy-security-tools.sh deploy

# 查看状态
./deploy-security-tools.sh status

# 停止服务
./deploy-security-tools.sh stop

# 重启服务
./deploy-security-tools.sh restart

# 清理所有数据
./deploy-security-tools.sh clean
```

#### 方法 B: 手动部署

```bash
# 进入目录
cd security-tools

# 拉取最新镜像
docker compose -p petshop-security pull

# 启动服务
docker compose -p petshop-security up -d

# 查看日志
docker compose -p petshop-security logs -f

# 查看服务状态
docker compose -p petshop-security ps
```

### 步骤 4: 验证部署

#### 验证 OWASP ZAP

```powershell
# 检查容器状态
docker ps | findstr owasp-zap

# 测试 Web 界面
Invoke-WebRequest http://localhost:8080

# 测试 API
Invoke-WebRequest http://localhost:8090
```

```bash
# 检查容器状态
docker ps | grep owasp-zap

# 测试 Web 界面
curl http://localhost:8080

# 测试 API
curl http://localhost:8090
```

#### 验证 SonarQube

```powershell
# 检查容器状态
docker ps | findstr sonarqube

# 检查 PostgreSQL
docker exec sonar-postgresql pg_isready -U sonar -d sonarqube

# 测试 SonarQube API
Invoke-WebRequest http://localhost:9000/api/system/health
```

```bash
# 检查容器状态
docker ps | grep sonarqube

# 检查 PostgreSQL
docker exec sonar-postgresql pg_isready -U sonar -d sonarqube

# 测试 SonarQube API
curl http://localhost:9000/api/system/health
```

---

## 使用说明

### OWASP ZAP 使用指南

#### 1. 访问 Web 界面

打开浏览器访问：http://localhost:8080

#### 2. 基本扫描流程

1. **启动扫描**
   - 点击 "Automated Scan"
   - 输入目标 URL (如：http://localhost:5173)
   - 点击 "Attack"

2. **查看结果**
   - 在 "Alerts" 标签页查看发现的安全问题
   - 每个问题都有风险等级和修复建议

3. **生成报告**
   - 选择 "Report" 菜单
   - 选择报告格式 (HTML, PDF, XML 等)
   - 下载报告

#### 3. 使用 API 进行自动化扫描

```bash
# 启动扫描
curl -X POST http://localhost:8090/JSON/core/action/scan/?url=http://localhost:5173

# 获取扫描状态
curl http://localhost:8090/JSON/core/view/status/

# 获取警报
curl http://localhost:8090/JSON/core/view/alerts/?baseurl=http://localhost:5173

# 导出报告
curl http://localhost:8090/OTHER/core/other/htmlreport/?apikey=your-api-key
```

#### 4. 配置 API 密钥

```bash
# 生成 API 密钥
curl http://localhost:8090/JSON/core/view/apikey/

# 设置 API 密钥
curl -X POST http://localhost:8090/JSON/core/action/setapikey/?apikey=your-new-api-key
```

### SonarQube 使用指南

#### 1. 首次登录

1. 访问：http://localhost:9000
2. 使用默认账号登录：
   - 用户名：`admin`
   - 密码：`admin`
3. 修改密码 (首次登录强制要求)

#### 2. 创建项目

1. 点击 "Create my first project"
2. 选择 "Locally" (本地分析)
3. 输入项目名称：`petshop-backend`
4. 设置项目 Key：`petshop-backend`

#### 3. 运行代码扫描

**对于 Java (Spring Boot) 项目**:

```bash
# 进入后端项目目录
cd E:\g\petshop

# 使用 Maven 扫描
mvn sonar:sonar `
  -Dsonar.projectKey=petshop-backend `
  -Dsonar.host.url=http://localhost:9000 `
  -Dsonar.login=admin `
  -Dsonar.password=your-new-password
```

**使用 SonarScanner**:

```bash
# 下载并安装 SonarScanner
# https://docs.sonarqube.org/latest/analysis/scan/sonarscanner/

# 创建 sonar-project.properties
sonar.projectKey=petshop-backend
sonar.projectName=Petshop Backend
sonar.sources=src/main/java
sonar.java.binaries=target/classes
sonar.host.url=http://localhost:9000
sonar.login=admin
sonar.password=your-new-password

# 运行扫描
sonar-scanner
```

#### 4. 查看分析结果

1. 访问 SonarQube 仪表板
2. 查看项目代码质量指标：
   - Bugs
   - Vulnerabilities
   - Code Smells
   - Coverage
   - Duplications

#### 5. 配置质量阈

1. 进入项目设置
2. 配置 Quality Gate 条件
3. 设置失败阈值

---

## API 集成

### 与 CI/CD 集成

#### GitHub Actions 示例

```yaml
name: Security Scan

on: [push, pull_request]

jobs:
  sonarqube:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      
      - name: SonarQube Scan
        uses: sonarsource/sonarqube-scan-action@master
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
          SONAR_HOST_URL: http://localhost:9000

  zap-scan:
    runs-on: ubuntu-latest
    steps:
      - name: OWASP ZAP Scan
        uses: zaproxy/action-baseline@v0.7.0
        with:
          target: 'http://localhost:5173'
          rules_file_name: '.zap/rules.tsv'
          cmd_options: '-a'
```

#### Jenkins Pipeline 示例

```groovy
pipeline {
    agent any
    
    stages {
        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    sh '''
                    mvn sonar:sonar \
                      -Dsonar.projectKey=petshop-backend \
                      -Dsonar.host.url=http://localhost:9000
                    '''
                }
            }
        }
        
        stage('OWASP ZAP Scan') {
            steps {
                sh '''
                docker run -t owasp/zap2docker-stable zap-baseline.py \
                  -t http://localhost:5173
                '''
            }
        }
    }
}
```

---

## 常见问题

### Q1: 服务启动失败

**问题**: 容器启动后立即退出

**解决方案**:

```powershell
# 查看日志
docker compose -p petshop-security logs

# 检查端口占用
netstat -ano | findstr :8080
netstat -ano | findstr :9000

# 停止占用端口的服务或修改配置
```

### Q2: SonarQube 启动超时

**问题**: SonarQube 长时间无法启动

**解决方案**:

```powershell
# 增加启动等待时间
# 修改 docker-compose.yml 中的 start_period: 120s 为更大的值

# 清理数据重新启动
docker compose -p petshop-security down -v
docker compose -p petshop-security up -d
```

### Q3: 内存不足

**问题**: Docker 容器因内存不足被杀死

**解决方案**:

```yaml
# 调整资源限制
deploy:
  resources:
    limits:
      memory: 1G  # 降低内存限制
```

### Q4: 无法访问 Web 界面

**问题**: 浏览器无法访问服务

**解决方案**:

```powershell
# 检查容器是否运行
docker compose -p petshop-security ps

# 检查端口映射
docker port owasp-zap
docker port sonarqube

# 检查防火墙设置
# Windows: 确保允许 Docker 通过网络通信
```

### Q5: PostgreSQL 连接失败

**问题**: SonarQube 无法连接 PostgreSQL

**解决方案**:

```powershell
# 检查 PostgreSQL 状态
docker exec sonar-postgresql pg_isready -U sonar -d sonarqube

# 查看 PostgreSQL 日志
docker logs sonar-postgresql

# 确保网络配置正确
docker network inspect security-network
```

---

## 维护指南

### 日常维护

#### 查看日志

```powershell
# 查看所有服务日志
docker compose -p petshop-security logs -f

# 查看特定服务日志
docker compose -p petshop-security logs -f sonarqube
docker compose -p petshop-security logs -f owasp-zap
```

#### 备份数据

```powershell
# 备份 SonarQube 数据
docker run --rm \
  -v petshop-security_sonarqube-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/sonarqube-backup.tar.gz /data

# 备份 ZAP 数据
docker run --rm \
  -v petshop-security_zap-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/zap-backup.tar.gz /data
```

#### 恢复数据

```powershell
# 停止服务
docker compose -p petshop-security down

# 恢复 SonarQube 数据
docker run --rm \
  -v petshop-security_sonarqube-data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/sonarqube-backup.tar.gz -C /

# 启动服务
docker compose -p petshop-security up -d
```

### 更新升级

```powershell
# 更新镜像
docker compose -p petshop-security pull

# 重新部署
docker compose -p petshop-security up -d --force-recreate

# 清理旧镜像
docker image prune -f
```

### 性能优化

#### 调整 JVM 参数

编辑 `docker-compose.yml`:

```yaml
environment:
  SONAR_WEB_JVM_OPTS: "-Xmx1024m -Xms256m -XX:+HeapDumpOnOutOfMemoryError"
```

#### 增加数据库连接池

```yaml
environment:
  SONAR_JDBC_MAX_ACTIVE: 60
  SONAR_JDBC_MAX_IDLE: 20
```

### 安全加固

#### 修改默认密码

```powershell
# SonarQube 首次登录后立即修改默认密码
# 管理 -> 安全 -> 用户 -> 修改 admin 密码
```

#### 配置 HTTPS

```yaml
# 使用反向代理配置 HTTPS
# 推荐使用 Nginx 或 Traefik 作为反向代理
```

#### 限制网络访问

```yaml
# 限制只有特定网络可以访问
networks:
  security-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

---

## 附录

### 服务端口汇总

| 服务 | 端口 | 协议 | 说明 |
|------|------|------|------|
| OWASP ZAP Web | 8080 | HTTP | Web 界面 |
| OWASP ZAP API | 8090 | HTTP | REST API |
| SonarQube | 9000 | HTTP | Web 界面和 API |
| PostgreSQL | 5432 | TCP | 数据库 (内部) |

### 卷存储位置

**Windows (Docker Desktop)**:

```
C:\ProgramData\Docker\volumes\petshop-security_
```

**Linux**:

```
/var/lib/docker/volumes/petshop-security_
```

### 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| POSTGRES_USER | sonar | PostgreSQL 用户名 |
| POSTGRES_PASSWORD | sonar_password_secure_2024 | PostgreSQL 密码 |
| POSTGRES_DB | sonarqube | PostgreSQL 数据库名 |
| SONAR_WEB_PORT | 9000 | SonarQube Web 端口 |

### 相关资源

- [OWASP ZAP 官方文档](https://www.zaproxy.org/docs/)
- [SonarQube 官方文档](https://docs.sonarqube.org/)
- [Docker Compose 官方文档](https://docs.docker.com/compose/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)

---

## 联系支持

如有问题，请联系开发团队或查阅相关文档。

**文档版本**: 1.0  
**最后更新**: 2026-04-26  
**维护团队**: 宠物服务平台开发团队
