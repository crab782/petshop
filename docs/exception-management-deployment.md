# 异常处理模块部署文档

## 部署概述

本文档描述了异常处理模块的部署流程，包括前端部署、后端部署和配置说明。

**部署版本**: v1.0.0  
**部署日期**: 2024-01-20  
**部署环境**: 生产环境

---

## 一、前置要求

### 1.1 系统要求

- **操作系统**: Windows Server 2019+ / Linux (Ubuntu 20.04+)
- **Node.js**: 18.0+
- **Java**: 17+
- **MySQL**: 8.0+
- **Nginx**: 1.20+ (可选，用于反向代理)

### 1.2 依赖服务

- 后端 Spring Boot 服务已部署并运行
- MySQL 数据库已创建并初始化
- Redis 缓存服务（可选，用于性能优化）

---

## 二、数据库部署

### 2.1 创建数据库表

执行以下 SQL 脚本创建异常管理相关表：

```sql
-- 异常记录表
CREATE TABLE IF NOT EXISTS exception_record (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  type VARCHAR(50) NOT NULL COMMENT '异常类型：system/business/data/security/performance/other',
  level VARCHAR(50) NOT NULL COMMENT '异常级别：critical/major/minor/warning/info',
  status VARCHAR(50) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/processing/resolved/ignored/escalated',
  title VARCHAR(255) NOT NULL COMMENT '异常标题',
  description TEXT COMMENT '异常描述',
  module VARCHAR(100) COMMENT '所属模块',
  error_code VARCHAR(100) COMMENT '错误码',
  stack_trace TEXT COMMENT '堆栈跟踪',
  request_id VARCHAR(100) COMMENT '请求 ID',
  user_id BIGINT COMMENT '用户 ID',
  user_name VARCHAR(100) COMMENT '用户名',
  merchant_id BIGINT COMMENT '商家 ID',
  merchant_name VARCHAR(100) COMMENT '商家名',
  order_id BIGINT COMMENT '订单 ID',
  order_no VARCHAR(100) COMMENT '订单号',
  ip_address VARCHAR(50) COMMENT 'IP 地址',
  user_agent VARCHAR(500) COMMENT 'User-Agent',
  metadata TEXT COMMENT '元数据 (JSON)',
  occurred_at DATETIME NOT NULL COMMENT '发生时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  resolved_at DATETIME COMMENT '解决时间',
  resolved_by BIGINT COMMENT '解决人 ID',
  resolved_by_name VARCHAR(100) COMMENT '解决人姓名',
  assigned_to BIGINT COMMENT '处理人 ID',
  assigned_to_name VARCHAR(100) COMMENT '处理人姓名',
  assigned_at DATETIME COMMENT '分配时间',
  INDEX idx_type (type),
  INDEX idx_level (level),
  INDEX idx_status (status),
  INDEX idx_occurred_at (occurred_at),
  INDEX idx_assigned_to (assigned_to),
  INDEX idx_module (module)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='异常记录表';

-- 异常处理记录表
CREATE TABLE IF NOT EXISTS exception_handling_record (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  exception_id BIGINT NOT NULL COMMENT '异常 ID',
  handler_id BIGINT NOT NULL COMMENT '处理人 ID',
  handler_name VARCHAR(100) NOT NULL COMMENT '处理人姓名',
  action VARCHAR(50) NOT NULL COMMENT '操作类型：assign/process/resolve/ignore/escalate/comment',
  comment TEXT COMMENT '处理说明',
  attachments TEXT COMMENT '附件列表 (JSON)',
  handled_at DATETIME NOT NULL COMMENT '处理时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_exception_id (exception_id),
  INDEX idx_handler_id (handler_id),
  INDEX idx_handled_at (handled_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='异常处理记录表';

-- 异常规则配置表
CREATE TABLE IF NOT EXISTS exception_rule (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL COMMENT '规则名称',
  description TEXT COMMENT '规则描述',
  type VARCHAR(50) NOT NULL COMMENT '异常类型',
  level VARCHAR(50) NOT NULL COMMENT '异常级别',
  module VARCHAR(100) COMMENT '匹配模块',
  error_code_pattern VARCHAR(500) COMMENT '错误码正则表达式',
  keywords TEXT COMMENT '关键字列表 (JSON)',
  threshold INT DEFAULT 1 COMMENT '触发阈值',
  time_window INT DEFAULT 60 COMMENT '时间窗口 (秒)',
  auto_assign BOOLEAN DEFAULT FALSE COMMENT '是否自动分配',
  assigned_to BIGINT COMMENT '分配处理人 ID',
  notify_email BOOLEAN DEFAULT FALSE COMMENT '邮件通知',
  notify_sms BOOLEAN DEFAULT FALSE COMMENT '短信通知',
  notify_dingtalk BOOLEAN DEFAULT FALSE COMMENT '钉钉通知',
  escalation_level INT DEFAULT 1 COMMENT '升级级别',
  escalation_threshold INT DEFAULT 5 COMMENT '升级阈值',
  escalation_time INT DEFAULT 30 COMMENT '升级时间 (分钟)',
  enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  priority INT DEFAULT 0 COMMENT '优先级',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_type (type),
  INDEX idx_level (level),
  INDEX idx_enabled (enabled),
  INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='异常规则配置表';

-- 异常审计日志表
CREATE TABLE IF NOT EXISTS exception_audit_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  exception_id BIGINT COMMENT '异常 ID',
  rule_id BIGINT COMMENT '规则 ID',
  operator_id BIGINT NOT NULL COMMENT '操作人 ID',
  operator_name VARCHAR(100) NOT NULL COMMENT '操作人姓名',
  action VARCHAR(50) NOT NULL COMMENT '操作类型',
  target_type VARCHAR(50) NOT NULL COMMENT '目标类型：exception/rule/statistics',
  target_id BIGINT NOT NULL COMMENT '目标 ID',
  old_values TEXT COMMENT '旧值 (JSON)',
  new_values TEXT COMMENT '新值 (JSON)',
  comment TEXT COMMENT '备注',
  ip_address VARCHAR(50) COMMENT 'IP 地址',
  user_agent VARCHAR(500) COMMENT 'User-Agent',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_exception_id (exception_id),
  INDEX idx_rule_id (rule_id),
  INDEX idx_operator_id (operator_id),
  INDEX idx_action (action),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='异常审计日志表';
```

### 2.2 初始化数据

插入默认规则配置：

```sql
-- 插入默认异常规则
INSERT INTO exception_rule (name, description, type, level, threshold, time_window, enabled, priority) VALUES
('系统异常监控规则', '监控系统级异常', 'system', 'critical', 3, 300, TRUE, 10),
('业务异常监控规则', '监控业务异常', 'business', 'major', 5, 600, TRUE, 8),
('数据库异常规则', '监控数据库相关异常', 'system', 'critical', 1, 60, TRUE, 9);
```

---

## 三、后端部署

### 3.1 编译打包

```powershell
# 进入项目目录
cd e:\g\petshop

# 编译项目
./mvnw clean compile

# 运行测试
./mvnw test

# 打包
./mvnw clean package -DskipTests
```

### 3.2 配置文件

更新 `src/main/resources/application.yml`:

```yaml
# 异常管理配置
exception:
  management:
    enabled: true
    # 异常自动捕获
    auto-capture: true
    # 默认处理人
    default-handler-id: 1
    # 通知配置
    notification:
      email:
        enabled: true
        recipients: admin@petshop.com
      sms:
        enabled: false
      dingtalk:
        enabled: true
        webhook: https://oapi.dingtalk.com/robot/send?access_token=xxx
    # 升级配置
    escalation:
      enabled: true
      levels: 3
      default-threshold: 5
      default-time: 30
    # 统计配置
    statistics:
      enabled: true
      cache-expire: 300  # 缓存过期时间 (秒)
```

### 3.3 启动服务

```powershell
# 启动 Spring Boot 应用
./mvnw spring-boot:run

# 或使用 jar 包启动
java -jar target/petshop-1.0.0.jar
```

### 3.4 验证服务

```bash
# 检查服务是否启动成功
curl http://localhost:8080/api/admin/exceptions

# 预期返回
{
  "code": 200,
  "message": "success",
  "data": []
}
```

---

## 四、前端部署

### 4.1 安装依赖

```powershell
# 进入前端项目目录
cd e:\g\petshop\petshop-vue

# 安装依赖
npm install
```

### 4.2 配置环境变量

创建或更新 `petshop-vue/.env.production`:

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://api.pet-service.com
VITE_APP_TITLE=宠物服务平台
```

### 4.3 编译打包

```powershell
# 编译生产版本
npm run build

# 编译产物在 dist/ 目录
```

### 4.4 部署到 Web 服务器

#### 方案一：Nginx 部署

创建 Nginx 配置文件 `/etc/nginx/conf.d/petshop.conf`:

```nginx
server {
    listen 80;
    server_name pet-service.com;
    
    # 前端静态文件
    location / {
        root /var/www/petshop;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    # 后端 API 代理
    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    
    # 缓存配置
    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

部署步骤:

```bash
# 创建部署目录
sudo mkdir -p /var/www/petshop

# 复制编译产物
sudo cp -r dist/* /var/www/petshop/

# 设置权限
sudo chown -R www-data:www-data /var/www/petshop

# 重启 Nginx
sudo systemctl restart nginx
```

#### 方案二：Docker 部署

创建 `Dockerfile`:

```dockerfile
FROM nginx:alpine

COPY dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

构建和运行:

```bash
# 构建镜像
docker build -t petshop-frontend .

# 运行容器
docker run -d -p 80:80 --name petshop petshop-frontend
```

---

## 五、配置说明

### 5.1 前端路由配置

前端路由已配置完成，访问路径:

- 异常列表：`/admin/exceptions/list`
- 异常详情：`/admin/exceptions/:id`
- 异常统计：`/admin/exceptions/statistics`
- 异常规则：`/admin/exceptions/rules`
- 审计日志：`/admin/exceptions/audit`

### 5.2 菜单配置

在 `AdminLayout.vue` 中添加异常管理菜单项:

```vue
{
  title: '异常管理',
  icon: 'fa fa-exclamation-triangle',
  path: '/admin/exceptions',
  children: [
    { title: '异常列表', path: '/admin/exceptions/list' },
    { title: '异常统计', path: '/admin/exceptions/statistics' },
    { title: '异常规则', path: '/admin/exceptions/rules' },
    { title: '审计日志', path: '/admin/exceptions/audit' }
  ]
}
```

### 5.3 权限配置

需要配置以下权限:

| 权限代码 | 权限名称 | 说明 |
|----------|----------|------|
| exception:view | 异常查看 | 查看异常列表和详情 |
| exception:handle | 异常处理 | 处理异常（分配/解决/忽略） |
| exception:statistics | 异常统计 | 查看统计报表 |
| exception:rule:view | 规则查看 | 查看规则配置 |
| exception:rule:edit | 规则编辑 | 编辑规则配置 |
| exception:audit:view | 审计查看 | 查看审计日志 |

---

## 六、验证测试

### 6.1 功能验证

1. **访问异常列表页面**
   ```
   https://pet-service.com/admin/exceptions/list
   ```
   确认页面正常加载，显示异常数据

2. **查看异常详情**
   点击任意异常记录，确认详情页面显示完整信息

3. **处理异常**
   选择待处理异常，执行处理操作，确认状态更新

4. **查看统计报表**
   访问统计页面，确认图表正常显示

5. **配置规则**
   创建/编辑异常规则，确认规则生效

6. **查看审计日志**
   访问审计日志页面，确认操作记录完整

### 6.2 API 验证

```bash
# 测试异常列表 API
curl -H "Authorization: Bearer {token}" \
  https://api.pet-service.com/api/admin/exceptions

# 测试统计 API
curl -H "Authorization: Bearer {token}" \
  https://api.pet-service.com/api/admin/exceptions/statistics

# 测试规则列表 API
curl -H "Authorization: Bearer {token}" \
  https://api.pet-service.com/api/admin/exception-rules
```

---

## 七、监控和维护

### 7.1 日志监控

配置日志记录:

```yaml
logging:
  level:
    com.petshop.exception: DEBUG
    com.petshop.security: INFO
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: logs/exception-management.log
    max-size: 10MB
    max-history: 30
```

### 7.2 性能监控

监控指标:

- API 响应时间
- 异常捕获率
- 异常处理时长
- 规则触发次数

### 7.3 定期维护

1. **每周**: 检查待处理异常，及时处理
2. **每月**: 审查异常规则配置，优化规则
3. **每季度**: 分析异常趋势，提出改进建议
4. **每半年**: 清理历史数据，保留最近 6 个月

---

## 八、回滚方案

### 8.1 前端回滚

```bash
# 备份当前版本
cp -r /var/www/petshop /var/www/petshop.backup

# 恢复旧版本
rm -rf /var/www/petshop/*
cp -r dist/* /var/www/petshop/

# 或使用 Docker
docker stop petshop
docker rm petshop
docker run -d -p 80:80 --name petshop petshop-frontend:old-version
```

### 8.2 后端回滚

```bash
# 停止服务
systemctl stop petshop

# 恢复旧版本 jar 包
cp petshop-1.0.0.jar.backup petshop-1.0.0.jar

# 启动服务
systemctl start petshop
```

### 8.3 数据库回滚

```sql
-- 使用备份恢复
mysql -u root -p exception_db < exception_db.backup.sql
```

---

## 九、常见问题

### Q1: 页面加载后显示 404

**解决方案**:
- 检查 Nginx 配置中的 `try_files` 指令
- 确认前端路由模式（history/hash）
- 检查编译产物是否正确部署

### Q2: API 请求失败

**解决方案**:
- 检查后端服务是否运行
- 验证 API 基础 URL 配置
- 检查 CORS 配置
- 验证 JWT Token 是否有效

### Q3: 统计数据不准确

**解决方案**:
- 检查数据库表数据是否完整
- 清除统计缓存
- 验证统计 SQL 逻辑

### Q4: 规则不生效

**解决方案**:
- 检查规则是否启用
- 验证规则配置参数
- 查看规则匹配日志

---

## 十、联系支持

如遇到问题，请联系:

- **技术支持**: support@petshop.com
- **开发团队**: dev@petshop.com
- **紧急联系**: +86-xxx-xxxx-xxxx

---

**文档版本**: v1.0.0  
**最后更新**: 2024-01-20  
**维护团队**: DevOps Team
