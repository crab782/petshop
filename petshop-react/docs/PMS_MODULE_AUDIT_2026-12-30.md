# 商家端 PMS 模块审计报告（2026-12-30）

报告日期：2026-12-30  
有效范围：`petshop-react` 商家端 M12 PMS 模块，对照 `petshop-vue` 旧前端。  
说明：本次为源码、路由、配置、API 的静态遍历与构建验证，未在浏览器中实际点击页面。

## 1. 覆盖情况

- 路由：`petshop-react/src/router/modules/pms.ts` 与 `petshop-vue/src/router/modules/pms.ts` 一致。
- 页面：Vue 31 个 PMS 页面均有对应 React 页面。
  - 9 个 React 重写视图位于 `src/views/merchant/pms/`。
  - 31 个迁移页面位于 `src/migrated/views/merchant/pms/`。
- 空文件：React PMS 相关源码无 0 字节文件；Vue 侧 `src/api/pms/serviceRecord.ts` 为空文件，React 侧已实现。
- 菜单：`MerchantLayout.vue` 与 `merchantMenuConfig.ts` 的 PMS 菜单项一致。

## 2. 本次已修复问题

### 2.1 API 端点与缺失函数

- 重写 `src/api/pms/serviceRecord.ts`：
  - 原端点全部错误，且缺少多个函数。
  - 现按 `/api/merchant/pms/service-records`、`service-exceptions`、`service-improvements`、`service-process/:id/stats` 对齐，并补齐反馈、质量检查、异常、改进等函数。
- 修正 `src/api/pmsServiceRecord.ts` 的质量检查端点：
  - `/quality-checks` → `/quality`。
- 修正 `src/api/pms/technician.ts`：
  - 请假端点改为 `/api/merchant/pms/technicians/leaves`。
  - 补齐 `getTechnicianSkills`、`updateTechnicianSkills`、`getTrainings`、`createTraining`。

### 2.2 响应解包错误

项目请求拦截器会解包 `ApiResponse.data`，但以下页面仍按未解包结构读取，导致列表为空或详情异常，已改为兼容读取：

- `src/views/merchant/pms/service-items/index.tsx`
- `src/views/merchant/pms/service-items/edit.tsx`
- `src/views/merchant/pms/service-package/index.tsx`
- `src/views/merchant/pms/service-process/index.tsx`
- `src/views/merchant/pms/service-standard/index.tsx`
- `src/views/merchant/pms/service-quality/index.tsx`
- `src/views/merchant/pms/service-records/index.tsx`
- `src/views/merchant/pms/technicians/index.tsx`
- `src/migrated/views/merchant/pms/technicians/edit.tsx`
- `src/migrated/views/merchant/pms/technicians/schedule.tsx`
- `src/migrated/views/merchant/pms/technicians/leave.tsx`
- `src/migrated/views/merchant/pms/technicians/commission.tsx`
- `src/migrated/views/merchant/pms/technicians/assessment.tsx`
- `src/migrated/views/merchant/pms/technicians/schedule/index.tsx`
- `src/migrated/views/merchant/pms/technicians/leave/index.tsx`

### 2.3 遗漏字段与日期筛选

- `service-quality` 添加质量检查弹窗补齐旧 Vue 的“检查项目”“检查结果”“改进建议”字段。
- `service-quality`、`service-records` 日期范围结束时间改为当天 23:59:59.999，避免漏掉结束日期当天数据。

### 2.4 孤儿目录清理

- 删除 `src/app/pages/merchant/pms/`（23 个文件，0 处引用，与 `MIGRATION_PLAN.md` 收敛目标冲突）。

## 3. 仍存在的旧项目继承问题（未改动）

以下问题在旧 Vue 页面中同样存在，属于非 React 迁移独有缺口：

- `appointments/*` 页面使用静态演示数据，未接后端 API。
- `analysis/*` 页面使用静态演示数据。
- `service-quality` 详情弹窗仍提示“功能开发中”。
- `technicians/commission` 导出仍提示“开发中”。
- `service-process` 删除/排序只修改本地列表，未调用后端接口。
- `service-records` 列表“添加记录”跳转 `/merchant/pms/service-records/create`，路由中无此页面。
- 菜单“服务记录详情”路径 `/merchant/pms/service-records/detail` 会命中 `service-records/:id` 并把 `detail` 当作 id；Vue 侧存在相同配置。
- 迁移页面仍保留 `@ts-nocheck` 与既有 lint 债务，本次未扩展处理。

## 4. 验证结果

- `npx tsc --noEmit`：通过。
- `npm run build`：通过。
- 修改的非迁移 PMS 文件与 API 文件 `eslint`：通过。
- 迁移页面 `eslint`：仍受既有 `@ts-nocheck` 等问题影响，本次未清空。
- 未运行浏览器/E2E，无法验证实际交互与样式。
