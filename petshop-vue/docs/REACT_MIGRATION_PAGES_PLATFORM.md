# 开放平台 / 合规 / 财务 / 风控页面迁移清单

> 总览见 [REACT_MIGRATION_PAGES_OVERVIEW.md](./REACT_MIGRATION_PAGES_OVERVIEW.md)。

## 1. 模块概况

共 **29 个页面、11,061 行**；API 调用 186 处、路由跳转 37 处、响应式状态 188 处、Element Plus 页面 10 个、ui 组件页面 19 个。

| 子域 | 页面数 | 布局 | 组件特征 | API 特征 |
|---|---:|---|---|---|
| `developer/` | 10 | `DeveloperLayout.vue` | 10/10 页使用 Element Plus，0 页用 `ui/` | `@/api/open-api/*`（application/api-key/webhook/stats/sdk） |
| `compliance/` | 5 | 独立路由 | 5/5 页用 `ui/`，0 页用 Element Plus | `@/api/compliance/pet-identity`（5 页） |
| `finance/` | 7 | 独立路由 | 7/7 页用 `ui/` | `insurance`、`finance/collection`、`finance/credit` |
| `risk-control/` | 7 | 独立路由 | 7/7 页用 `ui/` | 0 处 API import（使用硬编码/本地 mock 数据） |

**交互与数据流**：
- `developer/`：完整 Element Plus 表单/表格/详情页，迁移时优先全部转为 Ant Design 5，避免与 `ui/` 混用。
- `compliance/pet-identity/create.vue`：典型表单页，`reactive(formData)` + `formErrors` + `computed(isEdit = !!route.query.id)` + `createPetIdentity/updatePetIdentity` + `toast.success`，React 版用 `useSearchParams` + `react-hook-form`。
- `finance/`：催收记录、信用评分、保险保单，含详情/统计页，接口层可直接复用。
- `risk-control/`：7 个页面均无 API import（规则、刷单、图片审核、敏感词、价格监控等），迁移时需先确认真实后端接口再接入 TanStack Query，避免带入 mock 数据。

**迁移价值**：这 29 个页面边界清晰、体量小（2,406～4,009 行/域），建议作为 React 迁移的首批试点域，用于验证 UI 选型、请求层与测试策略。

## 2. 完整页面迁移清单

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/compliance/pet-identity/archive.vue` | 462 | compliance/pet-identity | 3/0 | 1 | L | `src/pages/compliance/pet-identity/archive.tsx` | query→useSearchParams；多API编排→TanStack Query |
| `src/views/compliance/pet-identity/chip.vue` | 399 | compliance/pet-identity | 7/0 | 1 | M | `src/pages/compliance/pet-identity/chip.tsx` | query→useSearchParams |
| `src/views/compliance/pet-identity/create.vue` | 482 | compliance/pet-identity | 6/0 | 1 | M | `src/pages/compliance/pet-identity/create.tsx` | query→useSearchParams |
| `src/views/compliance/pet-identity/detail.vue` | 694 | compliance/pet-identity | 5/0 | 4 | XL | `src/pages/compliance/pet-identity/detail.tsx` | query→useSearchParams |
| `src/views/compliance/pet-identity/index.vue` | 390 | compliance/pet-identity | 5/0 | 4 | L | `src/pages/compliance/pet-identity/index.tsx` | 标准CRUD/展示页 |
| `src/views/developer/DeveloperLayout.vue` | 179 | - | 0/12 | 4 | M | `src/pages/developer/DeveloperLayout.tsx` | Element Plus(12类)→AntD |
| `src/views/developer/developer-api-keys/create.vue` | 205 | open-api/api-key, open-api/application | 0/13 | 2 | M | `src/pages/developer/developer-api-keys/create.tsx` | Element Plus(13类)→AntD；query→useSearchParams |
| `src/views/developer/developer-api-keys/index.vue` | 230 | open-api/api-key, open-api/application | 0/11 | 1 | L | `src/pages/developer/developer-api-keys/index.tsx` | Element Plus(11类)→AntD |
| `src/views/developer/developer-api-stats/index.vue` | 381 | open-api/application, open-api/stats | 0/12 | 0 | XL | `src/pages/developer/developer-api-stats/index.tsx` | Element Plus(12类)→AntD；多API编排→TanStack Query |
| `src/views/developer/developer-applications/create.vue` | 185 | open-api/application | 0/9 | 1 | M | `src/pages/developer/developer-applications/create.tsx` | Element Plus(9类)→AntD；query→useSearchParams |
| `src/views/developer/developer-applications/detail.vue` | 338 | open-api/api-key, open-api/application, open-api/stats, open | 0/14 | 5 | XL | `src/pages/developer/developer-applications/detail.tsx` | Element Plus(14类)→AntD；query→useSearchParams；多API编排→TanStack Query |
| `src/views/developer/developer-applications/index.vue` | 226 | open-api/application | 0/9 | 3 | L | `src/pages/developer/developer-applications/index.tsx` | Element Plus(9类)→AntD |
| `src/views/developer/developer-sdks/index.vue` | 292 | open-api/sdk | 0/13 | 0 | L | `src/pages/developer/developer-sdks/index.tsx` | Element Plus(13类)→AntD |
| `src/views/developer/developer-webhook-subscriptions/create.vue` | 182 | open-api/application, open-api/webhook | 0/7 | 1 | L | `src/pages/developer/developer-webhook-subscriptions/create.tsx` | Element Plus(7类)→AntD；query→useSearchParams |
| `src/views/developer/developer-webhook-subscriptions/index.vue` | 188 | open-api/application, open-api/webhook | 0/11 | 2 | L | `src/pages/developer/developer-webhook-subscriptions/index.tsx` | Element Plus(11类)→AntD |
| `src/views/finance/collection/record-detail.vue` | 383 | finance/collection | 7/0 | 2 | L | `src/pages/finance/collection/record-detail.tsx` | :id 参数→useParams |
| `src/views/finance/collection/records.vue` | 504 | finance/collection | 8/0 | 1 | L | `src/pages/finance/collection/records.tsx` | 多API编排→TanStack Query |
| `src/views/finance/credit/assessment-detail.vue` | 238 | finance/credit | 3/0 | 2 | M | `src/pages/finance/credit/assessment-detail.tsx` | :id 参数→useParams |
| `src/views/finance/credit/my-score.vue` | 319 | finance/credit | 4/0 | 0 | M | `src/pages/finance/credit/my-score.tsx` | 标准CRUD/展示页 |
| `src/views/finance/insurance/my-claims.vue` | 245 | insurance | 6/0 | 0 | S | `src/pages/finance/insurance/my-claims.tsx` | 标准CRUD/展示页 |
| `src/views/finance/insurance/my-policies.vue` | 281 | insurance | 6/0 | 1 | M | `src/pages/finance/insurance/my-policies.tsx` | 标准CRUD/展示页 |
| `src/views/finance/insurance/products.vue` | 249 | insurance | 7/0 | 1 | M | `src/pages/finance/insurance/products.tsx` | 标准CRUD/展示页 |
| `src/views/risk-control/audit-logs/index.vue` | 466 | - | 7/0 | 0 | L | `src/pages/risk-control/audit-logs/index.tsx` | 多API编排→TanStack Query |
| `src/views/risk-control/brush-orders/index.vue` | 587 | - | 7/0 | 0 | L | `src/pages/risk-control/brush-orders/index.tsx` | 标准CRUD/展示页 |
| `src/views/risk-control/dashboard/index.vue` | 376 | - | 4/0 | 0 | M | `src/pages/risk-control/dashboard/index.tsx` | 标准CRUD/展示页 |
| `src/views/risk-control/image-audits/index.vue` | 563 | - | 6/0 | 0 | L | `src/pages/risk-control/image-audits/index.tsx` | 标准CRUD/展示页 |
| `src/views/risk-control/price-monitors/index.vue` | 678 | - | 7/0 | 0 | L | `src/pages/risk-control/price-monitors/index.tsx` | 标准CRUD/展示页 |
| `src/views/risk-control/rules/index.vue` | 642 | - | 8/0 | 0 | L | `src/pages/risk-control/rules/index.tsx` | 标准CRUD/展示页 |
| `src/views/risk-control/sensitive-words/index.vue` | 697 | - | 9/0 | 0 | L | `src/pages/risk-control/sensitive-words/index.tsx` | 标准CRUD/展示页 |
