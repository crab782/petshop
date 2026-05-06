# 宠物服务平台移动端 (petshop-uniapp) - 部署指南

**版本号**: v1.0.0  
**文档版本**: v1.0  
**更新日期**: 2026-05-06  
**适用环境**: 开发环境 / 测试环境 / 生产环境

---

## 目录

1. [环境要求](#环境要求)
2. [环境配置](#环境配置)
3. [部署流程](#部署流程)
4. [验证流程](#验证流程)
5. [常见问题](#常见问题)

---

## 环境要求

### 1. 服务器要求

#### 1.1 开发环境

| 资源配置 | 最低配置 | 推荐配置 |
|---------|---------|---------|
| **CPU** | 2 核 | 4 核 |
| **内存** | 4GB | 8GB |
| **磁盘** | 50GB | 100GB SSD |
| **带宽** | 5Mbps | 10Mbps |
| **操作系统** | Windows 10+ / macOS 11+ / Linux | Windows 10+ / macOS 11+ / Linux |

#### 1.2 测试环境

| 资源配置 | 最低配置 | 推荐配置 |
|---------|---------|---------|
| **CPU** | 4 核 | 8 核 |
| **内存** | 8GB | 16GB |
| **磁盘** | 100GB | 200GB SSD |
| **带宽** | 10Mbps | 50Mbps |
| **操作系统** | CentOS 7.9+ / Ubuntu 20.04+ | CentOS 7.9+ / Ubuntu 20.04+ |

#### 1.3 生产环境

| 资源配置 | 最低配置 | 推荐配置 | 高可用配置 |
|---------|---------|---------|-----------|
| **CPU** | 8 核 | 16 核 | 16 核 × 2 (负载均衡) |
| **内存** | 16GB | 32GB | 32GB × 2 |
| **磁盘** | 200GB SSD | 500GB SSD | 500GB SSD × 2 |
| **带宽** | 50Mbps | 100Mbps | 200Mbps (CDN 加速) |
| **操作系统** | CentOS 7.9+ / Ubuntu 20.04+ | CentOS 7.9+ / Ubuntu 20.04+ | CentOS 7.9+ / Ubuntu 20.04+ |

### 2. 软件要求

#### 2.1 基础软件

| 软件 | 版本要求 | 用途 | 备注 |
|-----|---------|------|------|
| **Node.js** | 18.x LTS | 前端构建 | 必需 |
| **npm** | 9.x+ | 包管理 | 必需 |
| **Git** | 2.x+ | 版本控制 | 必需 |
| **Nginx** | 1.20+ | Web 服务器 | 必需 |
| **JDK** | 17+ | 后端运行 | 后端需要 |

#### 2.2 数据库和中间件

| 软件 | 版本要求 | 用途 | 端口 |
|-----|---------|------|------|
| **MySQL** | 8.0+ | 主数据库 | 3306 |
| **Redis** | 5.0+ | 缓存/会话 | 6379 |
| **RabbitMQ** | 3.9+ | 消息队列 (可选) | 5672 |
| **Elasticsearch** | 7.x+ | 搜索引擎 (可选) | 9200 |

#### 2.3 构建工具

| 工具 | 版本 | 用途 | 安装命令 |
|-----|-----|------|---------|
| **Vite** | 5.x | 构建工具 | `npm install -g vite` |
| **TypeScript** | 5.x | 类型检查 | `npm install -g typescript` |
| **pnpm** | 8.x | 包管理 (可选) | `npm install -g pnpm` |

### 3. 网络要求

#### 3.1 端口开放

| 端口 | 协议 | 用途 | 开放范围 |
|-----|------|------|---------|
| 80 | TCP | HTTP | 公网 |
| 443 | TCP | HTTPS | 公网 |
| 22 | TCP | SSH | 内网/指定 IP |
| 3306 | TCP | MySQL | 内网 |
| 6379 | TCP | Redis | 内网 |

#### 3.2 域名配置

| 域名类型 | 示例 | 用途 | DNS 记录 |
|---------|------|------|---------|
| **主域名** | m.pet-service.com | 移动端 H5 | A 记录 |
| **API 域名** | api.pet-service.com | API 接口 | CNAME 记录 |
| **CDN 域名** | cdn.pet-service.com | 静态资源 | CNAME 记录 |
| **管理域名** | admin.pet-service.com | 管理后台 | A 记录 |

### 4. 安全要求

#### 4.1 基础安全

- [ ] 防火墙配置完成
- [ ] SSH 密钥认证配置
- [ ] 关闭不必要的端口和服务
- [ ] 安装安全补丁
- [ ] 配置日志审计

#### 4.2 应用安全

- [ ] HTTPS 证书配置
- [ ] CORS 策略配置
- [ ] CSRF 防护配置
- [ ] XSS 防护配置
- [ ] SQL 注入防护配置

---

## 环境配置

### 1. 开发环境配置

#### 1.1 安装 Node.js

**Windows/macOS**:
```bash
# 下载安装 Node.js LTS 版本
# 下载地址：https://nodejs.org/

# 验证安装
node -v
npm -v
```

**Linux**:
```bash
# 使用 nvm 安装
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# 验证安装
node -v
npm -v
```

#### 1.2 安装依赖

```bash
# 进入项目目录
cd petshop-uniapp

# 安装依赖
npm install

# 或使用 pnpm
pnpm install
```

#### 1.3 环境配置文件

创建 `.env.development` 文件:

```bash
# 开发环境配置
VITE_APP_TITLE=宠物服务平台 - 开发环境
VITE_API_BASE_URL=http://localhost:8080
VITE_USE_MOCK=false
VITE_MOCK_DELAY=200
VITE_ENABLE_CONSOLE=true
VITE_LOG_LEVEL=debug
VITE_MAP_KEY=你的地图 API 密钥
VITE_WECHAT_APPID=你的微信小程序 AppID
```

#### 1.4 启动开发服务器

```bash
# H5 开发模式
npm run dev:h5

# 微信小程序开发模式
npm run dev:mp-weixin

# App 开发模式
npm run dev:app
```

访问地址：
- H5: http://localhost:5173
- 小程序：使用微信开发者工具打开 `dist/dev/mp-weixin`

### 2. 测试环境配置

#### 2.1 服务器初始化

```bash
# 更新系统包
sudo yum update -y  # CentOS
sudo apt update -y  # Ubuntu

# 安装基础软件
sudo yum install -y nginx git curl wget  # CentOS
sudo apt install -y nginx git curl wget  # Ubuntu

# 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -  # CentOS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo bash -  # Ubuntu
sudo yum install -y nodejs  # CentOS
sudo apt install -y nodejs  # Ubuntu

# 验证安装
node -v
npm -v
```

#### 2.2 部署代码

```bash
# 克隆代码
cd /var/www
git clone https://github.com/your-org/petshop-uniapp.git
cd petshop-uniapp

# 切换到测试分支
git checkout test

# 安装依赖
npm install
```

#### 2.3 环境配置

创建 `.env.test` 文件:

```bash
# 测试环境配置
VITE_APP_TITLE=宠物服务平台 - 测试环境
VITE_API_BASE_URL=https://test-api.pet-service.com
VITE_USE_MOCK=false
VITE_ENABLE_CONSOLE=false
VITE_LOG_LEVEL=info
VITE_MAP_KEY=你的地图 API 密钥
VITE_WECHAT_APPID=你的微信小程序测试 AppID
```

#### 2.4 构建项目

```bash
# 构建 H5 版本
npm run build:h5

# 构建微信小程序
npm run build:mp-weixin

# 构建 App
npm run build:app
```

#### 2.5 Nginx 配置

创建 Nginx 配置文件 `/etc/nginx/conf.d/petshop-test.conf`:

```nginx
server {
    listen 80;
    server_name test-m.pet-service.com;
    
    root /var/www/petshop-uniapp/dist/build/h5;
    index index.html;
    
    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    gzip_min_length 1000;
    
    # 缓存配置
    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
    
    # HTML 不缓存
    location ~* \.html$ {
        expires -1;
        add_header Cache-Control "no-store, no-cache, must-revalidate";
    }
    
    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 访问日志
    access_log /var/log/nginx/petshop-test-access.log;
    error_log /var/log/nginx/petshop-test-error.log;
}
```

启动 Nginx:

```bash
# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx

# 设置开机自启
sudo systemctl enable nginx
```

### 3. 生产环境配置

#### 3.1 服务器准备

建议使用云服务器 (阿里云、腾讯云、AWS 等) 或自建机房。

**基础配置**:
- CPU: 16 核
- 内存：32GB
- 磁盘：500GB SSD
- 带宽：100Mbps
- 操作系统：CentOS 7.9 或 Ubuntu 20.04 LTS

#### 3.2 高可用架构

```
                    ┌─────────────┐
                    │   用户请求   │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  负载均衡器  │
                    │  (SLB/Nginx) │
                    └──────┬──────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
    ┌───────▼───────┐ ┌───▼───────┐ ┌───▼───────┐
    │  Web 服务器 1   │ │ Web 服务器 2 │ │ Web 服务器 3 │
    │   (192.168.1.10)│ │(192.168.1.11)│ │(192.168.1.12)│
    └───────┬───────┘ └───┬───────┘ └───┬───────┘
            │              │              │
            └──────────────┼──────────────┘
                           │
                    ┌──────▼──────┐
                    │  共享存储    │
                    │  (OSS/CDN)  │
                    └─────────────┘
```

#### 3.3 环境配置

创建 `.env.production` 文件:

```bash
# 生产环境配置
VITE_APP_TITLE=宠物服务平台
VITE_API_BASE_URL=https://api.pet-service.com
VITE_USE_MOCK=false
VITE_ENABLE_CONSOLE=false
VITE_LOG_LEVEL=error
VITE_MAP_KEY=生产环境地图 API 密钥
VITE_WECHAT_APPID=生产环境微信小程序 AppID
VITE_SENTRY_DSN=你的 Sentry DSN
VITE_ANALYTICS_ID=你的统计代码 ID
```

#### 3.4 构建优化

```bash
# 安装依赖
npm install --production

# 构建 H5 (生产环境)
npm run build:h5

# 分析构建产物
npm run build:h5 -- --mode=analysis
```

#### 3.5 CDN 配置

**阿里云 CDN 配置示例**:

1. 登录阿里云 CDN 控制台
2. 添加域名 `cdn.pet-service.com`
3. 配置源站为 OSS Bucket 或服务器 IP
4. 配置缓存规则:
   - 图片/视频：缓存 30 天
   - CSS/JS: 缓存 7 天
   - HTML: 不缓存
5. 配置 HTTPS 证书
6. 启用智能压缩

**Nginx CDN 回源配置**:

```nginx
server {
    listen 80;
    server_name cdn.pet-service.com;
    
    location / {
        proxy_pass http://oss_bucket_name.oss-cn-hangzhou.aliyuncs.com;
        proxy_set_header Host oss_bucket_name.oss-cn-hangzhou.aliyuncs.com;
        proxy_cache_valid 200 302 30d;
        proxy_cache_valid 404 1m;
    }
}
```

#### 3.6 HTTPS 配置

**Let's Encrypt 免费证书**:

```bash
# 安装 Certbot
sudo yum install certbot python3-certbot-nginx -y  # CentOS
sudo apt install certbot python3-certbot-nginx -y  # Ubuntu

# 申请证书
sudo certbot --nginx -d m.pet-service.com -d www.pet-service.com

# 自动续期
sudo crontab -e
# 添加：0 3 * * * certbot renew --quiet
```

**Nginx HTTPS 配置**:

```nginx
server {
    listen 443 ssl http2;
    server_name m.pet-service.com;
    
    ssl_certificate /etc/letsencrypt/live/m.pet-service.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/m.pet-service.com/privkey.pem;
    
    # SSL 优化
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    root /var/www/petshop-uniapp/dist/build/h5;
    index index.html;
    
    # ... 其他配置
}

# HTTP 强制跳转 HTTPS
server {
    listen 80;
    server_name m.pet-service.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 部署流程

### 1. 构建部署流程

#### 1.1 本地构建

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 安装依赖
npm install

# 3. 类型检查
npm run type-check

# 4. 运行测试
npm run test:run
npm run test:e2e

# 5. 构建生产版本
npm run build:h5

# 6. 验证构建产物
ls -lh dist/build/h5/
```

#### 1.2 上传部署

**方式一：SCP 上传**

```bash
# 上传构建产物
scp -r dist/build/h5/* user@server:/var/www/petshop-h5/

# 验证上传
ssh user@server "ls -lh /var/www/petshop-h5/"
```

**方式二：Rsync 同步**

```bash
# 同步文件 (推荐，支持增量更新)
rsync -avz --delete dist/build/h5/ user@server:/var/www/petshop-h5/

# 测试模式 (先查看会同步哪些文件)
rsync -avzn --delete dist/build/h5/ user@server:/var/www/petshop-h5/
```

**方式三：FTP/SFTP**

```bash
# 使用 lftp 批量上传
lftp -u username,password sftp://server << EOF
mirror --reverse dist/build/h5/ /var/www/petshop-h5/
bye
EOF
```

#### 1.3 自动化部署脚本

创建 `deploy.sh` 脚本:

```bash
#!/bin/bash

# 部署配置
SERVER_USER="deploy"
SERVER_HOST="your.server.com"
SERVER_PATH="/var/www/petshop-h5"
BACKUP_PATH="/var/www/petshop-h5-backup"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== 开始部署 ===${NC}"

# 1. 构建
echo -e "${YELLOW}1. 构建项目...${NC}"
npm install
npm run type-check
npm run test:run
npm run build:h5

if [ $? -ne 0 ]; then
    echo -e "${RED}构建失败，终止部署${NC}"
    exit 1
fi

# 2. 备份
echo -e "${YELLOW}2. 备份当前版本...${NC}"
ssh ${SERVER_USER}@${SERVER_HOST} "cp -r ${SERVER_PATH} ${BACKUP_PATH}-$(date +%Y%m%d-%H%M%S)"

# 3. 上传
echo -e "${YELLOW}3. 上传文件...${NC}"
rsync -avz --delete dist/build/h5/ ${SERVER_USER}@${SERVER_HOST}:${SERVER_PATH}/

if [ $? -ne 0 ]; then
    echo -e "${RED}上传失败，开始回滚${NC}"
    # 回滚逻辑
    exit 1
fi

# 4. 验证
echo -e "${YELLOW}4. 验证部署...${NC}"
ssh ${SERVER_USER}@${SERVER_HOST} "curl -f http://localhost/ || exit 1"

if [ $? -ne 0 ]; then
    echo -e "${RED}验证失败，开始回滚${NC}"
    # 回滚逻辑
    exit 1
fi

echo -e "${GREEN}=== 部署成功 ===${NC}"
```

### 2. CI/CD 部署

#### 2.1 GitHub Actions 配置

创建 `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3
        
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Type check
        run: npm run type-check
        
      - name: Run tests
        run: |
          npm run test:run
          npm run test:e2e -- --reporter=junit
          
      - name: Build
        run: npm run build:h5
        env:
          VITE_API_BASE_URL: ${{ secrets.PRODUCTION_API_URL }}
          
      - name: Deploy to server
        uses: easingthemes/ssh-deploy@v3
        with:
          SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
          REMOTE_HOST: ${{ secrets.PRODUCTION_SERVER }}
          REMOTE_USER: deploy
          SOURCE: "dist/build/h5/"
          TARGET: "/var/www/petshop-h5"
          EXCLUDE: "/dist/,/node_modules/"
          
      - name: Notify success
        if: success()
        run: |
          curl -X POST ${{ secrets.WEBHOOK_URL }} \
            -H "Content-Type: application/json" \
            -d '{"text": "✅ 部署成功！"}'
            
      - name: Notify failure
        if: failure()
        run: |
          curl -X POST ${{ secrets.WEBHOOK_URL }} \
            -H "Content-Type: application/json" \
            -d '{"text": "❌ 部署失败！"}'
```

#### 2.2 Jenkins Pipeline

创建 `Jenkinsfile`:

```groovy
pipeline {
    agent any
    
    environment {
        NODE_VERSION = '18'
        SERVER_HOST = 'your.server.com'
        SERVER_USER = 'deploy'
        SERVER_PATH = '/var/www/petshop-h5'
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Install') {
            steps {
                sh '''
                    node -v
                    npm -v
                    npm ci
                '''
            }
        }
        
        stage('Type Check') {
            steps {
                sh 'npm run type-check'
            }
        }
        
        stage('Test') {
            steps {
                sh 'npm run test:run'
                junit 'test-reports/*.xml'
            }
        }
        
        stage('Build') {
            steps {
                sh 'npm run build:h5'
                archiveArtifacts artifacts: 'dist/build/h5/**/*', fingerprint: true
            }
        }
        
        stage('Deploy') {
            steps {
                script {
                    def timestamp = new Date().format('yyyyMMdd-HHmmss')
                    sh """
                        ssh ${SERVER_USER}@${SERVER_HOST} "cp -r ${SERVER_PATH} ${SERVER_PATH}-backup-${timestamp}"
                        rsync -avz --delete dist/build/h5/ ${SERVER_USER}@${SERVER_HOST}:${SERVER_PATH}/
                        ssh ${SERVER_USER}@${SERVER_HOST} "curl -f http://localhost/ || exit 1"
                    """
                }
            }
        }
    }
    
    post {
        success {
            echo '部署成功！'
        }
        failure {
            echo '部署失败！'
            // 回滚逻辑
        }
    }
}
```

### 3. 小程序部署

#### 3.1 微信小程序部署

```bash
# 1. 构建小程序
npm run build:mp-weixin

# 2. 上传代码 (使用微信开发者工具 CLI)
# 安装 CLI
npm install -g @cloudbase/cli

# 登录
tcb login

# 上传代码
tcb framework upload \
  --env your-env-id \
  --path dist/dev/mp-weixin \
  --desc "版本 v1.0.0" \
  --version "1.0.0"
```

#### 3.2 小程序版本管理

1. **开发版**: 直接上传，扫码预览
2. **体验版**: 上传后设置为体验版，体验成员可访问
3. **审核版**: 提交审核，等待微信官方审核
4. **正式版**: 审核通过后发布

**提审注意事项**:
- 确保小程序类目与服务匹配
- 准备相关资质证明
- 填写详细的功能介绍
- 测试账号准备

### 4. App 部署

#### 4.1 iOS App 部署

```bash
# 1. 构建 iOS App
npm run build:app-ios

# 2. 使用 Xcode Archive
# 打开 Xcode，选择 Product -> Archive

# 3. 上传到 App Store Connect
# 在 Organizer 中点击 "Distribute App"

# 4. 使用 Fastlane 自动化
bundle exec fastlane ios beta
```

#### 4.2 Android App 部署

```bash
# 1. 构建 Android App
npm run build:app-android

# 2. 签名打包
# 配置 keystore
# 使用 build.json 配置签名

# 3. 上传到应用商店
# 华为、小米、OPPO、vivo 等应用市场
```

### 5. 数据库迁移

#### 5.1 迁移脚本

创建数据库迁移脚本 `migrations/v1.0.0.sql`:

```sql
-- 版本：v1.0.0
-- 日期：2026-05-06
-- 说明：初始化数据库

-- 创建数据库
CREATE DATABASE IF NOT EXISTS petshop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE petshop;

-- 创建表
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `status` tinyint(4) DEFAULT 1,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入初始数据
INSERT INTO `admin_users` (`username`, `password`, `role`) VALUES
('admin', '$2a$10$...', 'SUPER_ADMIN');
```

#### 5.2 执行迁移

```bash
# 方式一：命令行执行
mysql -u root -p < migrations/v1.0.0.sql

# 方式二：使用迁移工具
npm run db:migrate

# 方式三：使用 Flyway/Liquibase
flyway migrate
```

---

## 验证流程

### 1. 功能验证

#### 1.1 冒烟测试清单

```bash
# 核心功能验证
□ 首页加载正常
□ 用户注册登录正常
□ 商品浏览搜索正常
□ 购物车功能正常
□ 下单支付正常
□ 订单管理正常
□ 预约服务正常
□ 消息通知正常
□ 客服功能正常
□ 设置功能正常
```

#### 1.2 API 验证

```bash
# 使用 curl 验证 API
# 健康检查
curl https://api.pet-service.com/health

# 认证接口
curl -X POST https://api.pet-service.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"13800138000","password":"123456"}'

# 商品接口
curl https://api.pet-service.com/api/products

# 订单接口
curl https://api.pet-service.com/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 2. 性能验证

#### 2.1 加载性能测试

```bash
# 使用 Lighthouse
npm install -g lighthouse
lighthouse https://m.pet-service.com --view

# 使用 WebPageTest
# 访问 https://www.webpagetest.org/ 进行测试

# 使用 PageSpeed Insights
# 访问 https://pagespeed.web.dev/ 进行测试
```

#### 2.2 压力测试

```bash
# 使用 Apache Bench
ab -n 1000 -c 100 https://m.pet-service.com/

# 使用 wrk
wrk -t12 -c400 -d30s https://m.pet-service.com/

# 使用 JMeter
# 使用 JMeter GUI 创建测试计划并执行
```

### 3. 监控验证

#### 3.1 监控面板检查

- [ ] Grafana 监控面板正常
- [ ] Prometheus 数据采集正常
- [ ] Sentry 错误收集正常
- [ ] 业务监控数据正常

#### 3.2 告警测试

```bash
# 测试告警发送
# 1. 手动触发告警
# 2. 验证告警通知是否收到
# 3. 验证告警内容是否准确
```

---

## 常见问题

### 1. 构建问题

#### 问题 1: Node 版本不兼容

**现象**:
```
Error: Unsupported engine for petshop-uniapp@1.0.0
```

**解决方案**:
```bash
# 使用 nvm 切换 Node 版本
nvm install 18
nvm use 18
npm install
```

#### 问题 2: 依赖安装失败

**现象**:
```
npm ERR! code ENOENT
npm ERR! syscall open
npm ERR! path /package.json
```

**解决方案**:
```bash
# 清理缓存
npm cache clean --force

# 删除 node_modules
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

#### 问题 3: TypeScript 类型错误

**现象**:
```
error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'
```

**解决方案**:
```bash
# 检查类型定义
# 修复类型错误
# 或使用 @ts-ignore 临时忽略 (不推荐)
```

### 2. 部署问题

#### 问题 1: Nginx 启动失败

**现象**:
```
nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)
```

**解决方案**:
```bash
# 查看占用端口的进程
sudo lsof -i :80

# 停止占用的服务
sudo systemctl stop apache2

# 或修改 Nginx 端口
sudo vim /etc/nginx/sites-available/default
# 修改 listen 端口

# 重启 Nginx
sudo systemctl restart nginx
```

#### 问题 2: 跨域问题

**现象**:
```
Access to XMLHttpRequest at 'https://api.pet-service.com' from origin 'https://m.pet-service.com' has been blocked by CORS policy
```

**解决方案**:
```nginx
# Nginx 配置 CORS
location /api/ {
    proxy_pass https://api.pet-service.com;
    
    # CORS 配置
    add_header Access-Control-Allow-Origin *;
    add_header Access-Control-Allow-Methods 'GET, POST, OPTIONS, PUT, DELETE';
    add_header Access-Control-Allow-Headers 'DNT,X-Mx-ReqToken,Keep-Alive,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Authorization';
    
    if ($request_method = 'OPTIONS') {
        return 204;
    }
}
```

#### 问题 3: 静态资源 404

**现象**:
```
GET https://m.pet-service.com/assets/js/app.js 404 (Not Found)
```

**解决方案**:
```bash
# 检查文件是否存在
ls -lh /var/www/petshop-h5/assets/js/

# 检查 Nginx 配置
sudo nginx -t

# 检查文件权限
sudo chown -R nginx:nginx /var/www/petshop-h5/
sudo chmod -R 755 /var/www/petshop-h5/

# 重启 Nginx
sudo systemctl restart nginx
```

### 3. 运行时问题

#### 问题 1: 白屏问题

**现象**: 页面加载后显示白屏

**排查步骤**:
```bash
# 1. 检查浏览器控制台错误
# 2. 检查网络请求
# 3. 检查 API 接口
# 4. 检查资源加载

# 常见原因:
# - JavaScript 错误
# - API 接口失败
# - 资源加载失败
# - 路由配置错误
```

**解决方案**:
```javascript
// 添加全局错误处理
window.onerror = function(msg, url, line, col, error) {
  console.error('Global error:', error);
  // 上报错误到 Sentry
};
```

#### 问题 2: 登录态失效

**现象**: 用户登录后很快被登出

**排查步骤**:
```bash
# 1. 检查 Token 有效期
# 2. 检查 Token 刷新逻辑
# 3. 检查 Cookie 配置
# 4. 检查服务器会话配置
```

**解决方案**:
```javascript
// Token 自动刷新
const refreshToken = async () => {
  try {
    const response = await api.post('/auth/refresh');
    localStorage.setItem('token', response.data.token);
  } catch (error) {
    // 跳转到登录页
    router.push('/login');
  }
};

// 定时刷新
setInterval(refreshToken, 30 * 60 * 1000); // 30 分钟
```

#### 问题 3: 支付失败

**现象**: 用户支付时提示失败

**排查步骤**:
```bash
# 1. 检查支付参数
# 2. 检查支付签名
# 3. 检查支付回调
# 4. 检查网络环境
```

**解决方案**:
```javascript
// 支付错误处理
const handlePayment = async (orderId) => {
  try {
    const result = await api.post('/payment/create', { orderId });
    // 调用微信支付
    wx.requestPayment(result.data);
  } catch (error) {
    // 显示错误提示
    uni.showToast({
      title: error.message || '支付失败',
      icon: 'none'
    });
    // 记录错误日志
    reportError(error);
  }
};
```

### 4. 性能问题

#### 问题 1: 首屏加载慢

**优化方案**:
```bash
# 1. 启用 Gzip 压缩
# 2. 启用 CDN 加速
# 3. 图片懒加载
# 4. 代码分割
# 5. 减少 HTTP 请求
# 6. 优化资源体积
```

#### 问题 2: 列表滚动卡顿

**优化方案**:
```vue
<!-- 使用虚拟滚动 -->
<VirtualList
  :data="list"
  :item-height="100"
  :container-height="100%"
>
  <template #default="{ item }">
    <ListItem :item="item" />
  </template>
</VirtualList>
```

#### 问题 3: 内存泄漏

**排查方法**:
```bash
# 1. 使用 Chrome DevTools Memory 面板
# 2. 检查定时器是否清除
# 3. 检查事件监听是否移除
# 4. 检查大对象是否释放
```

**解决方案**:
```javascript
// 组件销毁时清理
onUnmounted(() => {
  clearInterval(timer);
  removeEventListener('scroll', handleScroll);
  largeObject.value = null;
});
```

---

## 附录

### A. 常用命令速查

```bash
# 开发
npm run dev:h5          # H5 开发
npm run dev:mp-weixin   # 小程序开发
npm run dev:app         # App 开发

# 构建
npm run build:h5        # H5 构建
npm run build:mp-weixin # 小程序构建
npm run build:app       # App 构建

# 测试
npm run test            # 运行测试
npm run test:ui         # UI 模式测试
npm run test:e2e        # E2E 测试
npm run type-check      # 类型检查

# 部署
./deploy.sh             # 执行部署脚本
```

### B. 配置文件示例

### C. 联系方式

**技术支持**:
- 邮箱：support@pet-service.com
- 电话：400-123-4567
- 工单系统：https://support.pet-service.com

**紧急联系**:
- 运维值班电话：138-0000-0000
- 技术负责人：139-0000-0000

---

**文档版本**: v1.0  
**创建时间**: 2026-05-06  
**维护团队**: DevOps Team  
**保密级别**: 内部公开
