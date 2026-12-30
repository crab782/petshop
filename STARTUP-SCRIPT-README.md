# CRM 系统自动化启动脚本使用说明

## 📋 概述

`start-crm-system.ps1` 是一个功能强大的 PowerShell 脚本，用于自动化编译、启动和测试 CRM 系统。该脚本实现了：

- ✅ 自动化环境检查
- ✅ 编译缓存清理
- ✅ Maven 编译（跳过测试）
- ✅ 后端服务启动
- ✅ 前端服务启动
- ✅ CRM 功能验证测试
- ✅ 详细的日志记录
- ✅ 彩色控制台输出
- ✅ 错误过滤和容错机制

> **环境提示（2026-12-30）**：该脚本面向遗留 Java + Vue 技术栈。
> - 当前 `src/main/resources/application.yml` 设置 `management.server.port: -1`（默认关闭 Actuator Web 端点），而脚本通过 `/actuator/health` 判断后端就绪；若启动时未设置 `MANAGEMENT_SERVER_PORT=8080`，健康检查会一直失败。
> - 下方示例输出中的 `jdbc:mysql://localhost:3306/cg` 与当前默认配置 `localhost:3307/cg`（见 `src/main/resources/application.yml` 与 `docker-compose.yml` 的 `3307:3306` 映射）不一致；本机非容器启动时请通过 `SPRING_DATASOURCE_URL` 等环境变量覆盖，或先启动开发容器。
> - 脚本使用 `$PSScriptRoot` 定位项目根目录，无需硬编码磁盘路径。

## 🚀 快速开始

### 基本用法

```powershell
# 在项目根目录执行（按实际检出路径进入）
cd petshop
.\start-crm-system.ps1
```

### 使用默认参数启动

```powershell
# 跳过测试 + 执行 CRM 验证
.\start-crm-system.ps1 -SkipTests -ValidateCRM
```

## 📝 参数说明

### 脚本参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `-SkipTests` | Switch | `$true` | 跳过所有测试执行 |
| `-ValidateCRM` | Switch | `$true` | 执行 CRM 功能验证测试 |
| `-LogLevel` | String | `"INFO"` | 日志级别 (INFO, WARN, ERROR, DEBUG) |
| `-BackendPort` | Int | `8080` | 后端服务端口 |
| `-FrontendPort` | Int | `5173` | 前端服务端口 |
| `-StartupTimeout` | Int | `120` | 启动超时时间（秒） |
| `-NoBrowser` | Switch | `$false` | 不自动打开浏览器 |

### 使用示例

```powershell
# 1. 完整功能（跳过测试 + 验证 CRM）
.\start-crm-system.ps1

# 2. 仅启动，不执行验证测试
.\start-crm-system.ps1 -ValidateCRM:$false

# 3. 自定义端口
.\start-crm-system.ps1 -BackendPort 9090 -FrontendPort 8081

# 4. 详细日志模式
.\start-crm-system.ps1 -LogLevel DEBUG

# 5. 快速启动（不验证）
.\start-crm-system.ps1 -ValidateCRM:$false -SkipTests

# 6. 延长启动超时时间
.\start-crm-system.ps1 -StartupTimeout 180
```

## 📊 执行流程

脚本执行分为以下几个阶段：

### 1️⃣ 环境检查
- ✅ PowerShell 版本检查（>= 5.0）
- ✅ Java 环境检查（JDK 17）
- ✅ Node.js 环境检查（仅检查 `node --version` 是否可执行，未校验最低版本；`petshop-vue/package.json` 要求 `^20.19.0 || >=22.12.0`）
- ✅ Maven 环境检查
- ✅ 项目结构检查

### 2️⃣ 清理编译缓存
- 🗑️ 删除后端 target 目录
- 🗑️ 删除前端 node_modules/.vite 缓存

### 3️⃣ Maven 编译
- 🔧 执行 `mvnw clean compile`
- ⏭️ 跳过所有测试（`-DskipTests`）
- 🎯 过滤非 CRM 模块错误
- 📈 显示编译统计信息

### 4️⃣ 启动后端服务
- 🚀 启动 Spring Boot 应用
- ⏱️ 等待服务就绪（最多 120 秒）
- ✅ 健康检查验证
- 🔗 显示访问地址和 Swagger UI

### 5️⃣ 启动前端服务
- 📦 检查并安装前端依赖
- 🚀 启动 Vue 开发服务器
- ⏱️ 等待服务就绪（最多 60 秒）
- ✅ 验证前端可访问性

### 6️⃣ CRM 功能验证（可选）
- 🧪 测试用户管理 API
- 🧪 测试会员管理 API
- 🧪 测试营销管理 API
- 🧪 测试客户服务 API
- 🧪 测试口碑管理 API
- 📊 生成测试报告

## 📁 输出文件

### 日志文件

位置：`logs/crm-startup-YYYYMMDD-HHMMSS.log`

包含：
- 脚本执行日志
- 编译日志
- 服务启动日志
- 测试结果日志

### 测试报告

位置：`logs/crm-test-report-YYYYMMDD-HHMMSS.json`

包含：
- 测试用例列表
- 测试结果（通过/失败/错误）
- 响应时间统计
- 测试摘要信息

## 🎨 控制台输出示例

```
================================================================================
  环境检查
================================================================================

>> 检查 PowerShell 版本
  ✓ PowerShell 版本：7.4.1 (要求 >= 5.0)

>> 检查 Java 环境
  ✓ Java 环境：openjdk version "17.0.9" 2023-10-17

>> 检查 Node.js 环境
  ✓ Node.js 版本：v20.10.0

>> 检查 Maven 环境
  ✓ Maven Wrapper 存在

>> 检查数据库连接
  ✓ 数据库配置：jdbc:mysql://localhost:3306/cg
  ℹ 数据库连接将在后端启动时验证

>> 检查项目结构
  ✓ 后端项目目录存在
  ✓ 前端项目目录存在

================================================================================
  清理编译缓存
================================================================================

>> 清理后端编译缓存
  ℹ 删除 target 目录...
  ✓ 后端编译缓存已清理

>> 清理前端编译缓存
  ℹ 删除 Vite 缓存...
  ✓ 前端编译缓存已清理

  ✓ 编译缓存清理完成

================================================================================
  Maven 编译
================================================================================

>> 执行 Maven 编译
  ℹ 命令：./mvnw clean compile -DskipTests -Dmaven.test.skip=true -DfailIfNoTests=false
  ℹ 日志文件：logs/crm-startup-20260424-143022.log
  ✓ Maven 编译成功 (耗时：45.32 秒)

>> 验证编译结果
  ✓ 编译生成 156 个 CRM 相关类文件

================================================================================
  启动后端服务
================================================================================

>> 配置后端启动参数
  ℹ 端口：8080
  ℹ 启动方式：后台进程
  ✓ 后端服务进程已启动 (PID: 12345)

>> 等待后端服务就绪
  [50%] 后端启动 - 等待服务就绪...
  ✓ 后端服务启动成功 (耗时：35.67 秒)
  ✓ 访问地址：http://localhost:8080
  ✓ Swagger UI: http://localhost:8080/swagger-ui.html

================================================================================
  启动前端服务
================================================================================

>> 检查前端依赖
  ✓ 前端依赖已存在

>> 启动 Vue 开发服务器
  ℹ 端口：5173
  ✓ 前端服务进程已启动 (PID: 12346)

>> 等待前端服务就绪
  [33%] 前端启动 - 等待服务就绪...
  ✓ 前端服务启动成功 (耗时：12.45 秒)
  ✓ 访问地址：http://localhost:5173

================================================================================
  CRM 功能验证测试
================================================================================

>> 后端 API 测试
  ℹ 测试：用户列表 API
  ✓ 用户列表 API - 通过 (状态码：200, 耗时：245.67ms)
  
  ℹ 测试：会员等级列表 API
  ✓ 会员等级列表 API - 通过 (状态码：200, 耗时：123.45ms)
  
  ℹ 测试：营销活动列表 API
  ✓ 营销活动列表 API - 通过 (状态码：200, 耗时：189.23ms)
  
  ℹ 测试：客服工单列表 API
  ✓ 客服工单列表 API - 通过 (状态码：200, 耗时：156.78ms)
  
  ℹ 测试：口碑评价列表 API
  ✓ 口碑评价列表 API - 通过 (状态码：200, 耗时：134.56ms)

>> 生成测试报告
  ✓ 测试报告已保存：logs/crm-test-report-20260424-143522.json

>> 测试摘要

  总测试数：5
  通过：5
  失败：0
  跳过：0
  通过率：100.00%
  总耗时：0.85 秒

================================================================================
  启动完成
================================================================================

  ✓ CRM 系统已成功启动！

  ℹ 后端服务：http://localhost:8080
  ℹ Swagger UI: http://localhost:8080/swagger-ui.html
  ℹ 前端服务：http://localhost:5173
  ℹ 日志文件：logs/crm-startup-20260424-143022.log
  ℹ 测试报告：logs/crm-test-report-20260424-143522.json

  ℹ 按 Ctrl+C 停止所有服务
```

## 🔧 故障排查

### 常见问题

#### 1. PowerShell 版本过低

**错误**: PowerShell 版本过低：2.0 (要求 >= 5.0)

**解决**: 升级 PowerShell 到 5.0 或更高版本
```powershell
# 检查版本
$PSVersionTable.PSVersion

# 安装最新版 PowerShell 7
winget install Microsoft.PowerShell
```

#### 2. Java 环境未配置

**错误**: 未检测到 Java 环境

**解决**: 安装 JDK 17 并配置 PATH
```powershell
# 检查 Java
java -version

# 下载 JDK 17
https://adoptium.net/
```

#### 3. 后端启动超时

**错误**: 后端服务启动超时 (120 秒)

**解决**: 
- 增加超时时间：`-StartupTimeout 180`
- 检查数据库连接
- 查看日志文件了解详细错误

#### 4. 端口被占用

**错误**: 无法绑定到端口 8080

**解决**: 使用其他端口
```powershell
.\start-crm-system.ps1 -BackendPort 9090 -FrontendPort 8081
```

#### 5. 编译失败

**错误**: Maven 编译失败

**解决**:
- 检查 Maven 配置
- 查看编译日志：`logs/crm-startup-*.log`
- 清理缓存后重试

### 日志分析

日志文件位置：`logs/crm-startup-*.log`

关键日志标记：
- `HEADER:` - 阶段开始
- `SECTION:` - 子任务开始
- `INFO:` - 信息
- `SUCCESS:` - 成功
- `WARNING:` - 警告
- `ERROR:` - 错误
- `PROGRESS:` - 进度更新

## 📊 测试报告解读

测试报告 JSON 格式示例：

```json
{
  "Total": 5,
  "Passed": 5,
  "Failed": 0,
  "Skipped": 0,
  "Tests": [
    {
      "Name": "用户列表 API",
      "Status": "PASSED",
      "StatusCode": 200,
      "Duration": 245.67
    }
  ],
  "StartTime": "2026-04-24 14:35:22",
  "EndTime": "2026-04-24 14:35:23",
  "Duration": "00:00:01.2345678"
}
```

字段说明：
- `Total`: 总测试数
- `Passed`: 通过的测试数
- `Failed`: 失败的测试数
- `Skipped`: 跳过的测试数
- `Tests`: 详细测试列表
- `Duration`: 总耗时

## 🛠️ 高级用法

### 1. 仅执行特定阶段

```powershell
# 仅编译
$script = ".\start-crm-system.ps1"
& $script -SkipTests -ValidateCRM:$false
# 手动停止脚本后，编译已完成

# 仅启动后端
# 修改脚本或使用其他工具
```

### 2. 批量测试

```powershell
# 多次启动测试性能
for ($i = 1; $i -le 5; $i++) {
    Write-Host "=== 第 $i 次测试 ==="
    .\start-crm-system.ps1 -ValidateCRM
    Start-Sleep -Seconds 10
    # 手动停止脚本
}
```

### 3. 集成到 CI/CD

```powershell
# 在 CI/CD 流水线中使用
try {
    .\start-crm-system.ps1 -ValidateCRM -LogLevel ERROR
    exit 0
} catch {
    Write-Error $_
    exit 1
}
```

## 📞 技术支持

如遇到问题：
1. 查看日志文件：`logs/crm-startup-*.log`
2. 查看测试报告：`logs/crm-test-report-*.json`
3. 检查环境配置
4. 参考故障排查章节

## 📝 版本历史

### v2.0 (2026-04-24)
- ✅ 新增 CRM 功能验证测试
- ✅ 新增详细的彩色控制台输出
- ✅ 新增日志记录功能
- ✅ 新增错误过滤机制
- ✅ 新增进度显示
- ✅ 优化启动流程
- ✅ 优化错误处理

### v1.0 (2026-04-23)
- ✅ 基础启动功能
- ✅ 简单的环境检查

---

**最后更新**: 2026-04-24  
**维护者**: AI Assistant
