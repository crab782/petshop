# 商家端 M4–M10 模块审计报告（2026-12-30）

报告日期：2026-12-30  
范围：`petshop-react` 商家端 M4 服务管理、M5 商品与订单、M6 评价与营收、M7 病历管理、M8 入驻申请、M9 KYC 实名认证、M10 拍卖管理，对照 `petshop-vue`。  
说明：静态遍历源码、路由、API、页面文件，并运行类型检查与构建；未在浏览器中实际点击验证。

## 1. 覆盖情况

- 路由与页面文件齐全，无缺失页面、无 0 字节 PMS 相关页面文件。
- 实际路由映射：
  - React 重写视图：`service-edit`、`merchant-products`、`product-edit`、`merchant-orders`、`merchant-product-orders`、`medical-record/detail`。
  - 迁移视图：`merchant-services`、`merchant-reviews`、`categories`、`stats-revenue`、`medical-record` 列表/编辑、`application/*`、`kyc/*`、`auction-manage`。
- M8 存在未被路由引用的旧重写组件 `src/views/merchant/application/*`；当前实际路由到 `src/migrated/views/merchant/application/*`。

## 2. 本次修复

### 2.1 迁移生成器与表单绑定

- 修复 `scripts/migrate-vue-sfc.mjs`：
  - `v-model` 被提前跳过的缺陷，恢复输入框、文本域、下拉框、分页器、对话框等双向绑定生成。
  - `Dialog v-model:open` 映射为 Radix 的 `open` / `onOpenChange`。
  - `ElPagination` 的 `current-page` / `page-size` 映射为对应属性与更新回调。
  - `@/composables/{usePagination,useSearch,useForm,useAsync,useToast}` 映射到兼容层 `compat/hooks`，避免迁移页混用 React hooks 与 `.value` 语义。
- `compat/hooks.ts` 补充导出 `useAsync`。
- 用修正后的生成器重新生成 M4–M9 相关迁移页面，恢复搜索、表单、分页和弹窗绑定。
- 恢复 `auction-manage` 重新生成后丢失的 `ElMessage`、`ElMessageBox`、`Money`、`Delete` 导入。

### 2.2 页面与 API 修复

- `merchant-orders`：统一改用 `getMerchantOrders` / `updateOrderStatus`，与旧 Vue 及 API 语义一致。
- `medical-record/edit`：补充缺失的 `getMedicalRecordTemplateList` 导入，模板列表可正常获取。
- KYC：
  - `kyc/index` 改用当前登录商户 ID（回退为 1），并兼容拦截器解包后的列表响应。
  - `kyc/legal`、`kyc/operator`、`kyc/vet` 修复 OCR、人脸识别、提交认证仍按未解包 `res.data.code` 读取的问题。

## 3. 仍存在的旧项目继承问题（未改动）

- `auction-manage` 仍调用 `/api/merchant/auctions`，当前 Java 后端只有 `/api/auctions` 公共拍卖接口，缺少商家拍卖 CRUD 端点；旧 Vue 同样如此。
- `auction-manage` 使用原生 `fetch`，不会自动携带请求拦截器中的认证头。
- `merchant-products`、`merchant-reviews`、`stats-revenue`、`application/status` 等仍为旧实现逻辑，部分筛选条件未传给后端，只在当前页数据上过滤。
- M8 未路由的 `src/views/merchant/application/*` 与迁移页功能重叠，属于历史遗留重复实现。
- 迁移页仍整体带有 `@ts-nocheck`，并存在旧 lint 债务。

## 4. 验证结果

- `npx tsc --noEmit`：通过。
- `npm run build`：通过。
- 未运行浏览器/E2E，无法验证实际交互与样式。
