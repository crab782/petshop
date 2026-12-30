# 平台端 A21 运营人员管理模块审计报告（2026-12-31）

范围：`petshop-react/src/migrated/views/admin/operation-*`、`petshop-react/src/api/admin/operationUser.ts`、Java `OperationController` / `OperationUserController`、Go `platform_handler.go` / `router.go`。

## 结论

A21 模块前端页面存在，但整体仍处于迁移未完成状态；后端在 Java 与 Go 两侧均未真正实现。当前模块不能按页面功能正常运行。

## 主要问题

1. 前端迁移页仍带 `// @ts-nocheck`：
   - `operation-users/index.tsx`
   - `operation-users/edit.tsx`
   - `operation-roles/index.tsx`
   - `operation-attendance/index.tsx`
   - `operation-salary/index.tsx`
   - `operation-performance/index.tsx`

2. 前端 API 与后端路由不一致：
   - 前端调用 `/api/admin/operation-users`、`/api/admin/operation-roles`、`/api/admin/attendance`、`/api/admin/salaries`、`/api/admin/performances`、`/api/admin/kpis` 等。
   - Java 后端统一使用 `/api/admin/operation` 前缀，子路径为 `/users`、`/roles`、`/attendance`、`/salary`、`/performance`、`/performance/kpi`。
   - Go 路由与 Java 基本一致，但处理器为占位实现。

3. Java 后端缺少服务实现：
   - `OperationUserService`、`OperationRoleService`、`OperationAttendanceService`、`OperationSalaryService`、`OperationPerformanceService` 接口存在，但未找到对应 `*ServiceImpl`。
   - `OperationUserController` 与 `OperationController` 同时存在，且前者几乎只有详情/当前用户，后者承担主要 CRUD；路由归属不一致。

4. Go 后端为占位/stub：
   - `GetUsers`、`GetRoles`、`GetAttendance`、`GetSalary`、`GetPerformance` 返回空数组/空对象。
   - `UpdateUserStatus`、`UpdateSalarySettings` 直接返回 500。
   - `CalculateSalary`、`EvaluatePerformance` 绑定成功后仍返回 400。
   - `GetUserDetail`、`GetCurrentUser` 返回“用户不存在”。

5. 前端页面使用客户端过滤/分页，未把筛选条件传给后端；部分页面只调用列表接口，不支持分页参数。

6. 迁移页仍存在生成器残留问题，例如 `onKeyUp` 调用 `handleSearch(e)`，而 `handleSearch` 无参数。

## 建议下一步

- 优先统一 API 路径与后端控制器路由。
- 补齐 Java 服务实现，或明确以 Go 为唯一后端并实现对应 handler。
- 移除 `@ts-nocheck` 并修复类型错误。
- 将筛选/分页参数传给后端，避免只在当前页数据上过滤。