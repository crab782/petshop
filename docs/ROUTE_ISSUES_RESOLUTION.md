# React 路由剩余问题解决文档

本文档对应 2026-12-30 路由检查后的 7 个未解决问题。每个问题包含原因、影响、解决步骤、验证命令和人工确认项。

## 1. `src/router/adapter.tsx` 类型错误

### 问题

- 位置：`petshop-react/src/router/adapter.tsx:55`
- 错误：`ReactRouteObject` 基于 `NonIndexRouteObject`，不允许 `index: true`。
- 影响：`npm run typecheck` 失败 1 项；不阻塞 build/test。

### 解决步骤

1. 修改 `petshop-react/src/router/tree.ts`，让 `ReactRouteObject` 同时支持普通路由和索引路由。

```ts
import type { IndexRouteObject, NonIndexRouteObject } from 'react-router-dom'

export type ReactRouteObject =
  | (Omit<NonIndexRouteObject, 'handle' | 'children'> & {
      handle?: ReactRouteHandle
      children?: ReactRouteObject[]
    })
  | (Omit<IndexRouteObject, 'handle'> & {
      handle?: ReactRouteHandle
    })
```

2. 重新运行类型检查。

### 验证

```bash
cd petshop-react
npm run typecheck
```

### 人工确认

- 确认 `decorate()` 中生成的 `{ index: true, element }` 对象仍可被 `RouterProvider` 接受。

## 2. lint 全量失败

### 问题

- `npm run lint` 报告 7196 errors / 21 warnings。
- 本轮改动文件中仍有 29 个未使用变量/导入。

### 解决步骤

1. 先清理本轮改动文件中的 29 个错误，按错误类型处理：
   - 未使用的 UI 导入：删除导入。
   - 未使用的状态/函数：删除状态或函数；若函数供未来使用，保留并加下划线前缀 `_name`。
   - 未使用的查询结果：改为只解构需要字段，或删除赋值。
2. 将存量 lint 错误拆分为独立清理任务，不阻塞路由修复。
3. 在 CI 中将 lint 设为 warning 或逐步降低错误数，避免一次性清理全部 7000+ 错误。

### 验证

```bash
cd petshop-react
npm run lint -- src/router/permission.tsx src/views/merchant/crm/customers/detail.tsx src/views/merchant/crm/customers/edit.tsx src/views/merchant/crm/members/edit.tsx src/views/merchant/his/ExaminationEdit.tsx src/views/merchant/pms/service-process/index.tsx src/views/merchant/pms/service-standard/index.tsx src/views/user/UrgentTransferDetail.tsx src/views/user/pay-success/index.tsx
```

### 人工确认

- 确认删除未使用变量不会破坏 JSX 依赖。

## 3. `useParams` / `useSearchParams` 页面未全部排查

### 问题

- 已排查：CRM、HIS、PMS、用户端 detail/edit、Pay、pay-success、checkout、appointment-confirm、Search、BI reports。
- 未排查：finance、admin BI、merchant pms service-quality、其它 detail/edit 页面。

### 解决步骤

1. 使用以下命令列出所有参数读取点：

```bash
cd petshop-react
grep -R "useParams\|useSearchParams" src --include="*.tsx" --include="*.ts" -l
```

2. 对每个文件执行统一守卫：
   - `id` 必须通过 `Number.isFinite(Number(id))` 校验。
   - 非法 id 显示 toast，并 `navigate(..., { replace: true })`。
   - 查询参数缺失时使用默认值。
   - 非法查询参数显示 toast 并回退默认值。
   - 异步请求使用 `active` 标志防止旧请求覆盖新状态。

3. 为每个页面补充最小测试：合法 id、非法 id、参数变化、刷新深链。

### 验证

```bash
cd petshop-react
npm run test
```

### 人工确认

- 确认所有 detail/edit 路由的参数名称与 Vue 路由表一致。

## 4. 迁移页面与手写页面双实现

### 问题

- 运行时使用 `src/migrated/views/...`。
- 测试使用 `src/views/...`。
- 部分修复可能只覆盖其中一侧。

### 解决步骤

1. 以 `src/migrated/views` 作为运行时唯一实现。
2. 将 `src/views` 标记为测试/兼容层，或逐步删除。
3. 对每次修复，同时检查两侧文件是否需要同步。
4. 建立 parity checklist：路由、参数、权限、状态清理、错误提示。

### 验证

```bash
cd petshop-react
npm run build
npm run test
```

### 人工确认

- 确认删除 `src/views` 不影响测试导入。

## 5. 403 页面路由未定义

### 问题

- 权限不足时仅 toast + 跳首页。
- 用户无法区分 403 与普通跳转。

### 解决步骤

1. 在路由表中新增 `/forbidden` 路由和 `Forbidden` 页面。
2. 修改 `permissionGuard`，权限不足时跳转 `/forbidden` 而不是首页。

```ts
if (!validateRouteMeta(pathname, auth, meta)) {
  toast.error('无权访问该页面')
  navigate('/forbidden', { replace: true })
  return
}
```

3. `Forbidden` 页面提供“返回首页”和“重新登录”按钮。

### 验证

- 手动访问无权限路由，确认跳转到 `/forbidden`。

### 人工确认

- 确认 `/forbidden` 不需要登录即可访问。

## 6. `window.scrollTo(0, 0)` 影响滚动恢复

### 问题

- `src/App.tsx` 在每次路由订阅时执行 `window.scrollTo(0, 0)`。
- 可能破坏浏览器返回时的滚动位置恢复。

### 解决步骤

1. 仅在 pathname 变化时滚动到顶部。
2. 使用 `useRef` 记录上一次 pathname。

```ts
const lastPathname = useRef(router.state.location.pathname)

const syncRouteEffects = () => {
  // ... meta / permission / title
  if (router.state.location.pathname !== lastPathname.current) {
    window.scrollTo(0, 0)
    lastPathname.current = router.state.location.pathname
  }
}
```

3. 或使用 React Router 的 `<ScrollRestoration />` 替代手动滚动。

### 验证

- 手动测试：进入长页面 -> 跳转 -> 返回，确认滚动位置符合预期。

### 人工确认

- 确认产品要求：是否每次路由切换都滚动到顶部。

## 7. 生产环境需部署新增 nginx 配置

### 问题

- 新增 `petshop-react/nginx.conf` 仅在仓库中，未部署。
- 刷新深链在生产环境可能 404。

### 解决步骤

1. 将 `petshop-react/nginx.conf` 部署到前端服务器。
2. 确保 `try_files $uri $uri/ /index.html;` 生效。
3. 验证深链：

```bash
curl -I https://example.com/user/orders/detail/123
```

预期返回 `200 OK`，而不是 `404`。

4. 部署后执行 E2E 冒烟测试。

### 验证

```bash
curl -s -o /dev/null -w "%{http_code}" https://example.com/user/orders/detail/123
```

### 人工确认

- 确认部署平台支持自定义 nginx 配置。
- 确认 HTTPS、缓存头和 gzip 配置未被覆盖。

## 统一验证命令

```bash
cd petshop-react
npm run lint
npm run typecheck
npm run test
npm run build
node scripts/audit-routes.mjs
```

## 回滚

- 本文档仅新增文档，无代码变更，可直接删除 `docs/ROUTE_ISSUES_RESOLUTION.md`。
- 若后续按文档修改代码，建议每次修改单独提交，便于回滚。
## 本次已落地修复（代码）

- `src/router/tree.ts`：`ReactRouteObject` 支持索引路由，解决 `adapter.tsx` 的类型错误。
- `src/router/adapter.tsx`：为 `decorate()` 增加显式类型，移除未使用导入/变量。
- `src/router/permission.tsx`：保留权限守卫逻辑；权限不足时通过 `resolveRoute('403')` 跳转 403 页面。
- `src/router/root.ts`、`src/router/views.ts`：新增 `/forbidden`（name: `403`）路由和视图映射。
- `src/views/error/Forbidden.tsx`：新增 403 页面。
- `src/App.tsx`：只在 `pathname` 变化时执行 `window.scrollTo(0, 0)`。
- 9 个本轮 touched 页面：清理 29 个 lint 未使用变量/导入。

## 本次验证

- `npm run typecheck`：通过。
- `npm run test`：通过（33 files / 383 tests）。
- `npm run build`：通过（有 chunk 体积警告）。
- `npm run lint`（仅本轮 touched 文件）：0 error，2 warning（`adapter.tsx` 的 `export *` 与 fast-refresh 警告）。

## 本次补充修改（根据最新要求）

- `petshop-react/nginx.conf` 保留，作为非生产/部署参考；未删除。
- `petshop-react/src/views/error/Forbidden.tsx`：新增各端登录入口链接（用户/商户/平台），切换端通过登录页进行。
- 双实现统一：110 个重叠页面的 `src/migrated/views/...` 文件改为 re-export 对应的 `src/views/...` 手写实现，运行时与测试使用同一实现。

## 仍需人工确认

- `window.scrollTo(0, 0)` 仍保留在 pathname 变化时；若要恢复浏览器滚动位置，可改用 `ScrollRestoration`。
- 双实现中未重叠的页面仍分别维护；后续迁移可继续收敛。
