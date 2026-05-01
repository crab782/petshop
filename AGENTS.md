# 终端操作要求
- 终端环境是 **PowerShell 7**（Windows PowerShell），不是 Linux bash 终端
- 所有命令必须使用 **PowerShell 语法**，不能使用 bash 或 cmd 语法
- 路径分隔符使用反斜杠 `\`（Windows 风格），例如 `E:\g\petshop`
- 环境变量引用使用 `$env:NAME` 或 `%NAME%` 格式，而非 `$NAME`
- 管道操作使用 PowerShell 的 `|` 而不是 bash 的
- 条件判断使用 PowerShell 的 `-eq`, `-ne`, `-gt`, `-lt` 等操作符
- 禁止使用 `source`, `export`, `alias` 等 bash 特有命令
- 如果不确定某个命令是否为 PowerShell 命令，可以先使用 `Get-Command <command>` 验证

# 系统环境说明
- 操作系统：**Windows**
- Docker 环境：**Docker Desktop**
- Docker 命令：直接在 PowerShell 中使用 `docker` 命令
- Bash 终端：如需使用 bash 终端，需要通过 WSL（Windows Subsystem for Linux）执行
- MySQL 8.0：Windows 安装，端口 3306
- Redis 5.0：Windows 安装，端口 6379

# Git 操作规范

## 单文件提交原则
- **核心原则**：每修改一个文件，立即执行 `git add` 和 `git commit`
- **推送时机**：完成整个功能后，才执行 `git push`
- **提交信息**：每个 commit 都需要附带合适的提交信息

## 操作步骤

### 修改单个文件
```powershell
# 修改了一个文件后立即提交
git add src\main\java\com\petshop\controller\UserController.java
git commit -m "feat: 添加用户查询接口"
```

### 修改多个文件（逐个提交）
```powershell
# 修改第一个文件
git add src\main\java\com\petshop\entity\User.java
git commit -m "feat: 添加用户实体类"

# 修改第二个文件
git add src\main\java\com\petshop\mapper\UserMapper.java
git commit -m "feat: 添加用户 Mapper 接口"

# 修改第三个文件
git add src\main\java\com\petshop\service\UserService.java
git commit -m "feat: 添加用户服务层"

# 完成功能后推送
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
git push origin 1:main
```

## 提交信息格式
- **格式**：`<类型>: <简短描述>` + 详细说明（可选）
- **类型**：
  - `feat`: 新功能
  - `fix`: 修复 bug
  - `docs`: 文档更新
  - `chore`: 构建/工具相关
  - `refactor`: 重构代码
  - `style`: 代码格式化
- **示例**：
  - `feat: 添加用户登录功能`
  - `fix: 修复订单支付 bug`
  - `docs: 更新 API 文档`
  - `chore: 优化构建流程`
  - `refactor: 重构用户模块`
  - `style: 格式化代码`

## 代理环境变量设置
当需要访问 GitHub 时，设置以下临时环境变量：

```powershell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```

## 推送操作
- **目标分支**：远程仓库的 main 分支
- **命令**：`git push origin 1:main`
- **说明**：将本地分支 1 推送到远程仓库的 main 分支
- **时机**：完成整个功能后推送，不要频繁推送

## 注意事项
1. **及时提交**：每修改一个文件就立即提交，不要积累多个文件的修改
2. **清晰的提交信息**：每个 commit 都要有明确、简洁的提交信息
3. **功能完整性**：确保推送前所有相关文件都已提交
4. **推送前检查**：推送前确认所有修改已正确提交
5. **代理设置**：推送时确保代理环境变量设置正确

## 风险处理
- 如果提交信息写错，可以使用 `git commit --amend` 修改最后一次提交
- 如果推送失败，检查网络连接和代理设置
- 如果 Git 冲突，解决冲突后重新提交
- 如果权限问题，确保有正确的 Git 权限
