# 更新 AGENTS.md Git 操作规范

## Why
当前 AGENTS.md 中的 Git 操作规范是批量提交方式（修改多个文件后一起提交），需要改为更细粒度的提交方式：每修改一个文件就立即 git add 和 git commit，完成整个功能后才执行 git push。这样可以更好地追踪每个文件的修改历史，便于代码审查和问题定位。

## What Changes
- **修改 Git 操作流程**：从批量提交改为单文件提交
- **更新操作步骤**：每个文件修改后立即 add 和 commit
- **明确推送时机**：完成整个功能后才执行 git push
- **更新示例**：提供更清晰的命令示例

## Impact
- 受影响文件：`AGENTS.md`
- 影响范围：Git 操作规范部分
- 系统影响：无代码变更，仅文档更新

## MODIFIED Requirements

### Requirement: Git 操作规范（细粒度提交）
系统应提供细粒度的 Git 操作流程：
- **单文件提交原则**：每修改一个文件，立即执行 git add 和 git commit
- **功能完成推送**：完成整个功能后，才执行 git push
- **提交信息规范**：每个 commit 都需要附带合适的提交信息

#### Scenario: 修改单个文件
- **WHEN** 修改了一个文件
- **THEN** 执行以下步骤：
  1. `git add <文件路径>` - 添加该文件到暂存区
  2. `git commit -m "合适的提交信息"` - 提交该文件
  3. 继续修改其他文件（如有需要）

#### Scenario: 完成功能开发
- **WHEN** 完成整个功能的开发（所有相关文件都已提交）
- **THEN** 执行以下步骤：
  1. 设置代理环境变量（如需访问 GitHub）
  2. `git push origin 1:main` - 推送到远程仓库 main 分支

### Requirement: 提交信息格式
提交信息应遵循规范格式：
- **格式**：简短描述 + 详细说明（可选）
- **示例**：
  - `feat: 添加用户登录功能`
  - `fix: 修复订单支付 bug`
  - `docs: 更新 API 文档`
  - `chore: 优化构建流程`
  - `refactor: 重构用户模块`
  - `style: 格式化代码`

### Requirement: 操作步骤示例
系统应提供清晰的操作示例：

**场景 1：修改单个文件**
```powershell
# 修改了一个文件后
git add src\main\java\com\petshop\controller\UserController.java
git commit -m "feat: 添加用户查询接口"
```

**场景 2：修改多个文件（逐个提交）**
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

### Requirement: 注意事项
开发过程应注意以下事项：
1. **及时提交**：每修改一个文件就立即提交，不要积累多个文件的修改
2. **清晰的提交信息**：每个 commit 都要有明确、简洁的提交信息
3. **功能完整性**：确保推送前所有相关文件都已提交
4. **推送前检查**：推送前确认所有修改已正确提交
5. **代理设置**：推送时确保代理环境变量设置正确

### Requirement: 风险处理
遇到问题时的处理方法：
- 如果提交信息写错，可以使用 `git commit --amend` 修改最后一次提交
- 如果推送失败，检查网络连接和代理设置
- 如果 Git 冲突，解决冲突后重新提交
- 如果权限问题，确保有正确的 Git 权限
