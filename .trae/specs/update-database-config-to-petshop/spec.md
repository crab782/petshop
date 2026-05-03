# 数据库配置同步与表结构修复规范

## Why

项目配置文件 application.yml 已使用 `petshop` 数据库，但 project_rules.md 文档中仍显示旧的数据库名称 `cg`，导致文档与实际配置不一致。同时需要检查所有实体类与 `petshop` 数据库表结构的字段对应关系，修复不一致的表结构。

## What Changes

- 更新 project_rules.md 中的数据库配置说明，将 `cg` 改为 `petshop`
- 检查 MySQL `petshop` 数据库中所有表结构与实体类字段是否一致
- 对于不一致的表结构，执行 ALTER TABLE 语句修复数据库表

## Impact

- Affected specs: 数据库配置文档、数据库表结构
- Affected code: project_rules.md, 数据库表结构

## ADDED Requirements

### Requirement: 数据库配置文档同步

系统文档 SHALL 准确反映实际数据库配置。

#### Scenario: 文档与配置一致
- **WHEN** 开发者查看 project_rules.md
- **THEN** 数据库配置应显示 `Database: petshop`

### Requirement: 数据库表结构修复

系统 SHALL 确保数据库表结构与实体类定义一致，如不一致则修复数据库表。

#### Scenario: 表结构验证成功
- **WHEN** 执行数据库表结构检查
- **THEN** 所有实体类字段应与数据库表字段一一对应

#### Scenario: 表结构不一致需要修复
- **WHEN** 发现实体类字段在数据库表中缺失
- **THEN** 应执行 ALTER TABLE ADD COLUMN 语句添加缺失字段

#### Scenario: 字段类型不一致
- **WHEN** 发现实体类字段类型与数据库表字段类型不匹配
- **THEN** 应执行 ALTER TABLE MODIFY COLUMN 语句修正字段类型
