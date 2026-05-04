# Vue to React Migration Comparison Spec

## Why
需要对比分析 `petshop-vue` 和 `petshop-react` 两个项目，验证Vue到React的迁移是否完成，以及React项目是否使用了Tailwind CSS和shadcn/ui框架。

## What Changes
- 对比两个项目的目录结构
- 对比两个项目的组件实现
- 检查React项目的UI框架使用情况
- 评估迁移完成度

## Impact
- Affected specs: 无直接影响
- Affected code: petshop-vue, petshop-react

## ADDED Requirements
### Requirement: Migration Comparison
The comparison SHALL provide a comprehensive analysis of the Vue to React migration status.

#### Scenario: Complete comparison
- **WHEN** user requests comparison
- **THEN** system provides detailed analysis of:
  - Directory structure differences
  - Component mapping between Vue and React
  - UI framework usage in React project
  - Migration completion percentage
