# 重写 README.md - 专注于项目启动和 Docker 部署

## Why
当前项目需要一个清晰、详细的 README.md 文档，专注于如何启动项目和 Docker 部署，去除不相关的功能描述和理论内容，让开发者能够快速上手运行项目。

## What Changes
- **重写 README.md 文件**，完全替换现有内容
- **聚焦核心内容**：只包含项目启动、Docker 部署、环境配置等实操内容
- **去除无关部分**：移除功能介绍、业务逻辑描述、理论性内容
- **增加详细步骤**：提供完整的、可执行的命令和配置示例
- **多环境支持**：包含本地开发、Docker 部署、生产环境部署

## Impact
- 受影响文件：`README.md`
- 影响范围：文档内容完全重写，专注于部署和启动
- 系统影响：无代码变更，仅文档更新

## Requirements

### Requirement: 项目简介
系统应提供简洁的项目说明：
- 项目名称和一句话描述
- 核心功能特性（3-5 个要点）
- 技术栈概览（后端、前端、数据库）

### Requirement: 环境要求
系统应明确列出环境要求：
- 操作系统要求（Windows/Linux/macOS）
- JDK 版本要求（Java 17+）
- Node.js 版本要求（Node.js 18+）
- 数据库要求（MySQL 8.0+）
- 缓存要求（Redis 5.0+）
- Docker 要求（Docker Desktop）

### Requirement: 本地开发启动
系统应提供详细的本地开发启动步骤：
- **后端启动**：
  - 克隆项目
  - 配置数据库连接
  - 配置 Redis 连接
  - Maven 构建命令
  - Spring Boot 启动命令
  - 验证启动成功
- **前端启动**：
  - 进入前端目录
  - 安装依赖
  - 配置 API 代理
  - 开发服务器启动命令
  - 验证启动成功

### Requirement: Docker 部署
系统应提供完整的 Docker 部署方案：
- **Docker Compose 方式**：
  - docker-compose.yml 配置说明
  - 服务定义（MySQL、Redis、后端、前端）
  - 网络和卷配置
  - 启动命令：`docker-compose up -d`
  - 停止命令：`docker-compose down`
  - 查看日志命令
- **独立 Docker 容器方式**：
  - 构建后端镜像命令
  - 构建前端镜像命令
  - 运行 MySQL 容器命令
  - 运行 Redis 容器命令
  - 运行后端容器命令
  - 运行前端容器命令

### Requirement: 数据库初始化
系统应提供数据库初始化步骤：
- 创建数据库命令
- 执行迁移脚本命令
- 初始化数据验证
- Flyway 迁移配置（如使用）

### Requirement: 配置说明
系统应提供关键配置说明：
- **后端配置**（application.yml/properties）：
  - 数据库连接配置
  - Redis 连接配置
  - JWT 密钥配置
  - 服务器端口配置
- **前端配置**（.env.development/production）：
  - API 基础 URL
  - Mock 模式开关
  - 应用标题

### Requirement: 常见问题
系统应提供常见问题解决方案：
- 端口冲突处理
- 数据库连接失败
- Redis 连接失败
- 前端无法访问后端 API
- Docker 容器启动失败
- Maven/Node 依赖下载失败

### Requirement: 验证和测试
系统应提供验证步骤：
- 后端 API 测试端点
- 前端页面访问地址
- 数据库连接验证
- Redis 连接验证
- 健康检查端点

### Requirement: 生产环境部署
系统应提供生产环境部署建议：
- 环境变量配置
- HTTPS 配置
- 数据库备份策略
- 日志管理
- 性能优化建议
