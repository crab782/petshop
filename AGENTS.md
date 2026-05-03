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
- Redis 5.0：Windows 本地安装，端口 6379，通过 `redis-cli` 命令连接
- PostgreSQL 18：Windows 本地安装，账户 postgres，密码 123456，端口 5432

# 中间件连接示例

## Redis 连接示例
```powershell
# Redis CLI 交互式连接
redis-cli

# 测试 Redis 连接
redis-cli ping
# 返回: PONG

# 设置键值对
redis-cli set mykey myvalue

# 获取键值
redis-cli get mykey

# 查看所有键
redis-cli keys *
```

## PostgreSQL 连接示例
```powershell
# 设置密码环境变量（必需，每次打开新终端都需要设置）
$env:PGPASSWORD = "123456"

# 连接 PostgreSQL 交互式终端
psql -U postgres -h localhost

# 执行单条 SQL 命令
psql -U postgres -h localhost -c "SELECT version();"

# 连接到指定数据库
psql -U postgres -h localhost -d database_name

# 执行 SQL 文件
psql -U postgres -h localhost -d database_name -f script.sql

# 查看数据库列表
psql -U postgres -h localhost -c "\l"
```

## 中间件注意事项
- **Redis**: Windows 本地安装，服务可能不会自动启动，如遇到连接失败请检查 Redis 服务是否运行
- **PostgreSQL**: 
  - 必须通过 `$env:PGPASSWORD` 环境变量设置密码，否则每次连接都会提示输入密码
  - 每次打开新的 PowerShell 终端都需要重新设置 `$env:PGPASSWORD` 环境变量
  - 不要在脚本中硬编码密码，应使用环境变量或配置文件
  - 默认端口为 5432，如需连接其他端口使用 `-p` 参数指定

# Git 操作规范

## AI 工具提交要求

### 高频提交原则
- **强制性要求**：AI 工具在完成任何代码生成或修改后，**必须**立即执行 `git add` 和 `git commit` 操作
- **禁止行为**：严禁积累多个未提交的修改
- **提交频率**：尽可能频繁地使用 Git 提交，每修改一个文件就立即提交

### 单文件提交原则
- **核心原则**：每修改一个文件，立即执行 `git add` 和 `git commit`
- **推送时机**：完成整个功能后，才执行 `git push`
- **提交信息**：每个 commit 都需要附带合适的提交信息
- **代码生成后提交流程**：
  1. AI 工具完成代码生成
  2. **必须**立即执行 `git add <file>` 添加文件
  3. **必须**立即执行 `git commit -m "<提交信息>"` 提交更改
  4. 不得跳过提交步骤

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
1. **高频提交**：每修改一个文件就立即提交，不要积累多个文件的修改
2. **提交强制性**：AI 工具在完成代码生成后**必须**执行 Git 提交操作，这是不可省略的步骤
3. **最小提交单元**：每个文件修改都应独立提交，不要合并多个文件的修改到一个 commit
4. **清晰的提交信息**：每个 commit 都要有明确、简洁的提交信息
5. **功能完整性**：确保推送前所有相关文件都已提交
6. **推送前检查**：推送前确认所有修改已正确提交
7. **代理设置**：推送时确保代理环境变量设置正确

## AI 工具行为指导

### 代码生成后的标准操作流程
1. **生成代码** → 完成代码编写或修改
2. **立即保存** → 确保文件已保存到磁盘
3. **执行 Git Add** → `git add <文件路径>`
4. **执行 Git Commit** → `git commit -m "<符合规范的提交信息>"`
5. **验证提交** → 确认提交成功

### 禁止的行为
- ❌ 生成多个文件后统一提交
- ❌ 完成整个功能后再提交
- ❌ 跳过提交步骤直接结束
- ❌ 将未提交的代码留给用户

### 正确的提交流程示例
```powershell
# 场景：AI 工具生成了 3 个文件

# 生成第一个文件后立即提交
git add src\main\java\com\petshop\entity\User.java
git commit -m "feat: 创建用户实体类"

# 生成第二个文件后立即提交
git add src\main\java\com\petshop\mapper\UserMapper.java
git commit -m "feat: 创建用户 Mapper 接口"

# 生成第三个文件后立即提交
git add src\main\java\com\petshop\service\UserService.java
git commit -m "feat: 创建用户服务层"

# 所有文件生成并提交完成后，才执行推送
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
git push origin 1:main
```

## 风险处理
- 如果提交信息写错，可以使用 `git commit --amend` 修改最后一次提交
- 如果推送失败，检查网络连接和代理设置
- 如果 Git 冲突，解决冲突后重新提交
- 如果权限问题，确保有正确的 Git 权限
