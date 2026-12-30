# 平台端 A21 运营人员管理修复计划（2026-12-31）

## 目标
修复运营人员、角色、考勤、薪资、绩效模块的 API 路径、类型检查、后端实现和筛选传参问题。

## 第 1 步：统一 API 路径
- 将 `src/api/admin/operationUser.ts` 中的路径统一到 `/api/admin/operation/*`。
- 对齐 Java `OperationController` 与 Go 路由。
- 移除或后补前端独有的批量接口（Java/Go 当前无对应端点）。

## 第 2 步：清理迁移债务
- 移除 6 个 `operation-*` 迁移页的 `@ts-nocheck`。
- 修复 `onKeyUp`、`handleSearch(e)` 等生成器残留错误。
- 将筛选条件和分页参数传给后端。

## 第 3 步：补齐 Java 后端服务实现
- 为 `OperationUserService`、`OperationRoleService`、`OperationAttendanceService`、`OperationSalaryService`、`OperationPerformanceService` 提供 `*ServiceImpl`。
- 统一 `OperationUserController` 与 `OperationController` 的职责，避免重复/冲突。
- 补齐缺失端点（批量状态、批量删除、薪资计算、绩效评估等）。

## 第 4 步：补齐 Go 后端实现
- 新增 operation 相关 model、repository、service、handler。
- 替换 `platform_handler.go` 中的占位返回。
- 修复 `CalculateSalary`、`EvaluatePerformance`、`UpdateUserStatus`、`UpdateSalarySettings` 等错误返回。

## 第 5 步：验证
- 运行 `npx tsc --noEmit` 与 `npm run build`。
- 检查 Java/Go 编译与对应接口。
- 记录仍无法验证的浏览器交互。