# AGENTS.md 单仓库（Monorepo）结构更新计划

## 目标
更新 AGENTS.md 文档和相关规则文档，明确说明 Git 仓库采用单仓库（Monorepo）结构，子模块不再需要独立的 Git 仓库。

## 需要更新的文件

### 1. AGENTS.md
**位置**: `e:\g\petshop\AGENTS.md`

**需要添加的内容**:
- 在文档开头添加仓库结构说明
- 明确说明项目采用 Monorepo 结构
- 说明子模块（如 petshop-vue）不再需要独立的 Git 仓库
- 更新 Git 操作规范，反映 Monorepo 结构的特点

### 2. project_rules.md
**位置**: `e:\g\petshop\.trae\rules\project_rules.md`

**需要添加的内容**:
- 在项目概述中添加 Monorepo 结构说明
- 更新目录结构说明，明确各子模块属于同一仓库
- 添加 Monorepo 结构的优势和管理方式

### 3. git-commit-message.md
**位置**: `e:\g\petshop\.trae\rules\git-commit-message.md`

**需要添加的内容**:
- 添加 Monorepo 结构下的提交规范
- 说明如何在提交信息中标识修改的模块

## 具体更新步骤

### 步骤 1: 更新 AGENTS.md
1. 在文档开头添加"仓库结构说明"章节
2. 明确说明采用 Monorepo 结构
3. 说明所有子模块共享同一个 Git 仓库
4. 更新 Git 操作注意事项

### 步骤 2: 更新 project_rules.md
1. 在项目概述中添加 Monorepo 说明
2. 更新目录结构描述
3. 添加 Monorepo 管理最佳实践

### 步骤 3: 更新 git-commit-message.md
1. 添加 Monorepo 提交规范
2. 提供提交信息格式示例
3. 说明如何标识模块变更

## 关键信息点

### Monorepo 结构说明
- 整个项目（包括后端、前端、文档等）在同一个 Git 仓库中
- 子模块（如 petshop-vue）不再是独立的 Git 仓库
- 所有代码变更通过统一的仓库进行管理
- 版本控制和 CI/CD 流程针对整个仓库

### Git 操作指南
- 提交时不需要进入子模块目录
- 可以直接在根目录添加和提交任何文件
- 推送操作针对整个仓库
- 分支管理适用于整个项目

### 优势说明
- 统一的版本控制
- 简化的依赖管理
- 更容易的代码共享
- 简化的 CI/CD 流程

## 验证标准
- [ ] AGENTS.md 包含清晰的 Monorepo 结构说明
- [ ] project_rules.md 更新了项目结构描述
- [ ] git-commit-message.md 添加了 Monorepo 提交规范
- [ ] 所有文档一致，没有冲突信息
- [ ] 文档清晰易懂，便于开发者理解

## 注意事项
- 保持文档简洁明了
- 使用中文编写（与现有文档风格一致）
- 提供具体的操作示例
- 确保与现有 Git 规范兼容
