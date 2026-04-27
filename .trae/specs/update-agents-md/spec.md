# 更新 AGENTS.md 文件规范

## Why
当前 AGENTS.md 文件包含了大量页面功能模块需求分析内容，这些内容应该保留在项目规则文件中而不是 AGENTS.md。AGENTS.md 应该专注于开发环境配置和 Git 操作规范，为 AI 助手提供清晰的开发环境指导。

## What Changes
- 移除所有页面功能模块需求分析内容（商家端、用户端、平台端）
- 移除数据库表结构详细说明
- 保留并优化终端操作要求（PowerShell 语法）
- 保留并优化系统环境说明（Docker Desktop、WSL）
- 保留并优化 Git 操作规范
- 添加数据库和 Redis 服务配置说明
- 简化文件内容，只保留开发环境配置相关的关键信息

## Impact
- 受影响文件：AGENTS.md
- 影响范围：文件内容精简，移除不相关的需求文档内容
- 系统影响：无代码变更，仅文档更新

## Requirements

### Requirement: 终端操作要求
系统应提供清晰的终端操作规范：
- 终端环境是 **PowerShell 7**（Windows PowerShell），不是 Linux bash 终端
- 所有命令必须使用 **PowerShell 语法**，不能使用 bash 或 cmd 语法
- 路径分隔符使用反斜杠 `\`（Windows 风格），例如 `E:\g\petshop`
- 环境变量引用使用 `$env:NAME` 或 `%NAME%` 格式，而非 `$NAME`
- 管道操作使用 PowerShell 的 `|` 而不是 bash 的
- 条件判断使用 PowerShell 的 `-eq`, `-ne`, `-gt`, `-lt` 等操作符
- 禁止使用 `source`, `export`, `alias` 等 bash 特有命令
- 如果不确定某个命令是否为 PowerShell 命令，可以先使用 `Get-Command <command>` 验证

### Requirement: 系统环境说明
系统应提供开发环境配置说明：
- 操作系统：**Windows**
- Docker 环境：**Docker Desktop**
- Docker 命令：直接在 PowerShell 中使用 `docker` 命令
- Bash 终端：如需使用 bash 终端，需要通过 WSL（Windows Subsystem for Linux）执行
- MySQL 8.0：Windows 安装，端口 3306
- Redis 5.0：Windows 安装，端口 6379

### Requirement: Git 操作规范
系统应提供完整的 Git 操作流程：
- 在本地分支 1 上进行开发
- 完成功能后执行 git add 和 git commit
- 推送时使用代理环境变量访问 GitHub
- 推送到远程仓库 main 分支

#### Scenario: Git 提交流程
- **WHEN** 完成一个功能开发后
- **THEN** 执行以下步骤：
  1. `git add .` - 添加所有修改的文件
  2. `git commit -m "合适的提交消息"` - 提交到本地分支 1
  3. 设置代理：`$env:HTTP_PROXY="http://127.0.0.1:7897"; $env:HTTPS_PROXY="http://127.0.0.1:7897"`
  4. `git push origin 1:main` - 推送到远程仓库 main 分支

### Requirement: 提交信息格式
提交信息应遵循规范格式：
- 格式：简短描述 + 详细说明（可选）
- 示例：
  - `feat: 添加用户登录功能`
  - `fix: 修复订单支付 bug`
  - `docs: 更新 API 文档`
  - `chore: 优化构建流程`

### Requirement: 代理环境变量设置
当需要访问 GitHub 时，应设置代理环境变量：
```powershell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```

### Requirement: 推送操作规范
推送操作应遵循标准流程：
- 目标分支：远程仓库的 main 分支
- 命令：`git push origin 1:main`
- 说明：将本地分支 1 推送到远程仓库的 main 分支

### Requirement: 注意事项
开发过程应注意以下事项：
1. 确保在推送前所有修改已正确提交
2. 确保代理环境变量设置正确，以避免网络访问问题
3. 提交信息应清晰明了，便于代码审查和版本管理
4. 推送操作可能需要输入 Git 凭据

### Requirement: 风险处理
遇到问题时的处理方法：
- 如果推送失败，检查网络连接和代理设置
- 如果 Git 冲突，解决冲突后重新提交
- 如果权限问题，确保有正确的 Git 权限
