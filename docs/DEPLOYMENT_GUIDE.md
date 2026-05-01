# ERP 系统部署指南

## 部署概述

本文档提供宠物服务平台 ERP 系统的完整部署指南，包括环境准备、自动化部署、手动部署、回滚操作和故障排查。

## 目录

- [快速开始](#快速开始)
- [环境准备](#环境准备)
- [自动化部署](#自动化部署)
- [手动部署](#手动部署)
- [回滚操作](#回滚操作)
- [健康检查](#健康检查)
- [故障排查](#故障排查)

---

## 快速开始

### 前置条件

确保以下软件已安装：
- ✅ JDK 17
- ✅ Node.js 18+
- ✅ Maven 3.8+
- ✅ Docker Desktop
- ✅ MySQL 8.0
- ✅ Redis 5.0
- ✅ Git

### 一键部署（开发环境）

```powershell
# 1. 克隆代码
git clone <repository-url>
cd e:\g\petshop

# 2. 执行自动化部署脚本
.\deploy.ps1 -Environment dev

# 3. 验证部署
curl http://localhost:8080/api/health
```

---

## 环境准备

### 1. 服务器配置要求

#### 开发环境
| 组件 | 配置 | 数量 |
|------|------|------|
| 应用服务器 | 2 核 4G | 1 台 |
| 数据库 | 2 核 4G | 1 台 |
| Redis | 1 核 1G | 1 台 |

#### 生产环境
| 组件 | 配置 | 数量 |
|------|------|------|
| 应用服务器 | 4 核 8G | 2 台（负载均衡） |
| 数据库 | 4 核 8G | 2 台（主从） |
| Redis | 2 核 4G | 3 台（哨兵） |
| Nginx | 2 核 2G | 1 台 |

### 2. 操作系统配置

#### Windows 环境
```powershell
# 1. 安装 JDK 17
winget install Oracle.JDK.17

# 2. 安装 Node.js
winget install OpenJS.NodeJS.LTS

# 3. 安装 Maven
winget install Apache.Maven

# 4. 验证安装
java -version
node -version
mvn -version
```

#### Linux 环境
```bash
# 1. 安装 JDK 17
sudo apt update
sudo apt install openjdk-17-jdk

# 2. 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 3. 安装 Maven
sudo apt install maven

# 4. 验证安装
java -version
node -version
mvn -version
```

### 3. 数据库初始化

```powershell
# 1. 创建数据库
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS petshop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. 执行数据库迁移
mysql -u root -p petshop < migrations/V1__initial_schema.sql
mysql -u root -p petshop < migrations/V2__add_indexes.sql
mysql -u root -p petshop < migrations/V20260426__optimize_indexes.sql

# 3. 插入基础数据
mysql -u root -p petshop < migrations/data.sql
```

### 4. Redis 配置

```powershell
# 1. 启动 Redis
redis-server

# 2. 验证 Redis
redis-cli ping
# 应返回：PONG

# 3. 配置 Redis 密码（可选）
redis-cli CONFIG SET requirepass "your_password"
```

---

## 自动化部署

### 使用部署脚本

部署脚本 `deploy.ps1` 支持多环境部署，包括构建、测试、备份、部署、健康检查等完整流程。

#### 部署到开发环境

```powershell
.\deploy.ps1 -Environment dev
```

#### 部署到测试环境

```powershell
.\deploy.ps1 -Environment test
```

#### 部署到生产环境

```powershell
# 标准部署
.\deploy.ps1 -Environment prod

# 灰度部署（10% 流量）
.\deploy.ps1 -Environment prod -GrayScale 10

# 跳过测试部署
.\deploy.ps1 -Environment prod -SkipTests
```

#### 部署参数说明

| 参数 | 说明 | 默认值 |
|------|------|--------|
| -Environment | 部署环境（dev/test/prod） | dev |
| -SkipTests | 跳过测试 | false |
| -SkipBuild | 跳过构建 | false |
| -GrayScale | 灰度比例（0-100） | 0 |
| -Backup | 执行备份 | true |
| -RollbackVersion | 回滚到的版本 | - |

### Jenkins Pipeline 部署

#### 1. 配置 Jenkins

1. 安装必要插件：
   - Maven Integration
   - Git Plugin
   - Docker Plugin
   - Kubernetes Plugin

2. 配置全局工具：
   - JDK 17
   - Maven 3.8+
   - Node.js 18+
   - Docker

3. 配置凭证：
   - Git 凭证
   - Docker Registry 凭证
   - Kubernetes 凭证

#### 2. 创建 Pipeline

```groovy
pipeline {
    agent any
    
    environment {
        DOCKER_REGISTRY = 'registry.example.com'
        K8S_NAMESPACE = 'petshop-prod'
    }
    
    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', 
                    url: 'https://github.com/your-org/petshop.git',
                    credentialsId: 'git-credentials'
            }
        }
        
        stage('Build Backend') {
            steps {
                sh './mvnw clean package -DskipTests'
            }
        }
        
        stage('Build Frontend') {
            steps {
                dir('petshop-vue') {
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }
        
        stage('Unit Tests') {
            steps {
                sh './mvnw test'
                dir('petshop-vue') {
                    sh 'npm run test'
                }
            }
        }
        
        stage('Build Docker Image') {
            steps {
                script {
                    docker.build("${DOCKER_REGISTRY}/petshop-backend:${BUILD_NUMBER}")
                }
            }
        }
        
        stage('Push Docker Image') {
            steps {
                script {
                    docker.withRegistry("https://${DOCKER_REGISTRY}", 'docker-credentials') {
                        docker.image("${DOCKER_REGISTRY}/petshop-backend:${BUILD_NUMBER}").push()
                    }
                }
            }
        }
        
        stage('Deploy to Kubernetes') {
            steps {
                sh "kubectl apply -f deploy-k8s.yaml -n ${K8S_NAMESPACE}"
                sh "kubectl set image deployment/petshop-backend backend=${DOCKER_REGISTRY}/petshop-backend:${BUILD_NUMBER} -n ${K8S_NAMESPACE}"
            }
        }
        
        stage('Health Check') {
            steps {
                sh 'curl -f http://petshop-backend:8080/api/health'
            }
        }
    }
    
    post {
        success {
            echo '部署成功！'
        }
        failure {
            echo '部署失败，执行回滚！'
            sh "kubectl rollout undo deployment/petshop-backend -n ${K8S_NAMESPACE}"
        }
    }
}
```

---

## 手动部署

### 1. 后端部署

```powershell
# 1. 编译打包
cd e:\g\petshop
.\mvnw clean package -DskipTests

# 2. 备份旧版本
Copy-Item target\petshop-backend.jar target\petshop-backend.jar.backup

# 3. 停止服务
Get-Process java | Where-Object {$_.Path -like "*petshop*"} | Stop-Process -Force

# 4. 启动服务
java -jar -Dspring.profiles.active=prod target\petshop-backend.jar

# 5. 验证服务
Start-Sleep -Seconds 10
curl http://localhost:8080/api/health
```

### 2. 前端部署

```powershell
# 1. 构建前端
cd e:\g\petshop\petshop-vue
npm install
npm run build

# 2. 备份旧版本
Copy-Item dist dist.backup -Recurse

# 3. 部署到 Nginx
Copy-Item dist\* C:\nginx\html\petshop\ -Recurse -Force

# 4. 重启 Nginx
nginx -s reload

# 5. 验证
Start-Process "http://localhost/petshop"
```

### 3. Docker 部署

```powershell
# 1. 构建 Docker 镜像
docker-compose -f docker-compose.prod.yml build

# 2. 启动服务
docker-compose -f docker-compose.prod.yml up -d

# 3. 查看日志
docker-compose -f docker-compose.prod.yml logs -f

# 4. 验证服务
curl http://localhost:8080/api/health
```

---

## 回滚操作

### 使用部署脚本回滚

```powershell
# 回滚到上一个版本
.\deploy.ps1 -Environment prod -RollbackVersion previous

# 回滚到指定版本
.\deploy.ps1 -Environment prod -RollbackVersion v1.2.3
```

### 手动回滚

#### 后端回滚

```powershell
# 1. 停止当前服务
Get-Process java | Where-Object {$_.Path -like "*petshop*"} | Stop-Process -Force

# 2. 恢复备份
Move-Item target\petshop-backend.jar target\petshop-backend.jar.current -Force
Move-Item target\petshop-backend.jar.backup target\petshop-backend.jar -Force

# 3. 启动服务
java -jar -Dspring.profiles.active=prod target\petshop-backend.jar

# 4. 验证
curl http://localhost:8080/api/health
```

#### 数据库回滚

```powershell
# 1. 恢复备份
mysql -u root -p petshop < backup\petshop_backup_20260426.sql

# 2. 验证数据
mysql -u root -p petshop -e "SELECT COUNT(*) FROM merchant;"
```

### Kubernetes 回滚

```bash
# 查看回滚历史
kubectl rollout history deployment/petshop-backend -n petshop-prod

# 回滚到上一个版本
kubectl rollout undo deployment/petshop-backend -n petshop-prod

# 回滚到指定版本
kubectl rollout undo deployment/petshop-backend --to-revision=3 -n petshop-prod
```

---

## 健康检查

### 健康检查端点

| 端点 | 说明 | 返回 |
|------|------|------|
| `/api/health` | 应用健康检查 | UP/DOWN |
| `/api/health/db` | 数据库健康检查 | UP/DOWN |
| `/api/health/redis` | Redis 健康检查 | UP/DOWN |
| `/actuator/prometheus` | Prometheus 指标 | Metrics |

### 健康检查脚本

```powershell
# 健康检查脚本
$healthUrl = "http://localhost:8080/api/health"
$maxRetries = 5
$retryInterval = 5

for ($i = 1; $i -le $maxRetries; $i++) {
    try {
        $response = Invoke-RestMethod -Uri $healthUrl -Method Get -TimeoutSec 10
        if ($response.status -eq "UP") {
            Write-Host "健康检查通过" -ForegroundColor Green
            exit 0
        }
    } catch {
        Write-Host "健康检查失败 ($i/$maxRetries): $_" -ForegroundColor Yellow
        Start-Sleep -Seconds $retryInterval
    }
}

Write-Host "健康检查失败，服务不可用" -ForegroundColor Red
exit 1
```

---

## 故障排查

### 常见问题

#### 1. 服务启动失败

**问题**: 后端服务无法启动

**排查步骤**:
```powershell
# 1. 查看日志
Get-Content logs\petshop.log -Tail 100

# 2. 检查端口占用
netstat -ano | findstr :8080

# 3. 检查数据库连接
mysql -u root -p petshop -e "SELECT 1"

# 4. 检查 Redis 连接
redis-cli ping
```

**解决方案**:
- 释放被占用的端口
- 检查数据库和 Redis 配置
- 检查 JVM 内存配置

#### 2. 前端页面无法访问

**问题**: Nginx 返回 502 Bad Gateway

**排查步骤**:
```powershell
# 1. 查看 Nginx 日志
Get-Content C:\nginx\logs\error.log -Tail 50

# 2. 检查后端服务
curl http://localhost:8080/api/health

# 3. 检查 Nginx 配置
nginx -t

# 4. 重启 Nginx
nginx -s reload
```

**解决方案**:
- 确保后端服务正常运行
- 检查 Nginx 反向代理配置
- 重启 Nginx 服务

#### 3. 数据库连接失败

**问题**: Cannot get connection for URL

**排查步骤**:
```powershell
# 1. 检查 MySQL 服务
Get-Service MySQL80

# 2. 检查连接数
mysql -u root -p -e "SHOW PROCESSLIST"

# 3. 检查慢查询
mysql -u root -p -e "SELECT * FROM mysql.slow_log"

# 4. 检查 HikariCP 配置
Get-Content src\main\resources\application.yml | Select-String "hikari"
```

**解决方案**:
- 重启 MySQL 服务
- 优化慢查询 SQL
- 调整连接池配置

#### 4. Redis 连接超时

**问题**: Redis connection timed out

**排查步骤**:
```powershell
# 1. 检查 Redis 服务
Get-Service Redis

# 2. 检查 Redis 内存
redis-cli INFO memory

# 3. 检查 Redis 连接数
redis-cli CLIENT LIST | Measure-Object -Line

# 4. 检查 Redis 配置
Get-Content redis.windows.conf | Select-String "timeout"
```

**解决方案**:
- 清理 Redis 内存
- 调整超时配置
- 优化缓存策略

### 日志位置

| 组件 | 日志路径 |
|------|----------|
| 后端应用 | `logs\petshop.log` |
| Nginx | `C:\nginx\logs\error.log` |
| MySQL | `C:\ProgramData\MySQL\MySQL Server 8.0\Data\*.err` |
| Redis | `C:\Program Files\Redis\redis.log` |

---

## 性能优化建议

### 1. JVM 优化

```yaml
# application.yml
jvm:
  options: >
    -Xms4g
    -Xmx8g
    -XX:+UseG1GC
    -XX:MaxGCPauseMillis=200
    -XX:+HeapDumpOnOutOfMemoryError
```

### 2. 数据库优化

```sql
-- 添加索引
CREATE INDEX idx_merchant_status ON merchant(status);
CREATE INDEX idx_order_created ON product_order(created_at);

-- 优化查询
EXPLAIN SELECT * FROM merchant WHERE status = 'approved';
```

### 3. Redis 缓存

```java
@Cacheable(value = "merchants", key = "#id")
public Merchant getMerchantById(Long id) {
    return merchantRepository.findById(id).orElse(null);
}
```

---

## 监控告警

### Prometheus 指标

访问 `http://localhost:8080/actuator/prometheus` 查看应用指标。

### Grafana 仪表盘

访问 `http://localhost:3000` 查看监控仪表盘。

### 告警配置

编辑 `monitoring/alert_rules.yml` 配置告警规则。

---

## 联系支持

如遇到无法解决的问题，请联系：
- 技术支持邮箱：support@petshop.com
- 紧急联系电话：400-123-4567
- 工单系统：https://support.petshop.com

---

**文档版本**: v1.0  
**最后更新**: 2026-04-26  
**维护团队**: 平台技术部
