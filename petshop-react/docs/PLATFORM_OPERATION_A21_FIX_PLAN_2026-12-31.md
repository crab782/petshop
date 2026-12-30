# 平台端 A21 运营人员管理修复计划（2026-12-31）

## 当前状态
- React 构建已通过：`npm run build` 成功。
- 前端 API 已统一到 `/api/admin/operation/*`（来自 origin 的新 `operationUser.ts`）。
- 合并冲突造成的 11 个迁移页语法损坏已恢复，构建恢复。
- Java 后端 `OperationController` 与 `Operation*Service` 已实现，路由与前端 API 基本一致。
- Go 后端 `platform_handler.go` 仍为占位实现，未接入数据库。

## 第 1 步：API 路径与函数名对齐（部分完成）
已完成：
- `/api/admin/operation/users`
- `/api/admin/operation/roles`
- `/api/admin/operation/permissions`
- `/api/admin/operation/attendance`
- `/api/admin/operation/salary`
- `/api/admin/operation/performance`

仍缺：
- 迁移页仍调用旧函数名，新 API 文件未导出：
  - `resetOperationUserPassword`
  - `getSalaryById`, `addSalary`, `updateSalary`, `deleteSalary`
  - `getSalarySettings`, `updateSalarySetting`
  - `getPerformanceById`, `addPerformance`, `deletePerformance`
  - `getKPIS`, `deleteKPI`
- 迁移页未把筛选/分页参数传给后端。

## 第 2 步：清理迁移债务
- 移除 6 个 A21 迁移页的 `@ts-nocheck`。
- 修复 `handleSearch(e)` 无参数、`onKeyUp` 生成器残留。
- 将客户端过滤改为服务端筛选/分页。

## 第 3 步：补齐 Java 后端缺口
- 补齐前端独有的批量接口，或从前端移除：
  - `batchUpdateOperationUserStatus`
  - `batchDeleteOperationUsers`
- 校验 `getCurrentAdminId()` TODO（`OperationUserController` 返回固定 1）。
- 统一 `OperationUserController` 与 `OperationController` 职责。

## 第 4 步：Go 后端实现
- 新增 operation model/repository/service/handler。
- 替换 `platform_handler.go` 占位返回。
- 修复 `CalculateSalary`、`EvaluatePerformance`、`UpdateUserStatus`、`UpdateSalarySettings` 的错误返回。

## 第 5 步：验证
- `npx tsc --noEmit`
- `npm run build`
- Java/Go 编译与接口联调
- 记录无法在浏览器中验证的交互。