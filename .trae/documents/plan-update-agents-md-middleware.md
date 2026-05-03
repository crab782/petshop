# 更新 AGENTS.md - 补充中间件信息

## 实施步骤

### 步骤 1: 更新系统环境说明中的 Redis 配置
**位置**: 第 17 行 "Redis 5.0：Windows 安装，端口 6379"
**操作**: 更新 Redis 详细信息
- Redis 版本: 5.0 (Windows 本地安装)
- 端口: 6379
- 连接方式: 通过 `redis-cli` 命令
- 验证命令:
  ```powershell
  PS C:\Users\a> redis-cli
  127.0.0.1:6379> ping
  PONG
  127.0.0.1:6379>
  ```

### 步骤 2: 添加 PostgreSQL 中间件配置
**位置**: 第 17 行后
**操作**: 新增 PostgreSQL 配置条目
- PostgreSQL 版本: 18 (Windows 本地安装)
- 端口: 5432 (默认)
- 账户: postgres
- 密码: 123456
- 连接方式: 需要使用临时环境变量 `$env:PGPASSWORD` 跳过密码输入
- 验证命令:
  ```powershell
  PS C:\Users\a> $env:PGPASSWORD = "123456"
  PS C:\Users\a> psql -U postgres -h localhost -c "SELECT version();"
                                   version
  -------------------------------------------------------------------------
   PostgreSQL 18.3 on x86_64-windows, compiled by msvc-19.44.35225, 64-bit
  (1 行记录)
  ```

### 步骤 3: 添加中间件使用示例章节
**位置**: 在"系统环境说明"章节后
**操作**: 新增"中间件连接示例"章节

#### Redis 连接示例
```powershell
# Redis CLI 连接
redis-cli

# 测试 Redis 连接
redis-cli ping
# 返回: PONG

# 设置键值对
redis-cli set key value

# 获取键值
redis-cli get key
```

#### PostgreSQL 连接示例
```powershell
# 设置密码环境变量（必需）
$env:PGPASSWORD = "123456"

# 连接 PostgreSQL
psql -U postgres -h localhost

# 执行单条 SQL 命令
psql -U postgres -h localhost -c "SELECT version();"

# 连接到指定数据库
psql -U postgres -h localhost -d database_name

# 执行 SQL 文件
psql -U postgres -h localhost -d database_name -f script.sql
```

### 步骤 4: 添加中间件注意事项
**位置**: 中间件使用示例后
**操作**: 添加中间件特定注意事项
- Redis: Windows 本地安装，服务可能不会自动启动，需要手动启动
- PostgreSQL: 
  - 必须通过 `$env:PGPASSWORD` 环境变量设置密码
  - 每次打开新的 PowerShell 终端都需要重新设置密码环境变量
  - 不要在脚本中硬编码密码，应使用环境变量

### 步骤 5: 验证更新
- 确保所有中间件信息准确无误
- 验证 PowerShell 命令格式正确
- 确认环境变量引用使用正确格式 (`$env:PGPASSWORD`)
- 检查文档结构清晰易读

## 最终 AGENTS.md 结构

```
# 终端操作要求
...

# 系统环境说明
- 操作系统：Windows
- Docker 环境：Docker Desktop
- Docker 命令：直接在 PowerShell 中使用 docker 命令
- Bash 终端：如需使用 bash 终端，需要通过 WSL（Windows Subsystem for Linux）执行
- MySQL 8.0：Windows 安装，端口 3306
- Redis 5.0：Windows 本地安装，端口 6379
- PostgreSQL 18：Windows 本地安装，账户 postgres，密码 123456，端口 5432

# 中间件连接示例
## Redis 连接示例
[代码示例]

## PostgreSQL 连接示例
[代码示例]

## 中间件注意事项
[注意事项内容]

# Git 操作规范
...
[保持原有内容不变]
```

## 注意事项
- 保持原有的 Git 操作规范部分完全不变
- 所有命令必须符合 PowerShell 语法要求
- 环境变量必须使用 `$env:` 格式
- 确保代码示例格式正确，使用 PowerShell 代码块标记
- 不要修改任何现有的终端操作要求或 Git 操作规范内容
