# BI 系统部署指南

## 目录

1. [部署准备](#部署准备)
2. [环境要求](#环境要求)
3. [安装步骤](#安装步骤)
4. [配置说明](#配置说明)
5. [部署验证](#部署验证)
6. [故障排查](#故障排查)

---

## 部署准备

### 硬件资源规划

**最小配置**：
- CPU: 4 核
- 内存：8GB
- 硬盘：100GB
- 网络：100Mbps

**推荐配置**：
- CPU: 8 核
- 内存：16GB
- 硬盘：500GB SSD
- 网络：1Gbps

### 软件依赖

- JDK 17+
- MySQL 8.0+
- Redis 6.0+
- Node.js 18+
- Maven 3.8+

### 网络规划

**端口需求**：

| 服务 | 端口 | 说明 |
|------|------|------|
| 后端服务 | 8080 | Spring Boot 应用 |
| 前端服务 | 5173 | Vite 开发服务器 |
| MySQL | 3306 | 数据库 |
| Redis | 6379 | 缓存 |

**防火墙配置**：
- 开放 8080 端口（后端 API）
- 开放 5173 端口（前端开发）
- 开放 3306 端口（数据库，仅内网）
- 开放 6379 端口（Redis，仅内网）

---

## 环境要求

### 1. JDK 安装

**下载安装**：
```powershell
# 下载 JDK 17
# 访问 https://adoptium.net/ 下载

# 验证安装
java -version
```

**环境变量配置**：
```powershell
# 设置 JAVA_HOME
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"

# 添加到 PATH
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
```

### 2. MySQL 安装

**Docker 安装**：
```powershell
docker run -d `
  --name mysql `
  -p 3306:3306 `
  -e MYSQL_ROOT_PASSWORD=123456 `
  -v mysql-data:/var/lib/mysql `
  mysql:8.0
```

**配置优化**：
```sql
-- 创建数据库
CREATE DATABASE IF NOT EXISTS cg 
  DEFAULT CHARACTER SET utf8mb4 
  DEFAULT COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'petshop'@'%' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON cg.* TO 'petshop'@'%';
FLUSH PRIVILEGES;
```

### 3. Redis 安装

**Docker 安装**：
```powershell
docker run -d `
  --name redis `
  -p 6379:6379 `
  -v redis-data:/data `
  redis:6.0
```

### 4. Node.js 安装

**下载安装**：
```powershell
# 访问 https://nodejs.org/ 下载 LTS 版本

# 验证安装
node --version
npm --version
```

### 5. Maven 安装

**下载安装**：
```powershell
# 访问 https://maven.apache.org/download.cgi 下载

# 验证安装
mvn --version
```

---

## 安装步骤

### 1. 代码获取

**克隆代码**：
```powershell
cd E:\g
git clone <repository-url> petshop
cd petshop
```

### 2. 数据库初始化

**执行 SQL 脚本**：
```powershell
# 进入 migrations 目录
cd migrations

# 执行数据库迁移
mysql -h localhost -u root -p cg < 001_init.sql
mysql -h localhost -u root -p cg < 002_bi_tables.sql
```

**BI 系统表结构**：
```sql
-- BI 采集任务表
CREATE TABLE `bi_collection_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_name` varchar(100) NOT NULL COMMENT '任务名称',
  `task_type` varchar(50) NOT NULL COMMENT '任务类型',
  `cron_expression` varchar(50) DEFAULT NULL COMMENT 'Cron 表达式',
  `status` varchar(20) DEFAULT 'pending' COMMENT '状态',
  `is_enabled` tinyint DEFAULT 1 COMMENT '是否启用',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 采集任务';

-- BI 分析结果表
CREATE TABLE `bi_analysis_result` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `analysis_type` varchar(50) NOT NULL COMMENT '分析类型',
  `analysis_name` varchar(100) NOT NULL COMMENT '分析名称',
  `result_data` json DEFAULT NULL COMMENT '分析结果',
  `status` varchar(20) DEFAULT 'pending' COMMENT '状态',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 分析结果';

-- BI 报表表
CREATE TABLE `bi_report` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `report_code` varchar(50) NOT NULL COMMENT '报表编码',
  `report_name` varchar(100) NOT NULL COMMENT '报表名称',
  `report_type` varchar(50) NOT NULL COMMENT '报表类型',
  `business_domain` varchar(50) DEFAULT NULL COMMENT '业务域',
  `report_config` json DEFAULT NULL COMMENT '报表配置',
  `data_source_config` json DEFAULT NULL COMMENT '数据源配置',
  `status` int DEFAULT 0 COMMENT '状态：0-下架 1-发布',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_report_code` (`report_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 报表';

-- BI 告警规则表
CREATE TABLE `bi_alert_rule` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `rule_name` varchar(100) NOT NULL COMMENT '规则名称',
  `metric_code` varchar(50) NOT NULL COMMENT '指标编码',
  `rule_type` varchar(50) DEFAULT 'threshold' COMMENT '规则类型',
  `threshold` decimal(10,2) DEFAULT NULL COMMENT '阈值',
  `operator` varchar(10) DEFAULT NULL COMMENT '操作符',
  `alert_level` varchar(20) DEFAULT 'MEDIUM' COMMENT '告警级别',
  `is_enabled` tinyint DEFAULT 1 COMMENT '是否启用',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 告警规则';

-- BI 告警日志表
CREATE TABLE `bi_alert_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `rule_id` bigint NOT NULL COMMENT '规则 ID',
  `alert_level` varchar(20) DEFAULT 'MEDIUM' COMMENT '告警级别',
  `alert_content` text COMMENT '告警内容',
  `alert_data` json DEFAULT NULL COMMENT '告警数据',
  `is_handled` tinyint DEFAULT 0 COMMENT '是否已处理',
  `handled_at` datetime DEFAULT NULL COMMENT '处理时间',
  `handled_by` bigint DEFAULT NULL COMMENT '处理人',
  `remark` text COMMENT '处理说明',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rule_id` (`rule_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 告警日志';

-- BI 建议表
CREATE TABLE `bi_recommendation` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `type` varchar(50) NOT NULL COMMENT '类型',
  `business_domain` varchar(50) DEFAULT NULL COMMENT '业务域',
  `title` varchar(200) NOT NULL COMMENT '标题',
  `content` text COMMENT '内容',
  `suggestion` text COMMENT '建议',
  `priority` varchar(20) DEFAULT 'MEDIUM' COMMENT '优先级',
  `status` varchar(20) DEFAULT 'PENDING' COMMENT '状态',
  `feedback` text COMMENT '反馈',
  `adopted_by` bigint DEFAULT NULL COMMENT '采纳人',
  `adopted_at` datetime DEFAULT NULL COMMENT '采纳时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 建议';
```

### 3. 后端编译和打包

**编译项目**：
```powershell
cd E:\g\petshop

# 清理编译
mvn clean

# 编译项目
mvn compile

# 运行测试
mvn test

# 打包项目
mvn package -DskipTests
```

**编译输出**：
```
target/
  └── petshop-1.0.0.jar
```

### 4. 后端部署

**创建配置文件**：
```powershell
# 创建生产环境配置
cd src\main\resources

# 复制配置文件
copy application.yml application-prod.yml
```

**编辑生产环境配置** (`application-prod.yml`)：
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/cg?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
    username: petshop
    password: password
  
  redis:
    host: localhost
    port: 6379
    password: 
    database: 0

server:
  port: 8080

logging:
  level:
    root: INFO
    com.petshop: INFO
  file:
    name: logs/petshop.log
```

**启动后端服务**：
```powershell
# 方式 1: 使用 Maven
mvn spring-boot:run -Dspring-boot.run.profiles=prod

# 方式 2: 使用 JAR 包
java -jar target/petshop-1.0.0.jar --spring.profiles.active=prod

# 方式 3: 后台运行
nohup java -jar target/petshop-1.0.0.jar --spring.profiles.active=prod > logs/startup.log 2>&1 &
```

**验证启动**：
```powershell
# 检查进程
jps -l | grep petshop

# 检查端口
netstat -ano | findstr :8080

# 访问健康检查接口
curl http://localhost:8080/actuator/health
```

### 5. 前端部署

**安装依赖**：
```powershell
cd petshop-vue

# 安装依赖
npm install

# 或使用国内镜像
npm install --registry=https://registry.npmmirror.com
```

**配置环境变量**：

创建 `.env.production`：
```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://your-server-ip:8080
VITE_APP_TITLE=宠物服务平台 - BI 系统
```

**编译打包**：
```powershell
# 生产环境打包
npm run build

# 预览打包结果
npm run preview
```

**部署到 Web 服务器**：

使用 Nginx：
```nginx
server {
    listen 80;
    server_name bi.petshop.com;
    
    root /var/www/petshop-bi/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**启动前端服务**：
```powershell
# 开发环境
npm run dev

# 生产环境（使用 Nginx）
# 将 dist 目录复制到 Nginx 的 root 目录
```

---

## 配置说明

### 后端配置

**application.yml 核心配置**：

```yaml
# 数据源配置
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000

# Redis 配置
  redis:
    database: 0
    timeout: 5000ms
    lettuce:
      pool:
        max-active: 20
        max-idle: 10
        min-idle: 5

# MyBatis-Plus 配置
mybatis-plus:
  mapper-locations: classpath*:/mapper/**/*.xml
  type-aliases-package: com.petshop.entity
  configuration:
    map-underscore-to-camel-case: true
    cache-enabled: true
    log-impl: org.apache.ibatis.logging.slf4j.Slf4jImpl

# JWT 配置
jwt:
  secret: your-secret-key-here
  expiration: 7200000  # 2 小时
  prefix: Bearer 

# BI 系统配置
bi:
  collection:
    enabled: true
    default-cron: "0 0 * * * ?"  # 每小时执行
  analysis:
    cache-enabled: true
    cache-ttl: 3600  # 缓存 1 小时
  report:
    export-path: /data/exports
    max-rows: 10000
  alert:
    enabled: true
    check-interval: 60  # 每分钟检查一次
    notification:
      email-enabled: true
      sms-enabled: false

# 日志配置
logging:
  level:
    root: INFO
    com.petshop.service.bi: DEBUG
    com.petshop.controller.bi: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
```

### 前端配置

**vite.config.ts**：
```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'static',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['vue', 'vue-router', 'pinia', 'element-plus'],
          'echarts': ['echarts']
        }
      }
    }
  }
})
```

### 定时任务配置

**BI 数据采集定时任务**：
```yaml
# 用户数据采集 - 每小时执行
bi.collection.user.cron: 0 0 * * * ?

# 商家数据采集 - 每 2 小时执行
bi.collection.merchant.cron: 0 0 */2 * * ?

# 订单数据采集 - 实时（每 5 分钟）
bi.collection.order.cron: 0 */5 * * * ?

# 商品数据采集 - 每天凌晨执行
bi.collection.product.cron: 0 0 2 * * ?

# 评价数据采集 - 实时（每 10 分钟）
bi.collection.review.cron: 0 */10 * * * ?
```

---

## 部署验证

### 1. 后端健康检查

**检查接口**：
```bash
curl http://localhost:8080/actuator/health
```

**预期响应**：
```json
{
  "status": "UP",
  "components": {
    "db": {"status": "UP"},
    "redis": {"status": "UP"},
    "diskSpace": {"status": "UP"}
  }
}
```

### 2. 数据库连接检查

**检查接口**：
```bash
curl -H "Authorization: Bearer {token}" \
  http://localhost:8080/api/admin/bi/dashboard/overview
```

**预期响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalUsers": 1000,
    "totalRevenue": 50000,
    ...
  }
}
```

### 3. 前端访问检查

**浏览器访问**：
```
http://localhost:5173/admin/login
```

**验证项**：
- 页面正常加载
- 无 JavaScript 错误
- 能够正常登录
- BI 菜单可见

### 4. 功能验证

**数据采集验证**：
```bash
# 手动触发数据采集
curl -X POST -H "Authorization: Bearer {token}" \
  "http://localhost:8080/api/admin/bi/collection/manual?collectionType=user"
```

**分析功能验证**：
```bash
curl -H "Authorization: Bearer {token}" \
  "http://localhost:8080/api/admin/bi/analysis/users/growth?startDate=2024-01-01&endDate=2024-12-31"
```

**报表功能验证**：
```bash
curl -H "Authorization: Bearer {token}" \
  "http://localhost:8080/api/admin/bi/reports"
```

### 5. 性能验证

**压力测试**：
```bash
# 使用 Apache Bench
ab -n 1000 -c 10 http://localhost:8080/api/admin/bi/dashboard/overview
```

**预期指标**：
- 响应时间 < 1 秒
- 错误率 < 0.1%
- 吞吐量 > 100 req/s

---

## 故障排查

### 常见问题

#### 1. 后端启动失败

**问题**: 端口被占用
```
Error: Port 8080 was already in use.
```

**解决方案**：
```powershell
# 查找占用端口的进程
netstat -ano | findstr :8080

# 终止进程
taskkill /F /PID <PID>

# 或修改配置使用其他端口
server.port=8081
```

**问题**: 数据库连接失败
```
com.mysql.cj.jdbc.exceptions.CommunicationsException: Communications link failure
```

**解决方案**：
1. 检查 MySQL 是否启动
2. 验证数据库连接配置
3. 检查防火墙设置
4. 测试数据库连接：
```bash
mysql -h localhost -u petshop -p
```

#### 2. 前端编译失败

**问题**: 依赖安装失败
```
npm ERR! code ERESOLVE
```

**解决方案**：
```powershell
# 清除缓存
npm cache clean --force

# 删除 node_modules
rm -rf node_modules package-lock.json

# 重新安装
npm install --legacy-peer-deps
```

**问题**: 编译内存不足
```
<--- Last few GCs --->
FATAL ERROR: Ineffective mark-compacts near heap limit
```

**解决方案**：
```powershell
# 增加 Node.js 内存限制
$env:NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

#### 3. 前端无法访问后端

**问题**: CORS 错误
```
Access to XMLHttpRequest at 'http://localhost:8080/api/...' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**解决方案**：
检查后端 CORS 配置：
```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

**问题**: 代理配置错误
```
404 Not Found
```

**解决方案**：
检查 Vite 代理配置：
```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true
    }
  }
}
```

#### 4. 数据采集失败

**问题**: 采集任务执行失败
```
BiCollectionException: Data source connection failed
```

**解决方案**：
1. 检查数据源表是否存在
2. 验证数据库权限
3. 查看采集日志：
```sql
SELECT * FROM bi_collection_log 
WHERE status = 'failed' 
ORDER BY created_at DESC 
LIMIT 10;
```

**问题**: 采集超时
```
TimeoutException: Collection task timeout
```

**解决方案**：
1. 优化 SQL 查询
2. 增加超时时间：
```yaml
bi:
  collection:
    timeout: 300  # 5 分钟
```
3. 分批次采集

#### 5. 报表导出失败

**问题**: 导出文件为空
```
ExportException: No data to export
```

**解决方案**：
1. 检查查询条件
2. 验证数据是否存在
3. 查看导出日志

**问题**: 内存溢出
```
OutOfMemoryError: Java heap space
```

**解决方案**：
1. 增加 JVM 内存：
```bash
java -Xmx4g -jar petshop.jar
```
2. 限制导出行数：
```yaml
bi:
  report:
    max-rows: 10000
```
3. 使用异步导出

### 日志查看

**后端日志**：
```powershell
# 查看最新日志
tail -f logs/petshop.log

# 搜索错误
grep ERROR logs/petshop.log

# 查看 BI 相关日志
grep "com.petshop.service.bi" logs/petshop.log
```

**前端日志**：
- 浏览器开发者工具 Console
- Vite 终端输出

### 监控告警

**系统监控**：
- CPU 使用率
- 内存使用率
- 磁盘使用率
- 网络流量

**应用监控**：
- JVM 内存
- GC 情况
- 线程数
- 数据库连接池

**业务监控**：
- 采集任务执行率
- 分析任务成功率
- 报表导出成功率
- 告警触发次数

---

## 附录

### 相关文档

- [用户指南](./USER_GUIDE.md)
- [API 文档](./API_DOCUMENTATION.md)
- [维护手册](./MAINTENANCE.md)

### 部署检查清单

- [ ] JDK 安装和配置
- [ ] MySQL 安装和初始化
- [ ] Redis 安装和配置
- [ ] Node.js 安装
- [ ] 代码获取
- [ ] 数据库表创建
- [ ] 后端编译
- [ ] 后端配置
- [ ] 后端启动
- [ ] 前端依赖安装
- [ ] 前端配置
- [ ] 前端编译
- [ ] 前端部署
- [ ] 功能验证
- [ ] 性能测试

### 版本信息

- 文档版本：v1.0
- 最后更新：2024-01-01
