# 数据库配置更新规范

## Why

项目配置文件 application.yml 已使用 `petshop` 数据库，但 project_rules.md 文档中仍显示旧的数据库名称 `cg`，导致文档与实际配置不一致。需要同步更新文档并验证数据库表结构与实体类的一致性。

## What Changes

- 更新 project_rules.md 中的数据库配置说明，将 `cg` 改为 `petshop`
- 检查 MySQL `petshop` 数据库中的表结构与实体类是否一致
- 如有不一致，生成必要的数据库迁移脚本或更新实体类

## Impact

- Affected specs: 数据库配置文档
- Affected code: project_rules.md, 可能涉及实体类和数据库迁移脚本

## ADDED Requirements

### Requirement: 数据库配置文档同步

系统文档 SHALL 准确反映实际数据库配置。

#### Scenario: 文档与配置一致
- **WHEN** 开发者查看 project_rules.md
- **THEN** 数据库配置应显示 `Database: petshop`

### Requirement: 数据库表结构验证

系统 SHALL 确保数据库表结构与实体类定义一致。

#### Scenario: 表结构验证成功
- **WHEN** 执行数据库表结构检查
- **THEN** 所有实体类字段应与数据库表字段一一对应

#### Scenario: 表结构不一致
- **WHEN** 发现实体类与数据库表结构不一致
- **THEN** 应生成修复脚本或更新实体类以保持一致
