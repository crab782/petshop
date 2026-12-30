# 模块 13：营销 / 促销 / 运营——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`（清单将 `controller/promotion/PromotionFullReductionController.java` 的类级 `@RequestMapping` 误计为端点，实际 9 个；真实上游服务 `service/impl/FlashSaleServiceImpl.java` 409 行、`GroupBuyingServiceImpl.java` 376 行、`PromotionFullReductionServiceImpl.java` 264 行位于 `service/impl/` 根包，不在清单指定目录但为 Java 真实业务实现，必须逐条对照）。

**核心结论先行**：Go 侧 `promotion_handler.go`（36 条路由）实现了**进程内 map 内存业务**（秒杀、拼团、满减），是本次审计中少数有真实状态流转的模块，但与 Java MyBatis-Plus + `@Transactional` 实现相比在校验、时间窗、限购、库存、分页、成团 24h 机制、统计字段上有系统性缺失；`marketing_handler.go`（30 条路由）与 `currency_handler.go` 中运营相关 41 条路由（19 条 merchant-stats + 22 条 service-dispute）全部为固定返回桩。**Go 侧真实实现方法数 = 20 / 297（Java 业务方法口径：90 端点 + 207 服务方法）；其中 20 个方法具备内存状态变更/计算，但无持久化，仍有大量 P0/P1 偏差。**

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点：指定清单 6 个 Controller（90 个端点，按类列完整清单）

#### `controller/api/FlashSaleController.java`（14 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/flash-sales` | `getFlashSales` | @Parameter(description = "页码，从 1 开始") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize, @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy, @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultVa | `ResponseEntity<ApiResponse<PageResponse<FlashSaleDTO>>>` | 29 |
| GET | `/api/admin/flash-sales/search` | `searchFlashSales` | @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId, @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword, @Parameter(description = "状态") @RequestParam(required = false) String status, @Parameter(description = "页码，从 1 开始") @RequestParam(defaultValue = "1") in | `ResponseEntity<ApiResponse<PageResponse<FlashSaleDTO>>>` | 54 |
| GET | `/api/admin/flash-sales/{id}` | `getFlashSaleById` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<FlashSaleDTO>>` | 80 |
| POST | `/api/admin/flash-sales` | `createFlashSale` | @Parameter(description = "秒杀活动信息", required = true) @RequestBody FlashSaleDTO flashSaleDTO | `ResponseEntity<ApiResponse<FlashSaleDTO>>` | 97 |
| PUT | `/api/admin/flash-sales/{id}` | `updateFlashSale` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id, @Parameter(description = "秒杀活动信息", required = true) @RequestBody FlashSaleDTO flashSaleDTO | `ResponseEntity<ApiResponse<FlashSaleDTO>>` | 111 |
| DELETE | `/api/admin/flash-sales/{id}` | `deleteFlashSale` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | 126 |
| DELETE | `/api/admin/flash-sales/batch` | `batchDeleteFlashSales` | @Parameter(description = "秒杀活动 ID 列表", required = true) @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Void>>` | 139 |
| PUT | `/api/admin/flash-sales/{id}/start` | `startFlashSale` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<FlashSaleDTO>>` | 152 |
| PUT | `/api/admin/flash-sales/{id}/end` | `endFlashSale` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<FlashSaleDTO>>` | 165 |
| GET | `/api/admin/flash-sales/active` | `getActiveFlashSales` |  | `ResponseEntity<ApiResponse<List<FlashSaleDTO>>>` | 178 |
| POST | `/api/admin/flash-sales/{id}/order` | `placeFlashOrder` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id, @Parameter(description = "用户 ID", required = true) @RequestParam Integer userId, @Parameter(description = "购买数量", required = false, example = "1") @RequestParam(defaultValue = "1") Integer quantity | `ResponseEntity<ApiResponse<FlashOrderDTO>>` | 190 |
| GET | `/api/admin/flash-sales/{id}/orders` | `getFlashOrders` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<List<FlashOrderDTO>>>` | 206 |
| GET | `/api/admin/flash-sales/{id}/stats` | `getFlashSaleStatistics` | @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 219 |
| GET | `/api/admin/flash-sales/user/{userId}/history` | `getFlashOrderHistory` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "页码，从 1 开始") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize | `ResponseEntity<ApiResponse<PageResponse<FlashOrderDTO>>>` | 232 |
#### `controller/api/GroupBuyingController.java`（13 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/group-buying` | `getGroupBuyings` | @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize, @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy, @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultVa | `ResponseEntity<ApiResponse<PageResponse<GroupBuyingDTO>>>` | 32 |
| GET | `/api/admin/group-buying/search` | `searchGroupBuyings` | @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId, @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword, @Parameter(description = "状态") @RequestParam(required = false) String status, @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") in | `ResponseEntity<ApiResponse<PageResponse<GroupBuyingDTO>>>` | 60 |
| GET | `/api/admin/group-buying/{id}` | `getGroupBuyingById` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<GroupBuyingDTO>>` | 91 |
| POST | `/api/admin/group-buying` | `createGroupBuying` | @Parameter(description = "拼团活动信息", required = true) @RequestBody GroupBuyingDTO groupBuyingDTO | `ResponseEntity<ApiResponse<GroupBuyingDTO>>` | 108 |
| PUT | `/api/admin/group-buying/{id}` | `updateGroupBuying` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id, @Parameter(description = "拼团活动信息", required = true) @RequestBody GroupBuyingDTO groupBuyingDTO | `ResponseEntity<ApiResponse<GroupBuyingDTO>>` | 122 |
| DELETE | `/api/admin/group-buying/{id}` | `deleteGroupBuying` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | 137 |
| DELETE | `/api/admin/group-buying/batch` | `batchDeleteGroupBuyings` | @Parameter(description = "拼团活动 ID 列表", required = true) @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Void>>` | 150 |
| PUT | `/api/admin/group-buying/{id}/start` | `startGroupBuying` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<GroupBuyingDTO>>` | 163 |
| PUT | `/api/admin/group-buying/{id}/end` | `endGroupBuying` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<GroupBuyingDTO>>` | 176 |
| POST | `/api/admin/group-buying/{id}/join` | `joinGroupBuying` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id, @Parameter(description = "用户 ID", required = true) @RequestParam Integer userId | `ResponseEntity<ApiResponse<GroupOrderDTO>>` | 189 |
| GET | `/api/admin/group-buying/{id}/orders` | `getGroupOrders` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<List<GroupOrderDTO>>>` | 204 |
| GET | `/api/admin/group-buying/{id}/stats` | `getGroupBuyingStatistics` | @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 217 |
| GET | `/api/admin/group-buying/user/{userId}/history` | `getGroupOrderHistory` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize, @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt")  | `ResponseEntity<ApiResponse<PageResponse<GroupOrderDTO>>>` | 230 |
#### `controller/operations/MerchantStatsController.java`（19 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/operations/merchant-stats/dashboard` | `getDashboard` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId | `ApiResponse<Map<String, Object>>` | 31 |
| GET | `/api/admin/operations/merchant-stats/revenue` | `getRevenueStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<Map<String, Object>>` | 39 |
| GET | `/api/admin/operations/merchant-stats/appointments` | `getAppointmentStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<Map<String, Object>>` | 49 |
| GET | `/api/admin/operations/merchant-stats/revenue/export` | `getRevenueStatsForExport` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<List<Map<String, Object>>>` | 59 |
| GET | `/api/admin/operations/merchant-stats/appointments/export` | `getAppointmentStatsForExport` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<List<Map<String, Object>>>` | 69 |
| GET | `/api/admin/operations/merchant-stats/reviews/recent` | `getRecentReviews` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "数量限制") @RequestParam(defaultValue = "10") int limit | `ApiResponse<List<Review>>` | 79 |
| GET | `/api/admin/operations/merchant-stats/appointments/recent` | `getRecentAppointments` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "数量限制") @RequestParam(defaultValue = "10") int limit | `ApiResponse<List<Appointment>>` | 88 |
| GET | `/api/admin/operations/merchant-stats/orders/recent` | `getRecentOrders` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "数量限制") @RequestParam(defaultValue = "10") int limit | `ApiResponse<List<ProductOrder>>` | 97 |
| GET | `/api/admin/operations/merchant-stats/products` | `getProductStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<Map<String, Object>>` | 106 |
| GET | `/api/admin/operations/merchant-stats/services` | `getServiceStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<Map<String, Object>>` | 116 |
| GET | `/api/admin/operations/merchant-stats/reviews` | `getReviewStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<Map<String, Object>>` | 126 |
| GET | `/api/admin/operations/merchant-stats/products/export` | `getProductStatsForExport` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<List<Map<String, Object>>>` | 136 |
| GET | `/api/admin/operations/merchant-stats/monthly` | `getMonthlyStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "月份") @RequestParam String month | `ApiResponse<Map<String, Object>>` | 146 |
| GET | `/api/admin/operations/merchant-stats/yearly` | `getYearlyStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "年份") @RequestParam Integer year | `ApiResponse<Map<String, Object>>` | 155 |
| GET | `/api/admin/operations/merchant-stats/products/ranking` | `getProductSalesRanking` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "返回数量") @RequestParam(defaultValue = "10") int limit, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pa | `ApiResponse<List<Map<String, Object>>>` | 164 |
| GET | `/api/admin/operations/merchant-stats/services/ranking` | `getServiceBookingRanking` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "返回数量") @RequestParam(defaultValue = "10") int limit, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pa | `ApiResponse<List<Map<String, Object>>>` | 175 |
| GET | `/api/admin/operations/merchant-stats/customers` | `getCustomerStats` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate | `ApiResponse<Map<String, Object>>` | 186 |
| GET | `/api/admin/operations/merchant-stats/orders/trend` | `getOrderTrend` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate, @Parameter(description = "分组方式：day/wee | `ApiResponse<List<Map<String, Object>>>` | 196 |
| GET | `/api/admin/operations/merchant-stats/revenue/trend` | `getRevenueTrend` | @Parameter(description = "商家 ID") @RequestParam Integer merchantId, @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate, @Parameter(description = "分组方式：day/wee | `ApiResponse<List<Map<String, Object>>>` | 207 |
#### `controller/operations/ServiceDisputeController.java`（22 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/operations/service-dispute/list` | `getList` | @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId, @Parameter(description = "用户 ID") @RequestParam(required = false) Long userId, @Parameter(description = "纠纷状态：0-待处理，1-处理中，2-已协商，3-已仲裁，4-已完成，5-已取消") @RequestParam(required = false) Integer status, @Parameter(description = "纠纷类型：1-服务质量，2-服 | `ApiResponse<Map<String, Object>>` | 29 |
| GET | `/api/admin/operations/service-dispute/{id}` | `getDetail` | @Parameter(description = "纠纷 ID") @PathVariable Long id | `ApiResponse<ServiceDispute>` | 42 |
| POST | `/api/admin/operations/service-dispute/create` | `create` | @Parameter(description = "服务纠纷信息") @RequestBody ServiceDispute serviceDispute | `ApiResponse<ServiceDispute>` | 50 |
| PUT | `/api/admin/operations/service-dispute/update` | `update` | @Parameter(description = "服务纠纷信息") @RequestBody ServiceDispute serviceDispute | `ApiResponse<String>` | 58 |
| DELETE | `/api/admin/operations/service-dispute/{id}` | `delete` | @Parameter(description = "纠纷 ID") @PathVariable Long id | `ApiResponse<String>` | 66 |
| PUT | `/api/admin/operations/service-dispute/{id}/accept` | `accept` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "处理人 ID") @RequestParam Long handlerId, @Parameter(description = "处理意见") @RequestParam(required = false) String opinion | `ApiResponse<String>` | 74 |
| PUT | `/api/admin/operations/service-dispute/{id}/handle` | `handle` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "处理人 ID") @RequestParam Long handlerId, @Parameter(description = "处理结果：1-协商成功，2-仲裁成功，3-仲裁失败") @RequestParam Integer result, @Parameter(description = "退款金额") @RequestParam(required = false) java.math.BigDecimal refundAmount, @Parameter(des | `ApiResponse<String>` | 84 |
| PUT | `/api/admin/operations/service-dispute/{id}/cancel` | `cancel` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "用户 ID") @RequestParam Long userId, @Parameter(description = "取消原因") @RequestParam String reason | `ApiResponse<String>` | 97 |
| POST | `/api/admin/operations/service-dispute/process` | `addProcess` | @Parameter(description = "处理流程信息") @RequestBody DisputeProcess disputeProcess | `ApiResponse<String>` | 107 |
| GET | `/api/admin/operations/service-dispute/{id}/process` | `getProcess` | @Parameter(description = "纠纷 ID") @PathVariable Long id | `ApiResponse<List<DisputeProcess>>` | 115 |
| GET | `/api/admin/operations/service-dispute/pending` | `getPending` |  | `ApiResponse<List<ServiceDispute>>` | 123 |
| GET | `/api/admin/operations/service-dispute/statistics` | `getStatistics` | @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId | `ApiResponse<Map<String, Object>>` | 130 |
| PUT | `/api/admin/operations/service-dispute/{id}/assign` | `assignHandler` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "处理人 ID") @RequestParam Long handlerId, @Parameter(description = "处理人姓名") @RequestParam String handlerName, @Parameter(description = "处理人类型：1-客服，2-仲裁员") @RequestParam Integer handlerType | `ApiResponse<String>` | 138 |
| PUT | `/api/admin/operations/service-dispute/{id}/audit` | `auditDispute` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "审核人 ID") @RequestParam Long auditorId, @Parameter(description = "审核结果：1-通过，2-驳回") @RequestParam Integer auditResult, @Parameter(description = "审核意见") @RequestParam String auditOpinion | `ApiResponse<String>` | 149 |
| PUT | `/api/admin/operations/service-dispute/{id}/mediate` | `mediateDispute` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "处理人 ID") @RequestParam Long handlerId, @Parameter(description = "协调结果：1-协商成功，2-协商失败") @RequestParam Integer mediationResult, @Parameter(description = "协调意见") @RequestParam String mediationOpinion, @Parameter(description = "退款金额") @Reques | `ApiResponse<String>` | 160 |
| PUT | `/api/admin/operations/service-dispute/{id}/arbitrate` | `arbitrateDispute` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "仲裁员 ID") @RequestParam Long arbitratorId, @Parameter(description = "仲裁结果：1-支持用户，2-支持商家，3-部分支持") @RequestParam Integer arbitrationResult, @Parameter(description = "仲裁意见") @RequestParam String arbitrationOpinion, @Parameter(description = " | `ApiResponse<String>` | 172 |
| PUT | `/api/admin/operations/service-dispute/{id}/merchant-response` | `merchantResponse` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "商家 ID") @RequestParam Long merchantId, @Parameter(description = "回应内容") @RequestParam String response, @Parameter(description = "回应附件（JSON 数组）") @RequestParam(required = false) String responseAttachments | `ApiResponse<String>` | 185 |
| PUT | `/api/admin/operations/service-dispute/{id}/confirm` | `confirmResult` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "用户 ID") @RequestParam Long userId, @Parameter(description = "满意度（1-5）") @RequestParam Integer satisfaction | `ApiResponse<String>` | 196 |
| PUT | `/api/admin/operations/service-dispute/{id}/close` | `closeDispute` | @Parameter(description = "纠纷 ID") @PathVariable Long id, @Parameter(description = "操作人 ID") @RequestParam Long operatorId, @Parameter(description = "关闭原因") @RequestParam String closeReason | `ApiResponse<String>` | 206 |
| PUT | `/api/admin/operations/service-dispute/batch-assign` | `batchAssignHandler` | @Parameter(description = "纠纷 ID 列表") @RequestBody List<Long> ids, @Parameter(description = "处理人 ID") @RequestParam Long handlerId, @Parameter(description = "处理人姓名") @RequestParam String handlerName | `ApiResponse<String>` | 216 |
| GET | `/api/admin/operations/service-dispute/merchant/{merchantId}` | `getMerchantDisputes` | @Parameter(description = "商家 ID") @PathVariable Long merchantId, @Parameter(description = "纠纷状态") @RequestParam(required = false) Integer status | `ApiResponse<List<ServiceDispute>>` | 226 |
| GET | `/api/admin/operations/service-dispute/user/{userId}` | `getUserDisputes` | @Parameter(description = "用户 ID") @PathVariable Long userId, @Parameter(description = "纠纷状态") @RequestParam(required = false) Integer status | `ApiResponse<List<ServiceDispute>>` | 235 |
#### `controller/promotion/PromotionFullReductionController.java`（9 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/promotion/full-reduction` | `getList` | @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size, @RequestParam(required = false) String keyword, @RequestParam(required = false) Integer status, @RequestParam(required = false) Integer merchantId | `ApiResponse<Page<PromotionFullReductionDTO>>` | 26 |
| GET | `/api/promotion/full-reduction/{id}` | `getById` | @PathVariable Integer id | `ApiResponse<PromotionFullReductionDTO>` | 39 |
| POST | `/api/promotion/full-reduction` | `create` | @RequestBody PromotionFullReductionDTO dto | `ApiResponse<PromotionFullReductionDTO>` | 48 |
| PUT | `/api/promotion/full-reduction/{id}` | `update` | @PathVariable Integer id, @RequestBody PromotionFullReductionDTO dto | `ApiResponse<PromotionFullReductionDTO>` | 54 |
| DELETE | `/api/promotion/full-reduction/{id}` | `delete` | @PathVariable Integer id | `ApiResponse<Void>` | 64 |
| POST | `/api/promotion/full-reduction/{id}/start` | `start` | @PathVariable Integer id | `ApiResponse<PromotionFullReductionDTO>` | 70 |
| POST | `/api/promotion/full-reduction/{id}/end` | `end` | @PathVariable Integer id | `ApiResponse<PromotionFullReductionDTO>` | 76 |
| POST | `/api/promotion/full-reduction/check` | `checkEligibility` | @RequestParam Integer promotionId, @RequestParam BigDecimal orderAmount, @RequestParam(required = false, defaultValue = "1") Integer orderQuantity, @RequestParam Integer userId | `ApiResponse<Map<String, Object>>` | 82 |
| POST | `/api/promotion/full-reduction/calculate` | `calculateDiscount` | @RequestParam Integer promotionId, @RequestParam BigDecimal orderAmount, @RequestParam(required = false, defaultValue = "1") Integer orderQuantity | `ApiResponse<BigDecimal>` | 99 |
#### `controller/api/MarketingChannelController.java`（13 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/marketing-channels` | `getChannels` | @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize, @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy, @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultVa | `ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>>` | 34 |
| GET | `/api/admin/marketing-channels/search` | `searchChannels` | @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword, @Parameter(description = "渠道类型") @RequestParam(required = false) String type, @Parameter(description = "状态") @RequestParam(required = false) String status, @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,  | `ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>>` | 62 |
| GET | `/api/admin/marketing-channels/{id}` | `getChannelById` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | 93 |
| POST | `/api/admin/marketing-channels` | `createChannel` | @Parameter(description = "推广渠道信息", required = true) @RequestBody MarketingChannelDTO channelDTO | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | 110 |
| PUT | `/api/admin/marketing-channels/{id}` | `updateChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id, @Parameter(description = "推广渠道信息", required = true) @RequestBody MarketingChannelDTO channelDTO | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | 124 |
| DELETE | `/api/admin/marketing-channels/{id}` | `deleteChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | 139 |
| DELETE | `/api/admin/marketing-channels/batch` | `batchDeleteChannels` | @Parameter(description = "推广渠道 ID 列表", required = true) @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Void>>` | 152 |
| PUT | `/api/admin/marketing-channels/{id}/activate` | `activateChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | 165 |
| PUT | `/api/admin/marketing-channels/{id}/deactivate` | `deactivateChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | 178 |
| GET | `/api/admin/marketing-channels/{id}/stats` | `getChannelStatistics` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<ChannelStatsDTO>>` | 191 |
| GET | `/api/admin/marketing-channels/overview` | `getMarketingOverview` |  | `ResponseEntity<ApiResponse<MarketingOverviewDTO>>` | 204 |
| GET | `/api/admin/marketing-channels/stats/date-range` | `getChannelStatsByDateRange` | @Parameter(description = "开始日期（YYYY-MM-DD）", required = true) @RequestParam String startDate, @Parameter(description = "结束日期（YYYY-MM-DD）", required = true) @RequestParam String endDate | `ResponseEntity<ApiResponse<List<ChannelStatsDTO>>>` | 216 |
| GET | `/api/admin/marketing-channels/{id}/analyze` | `analyzeChannelEffectiveness` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 230 |

### 1.2 关联 Java 控制器（Go `marketing_handler.go` 的真实上游，35 个端点）

#### `controller/CouponController.java`（9 个端点）
| POST | `/api/v1/coupons` | `createCoupon` | @RequestBody CouponCreateRequest request, @AuthenticationPrincipal UserDetails userDetails | `ApiResponse<Coupon>` | L27 |
| POST | `/api/v1/coupons/{id}/claim` | `claimCoupon` | @Parameter(description = "优惠券ID") @PathVariable Long id, @Parameter(description = "用户ID") @RequestParam Long userId | `ApiResponse<Coupon>` | L36 |
| POST | `/api/v1/coupons/{id}/use` | `useCoupon` | @Parameter(description = "优惠券ID") @PathVariable Long id, @RequestBody CouponUseRequest request | `ApiResponse<Map<String, Object>>` | L44 |
| GET | `/api/v1/coupons/{id}/statistics` | `getCouponStatistics` | @Parameter(description = "优惠券ID") @PathVariable Long id | `ApiResponse<Map<String, Object>>` | L52 |
| GET | `/api/v1/coupons/available` | `getAvailableCoupons` | @Parameter(description = "用户ID") @RequestParam Long userId, @Parameter(description = "商家ID") @RequestParam(required = false) Long merchantId | `ApiResponse<Map<String, Object>>` | L59 |
| GET | `/api/v1/coupons/user/{userId}` | `getUserCoupons` | @Parameter(description = "用户ID") @PathVariable Long userId, @Parameter(description = "状态筛选: unused(未使用), expired(已过期)") @RequestParam(required = false) String status | `ApiResponse<Map<String, Object>>` | L67 |
| GET | `/api/v1/coupons/{id}` | `getCouponById` | @Parameter(description = "优惠券ID") @PathVariable Long id | `ApiResponse<Coupon>` | L75 |
| DELETE | `/api/v1/coupons/{id}` | `deleteCoupon` | @Parameter(description = "优惠券ID") @PathVariable Long id | `ApiResponse<Void>` | L86 |
| PUT | `/api/v1/coupons/{id}/status` | `updateCouponStatus` | @Parameter(description = "优惠券ID") @PathVariable Long id, @Parameter(description = "状态: active(启用), inactive(禁用)") @RequestParam String status | `ApiResponse<Coupon>` | L99 |
#### `controller/api/MarketingChannelController.java`（13 个端点）
| GET | `/api/admin/marketing-channels` | `getChannels` | @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize, @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") S | `ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>>` | L34 |
| GET | `/api/admin/marketing-channels/search` | `searchChannels` | @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword, @Parameter(description = "渠道类型") @RequestParam(required = false) String type, @Parameter(description = "状态") @RequestParam(required = false) String status, @P | `ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>>` | L62 |
| GET | `/api/admin/marketing-channels/{id}` | `getChannelById` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | L93 |
| POST | `/api/admin/marketing-channels` | `createChannel` | @Parameter(description = "推广渠道信息", required = true) @RequestBody MarketingChannelDTO channelDTO | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | L110 |
| PUT | `/api/admin/marketing-channels/{id}` | `updateChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id, @Parameter(description = "推广渠道信息", required = true) @RequestBody MarketingChannelDTO channelDTO | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | L124 |
| DELETE | `/api/admin/marketing-channels/{id}` | `deleteChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | L139 |
| DELETE | `/api/admin/marketing-channels/batch` | `batchDeleteChannels` | @Parameter(description = "推广渠道 ID 列表", required = true) @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Void>>` | L152 |
| PUT | `/api/admin/marketing-channels/{id}/activate` | `activateChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | L165 |
| PUT | `/api/admin/marketing-channels/{id}/deactivate` | `deactivateChannel` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<MarketingChannelDTO>>` | L178 |
| GET | `/api/admin/marketing-channels/{id}/stats` | `getChannelStatistics` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<ChannelStatsDTO>>` | L191 |
| GET | `/api/admin/marketing-channels/overview` | `getMarketingOverview` |  | `ResponseEntity<ApiResponse<MarketingOverviewDTO>>` | L204 |
| GET | `/api/admin/marketing-channels/stats/date-range` | `getChannelStatsByDateRange` | @Parameter(description = "开始日期（YYYY-MM-DD）", required = true) @RequestParam String startDate, @Parameter(description = "结束日期（YYYY-MM-DD）", required = true) @RequestParam String endDate | `ResponseEntity<ApiResponse<List<ChannelStatsDTO>>>` | L216 |
| GET | `/api/admin/marketing-channels/{id}/analyze` | `analyzeChannelEffectiveness` | @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<Map<String, Object>>>` | L230 |
#### `controller/api/CrmMarketingController.java`（13 个端点）
| GET | `/api/merchant/crm/marketing/campaigns` | `getCampaigns` | @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size, @Parameter(description = "排序字段", example = "createdAt")  | `ResponseEntity<ApiResponse<Page<CampaignDTO>>>` | L65 |
| GET | `/api/merchant/crm/marketing/campaigns/{id}` | `getCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CampaignDTO>>` | L84 |
| POST | `/api/merchant/crm/marketing/campaigns` | `createCampaign` | @Parameter(description = "活动信息") @Valid @RequestBody CampaignDTO campaignDTO | `ResponseEntity<ApiResponse<CampaignDTO>>` | L97 |
| PUT | `/api/merchant/crm/marketing/campaigns/{id}` | `updateCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id, @Parameter(description = "活动信息") @Valid @RequestBody CampaignDTO campaignDTO | `ResponseEntity<ApiResponse<CampaignDTO>>` | L115 |
| DELETE | `/api/merchant/crm/marketing/campaigns/{id}` | `deleteCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | L137 |
| GET | `/api/merchant/crm/marketing/coupons` | `getCoupons` | @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size, @Parameter(description = "排序字段", example = "createdAt")  | `ResponseEntity<ApiResponse<Page<CouponDTO>>>` | L155 |
| GET | `/api/merchant/crm/marketing/coupons/{id}` | `getCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CouponDTO>>` | L172 |
| POST | `/api/merchant/crm/marketing/coupons` | `createCoupon` | @Parameter(description = "优惠券信息") @Valid @RequestBody CouponDTO couponDTO | `ResponseEntity<ApiResponse<CouponDTO>>` | L185 |
| PUT | `/api/merchant/crm/marketing/coupons/{id}` | `updateCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id, @Parameter(description = "优惠券信息") @Valid @RequestBody CouponDTO couponDTO | `ResponseEntity<ApiResponse<CouponDTO>>` | L203 |
| DELETE | `/api/merchant/crm/marketing/coupons/{id}` | `deleteCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | L225 |
| GET | `/api/merchant/crm/marketing/stats` | `getMarketingStats` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @ | `ResponseEntity<ApiResponse<Map<String, Object>>>` | L243 |
| POST | `/api/merchant/crm/marketing/coupons/batch-distribute` | `batchDistributeCoupons` | @Parameter(description = "发放信息") @RequestBody Map<String, Object> request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | L260 |
| GET | `/api/merchant/crm/marketing/campaigns/export` | `exportCampaigns` | @Parameter(description = "活动名称关键字") @RequestParam(required = false) String keyword, @Parameter(description = "活动状态") @RequestParam(required = false) String status, @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(requi | `ResponseEntity<byte[]>` | L297 |

### 1.3 内部业务方法：指定清单 32 个服务类（207 个方法，按类列完整清单）

#### `service/market/impl/LogisticsProviderServiceImpl.java`（15 方法）
`getProviderPage`(L19)；`getProviderDetail`(L24)；`submitApplication`(L29)；`auditProvider`(L34)；`updateProviderStatus`(L39)；`deleteProvider`(L44)；`getAvailableProviders`(L49)；`autoAssignProvider`(L54)；`calculateShippingFee`(L59)；`getProviderStatistics`(L64)；`getProviderRanking`(L69)；`updateProviderRating`(L74)；`getColdChainProviders`(L79)；`getCodProviders`(L84)；`compareProviders`(L89)
#### `service/marketing/impl/CouponServiceImpl.java`（14 方法）
`findByTemplateId`(L17)；`findByUserId`(L22)；`findByStatus`(L27)；`findUserValidCoupons`(L32)；`findUserCouponsPage`(L37)；`issueCoupon`(L42)；`batchIssueCoupon`(L47)；`useCoupon`(L52)；`freezeCoupon`(L57)；`unfreezeCoupon`(L62)；`checkCouponValid`(L67)；`checkCouponExpired`(L72)；`batchUpdateExpiredCoupons`(L77)；`findByCouponCode`(L82)
#### `service/marketing/impl/CouponTemplateServiceImpl.java`（8 方法）
`findByType`(L16)；`findByStatus`(L21)；`findValidTemplates`(L26)；`findByApplicableScope`(L31)；`updateIssuedQuantity`(L36)；`updateUsedQuantity`(L41)；`checkCanIssue`(L46)；`findByCouponCode`(L51)
#### `service/marketing/impl/GroupBuyActivityServiceImpl.java`（13 方法）
`findByStatus`(L17)；`findOngoingActivities`(L22)；`findUpcomingActivities`(L27)；`findActivitiesPage`(L32)；`createActivity`(L37)；`updateActivity`(L42)；`startActivity`(L47)；`endActivity`(L52)；`cancelActivity`(L57)；`checkActivityValid`(L62)；`incrementJoinedCount`(L67)；`decrementJoinedCount`(L72)；`incrementSuccessCount`(L77)
#### `service/marketing/impl/LiveActivityServiceImpl.java`（13 方法）
`findByStatus`(L17)；`findOngoingLives`(L22)；`findUpcomingLives`(L27)；`findLivesPage`(L32)；`createLive`(L37)；`updateLive`(L42)；`startLive`(L47)；`endLive`(L52)；`cancelLive`(L57)；`incrementViewerCount`(L62)；`decrementViewerCount`(L67)；`incrementProductCount`(L72)；`updateMaxViewerCount`(L77)
#### `service/marketing/impl/MemberBenefitServiceImpl.java`（10 方法）
`findByStatus`(L16)；`findByBenefitType`(L21)；`findAllOrderBySort`(L26)；`findByBenefitCode`(L31)；`findByLevelId`(L36)；`createBenefit`(L41)；`updateBenefit`(L46)；`enableBenefit`(L51)；`disableBenefit`(L56)；`checkBenefitCodeExists`(L61)
#### `service/marketing/impl/MemberLevelServiceImpl.java`（10 方法）
`findByStatus`(L16)；`findAllOrderBySort`(L21)；`findByLevelCode`(L26)；`findByPoints`(L31)；`findByConsumption`(L36)；`createLevel`(L41)；`updateLevel`(L46)；`enableLevel`(L51)；`disableLevel`(L56)；`checkLevelCodeExists`(L61)
#### `service/marketing/impl/MemberPointsLogServiceImpl.java`（10 方法）
`findByUserId`(L17)；`findByChangeType`(L22)；`findByUserIdPage`(L27)；`findLogsPage`(L32)；`logPointsChange`(L37)；`logPointsEarn`(L42)；`logPointsDeduct`(L47)；`logPointsExpire`(L52)；`sumPointsByUserId`(L57)；`sumPointsByChangeType`(L62)
#### `service/marketing/impl/SeckillActivityServiceImpl.java`（13 方法）
`findByStatus`(L17)；`findOngoingActivities`(L22)；`findUpcomingActivities`(L27)；`findActivitiesPage`(L32)；`createActivity`(L37)；`updateActivity`(L42)；`startActivity`(L47)；`endActivity`(L52)；`cancelActivity`(L57)；`checkActivityValid`(L62)；`deductStock`(L67)；`restoreStock`(L72)；`getRemainingStock`(L77)
#### `service/marketing/impl/UserCouponServiceImpl.java`（9 方法）
`findByUserId`(L18)；`findByCouponId`(L23)；`findByStatus`(L28)；`findUserCouponsPage`(L33)；`findUserValidCoupons`(L38)；`receiveCoupon`(L43)；`useCoupon`(L48)；`checkUserCanReceive`(L53)；`countUserCoupons`(L58)
#### `service/marketing/impl/UserMemberServiceImpl.java`（13 方法）
`findByUserId`(L17)；`findByLevelId`(L22)；`findByStatus`(L27)；`findMembersPage`(L32)；`registerMember`(L37)；`upgradeLevel`(L42)；`addPoints`(L47)；`deductPoints`(L52)；`addConsumption`(L57)；`checkMemberExists`(L62)；`updateMemberInfo`(L67)；`calculateLevelByPoints`(L72)；`calculateLevelByConsumption`(L77)
#### `service/operations/impl/ServiceDisputeServiceImpl.java`（22 方法）
`getServiceDisputePage`(L20)；`getServiceDisputeDetail`(L25)；`createServiceDispute`(L30)；`updateServiceDispute`(L35)；`deleteServiceDispute`(L40)；`acceptDispute`(L45)；`handleDispute`(L50)；`cancelDispute`(L58)；`addProcessRecord`(L63)；`getProcessRecords`(L68)；`getPendingDisputes`(L73)；`getDisputeStatistics`(L78)；`assignHandler`(L83)；`auditDispute`(L88)；`mediateDispute`(L93)；`arbitrateDispute`(L99)；`merchantResponse`(L106)；`confirmResult`(L111)；`closeDispute`(L116)；`batchAssignHandler`(L121)；`getMerchantDisputes`(L126)；`getUserDisputes`(L131)
#### `service/promotion/impl/PromotionDiscountServiceImpl.java`（12 方法）
`getById`(L14)；`getByMerchantId`(L19)；`getAll`(L24)；`search`(L29)；`create`(L34)；`update`(L39)；`delete`(L44)；`batchDelete`(L49)；`start`(L54)；`end`(L59)；`checkEligibility`(L64)；`calculateDiscount`(L69)
#### `service/promotion/impl/PromotionFlashSaleServiceImpl.java`（14 方法）
`getById`(L14)；`getByMerchantId`(L19)；`getAll`(L24)；`search`(L29)；`create`(L34)；`update`(L39)；`delete`(L44)；`batchDelete`(L49)；`start`(L54)；`end`(L59)；`joinFlashSale`(L64)；`getFlashOrders`(L69)；`getStatistics`(L74)；`getActiveFlashSales`(L79)
#### `service/promotion/impl/PromotionFullReductionServiceImpl.java`（16 方法）
`getById`(L27)；`getByMerchantId`(L33)；`getAll`(L42)；`search`(L50)；`create`(L68)；`update`(L92)；`delete`(L106)；`batchDelete`(L114)；`start`(L123)；`end`(L136)；`checkEligibility`(L147)；`calculateDiscount`(L176)；`requireActivity`(L197)；`copyFields`(L208)；`slice`(L229)；`toDTO`(L239)
#### `service/promotion/impl/PromotionGroupBuyingServiceImpl.java`（15 方法）
`getById`(L14)；`getByMerchantId`(L19)；`getAll`(L24)；`search`(L29)；`create`(L34)；`update`(L39)；`delete`(L44)；`batchDelete`(L49)；`start`(L54)；`end`(L59)；`joinGroupBuying`(L64)；`getGroupOrders`(L69)；`getStatistics`(L74)；`checkGroupSuccess`(L79)；`handleGroupFailure`(L84)

### 1.4 关联 Java 服务实现（`service/impl/` 根包，真实逻辑所在）

- `service/impl/FlashSaleServiceImpl.java`（409 行）：`createFlashSale(FlashSaleCreateRequest)`(L38)、`createFlashSale(FlashSaleDTO)`(L62)、`participateFlashSale`(L93)、`getFlashSaleStatistics(Long)`(L104)、`getFlashSaleStatistics(Integer)`(L109)、`getActiveFlashSales`(L132)、`getActiveFlashSalesDTO`(L143)、`getFlashSales`(L148)、`searchFlashSales`(L164)、`getFlashSaleById`(L190)、`updateFlashSale`(L197)、`deleteFlashSale`(L236)、`batchDeleteFlashSales`(L244)、`startFlashSale`(L253)、`endFlashSale`(L266)、`placeFlashOrder`(L277)、`getFlashOrders`(L331)、`getFlashOrderHistory`(L339)、`requireSale`(L353/L364)、`toDTO`(L375)、`toOrderDTO`(L395)。
- `service/impl/GroupBuyingServiceImpl.java`（376 行）：`getGroupBuyingById`(L40)、`getAllGroupBuyings`(L46)、`getGroupBuyings`(L53)、`searchGroupBuyings`(L60)、`createGroupBuying`(L79)、`updateGroupBuying`(L118)、`deleteGroupBuying`(L165)、`batchDeleteGroupBuyings`(L173)、`startGroupBuying`(L182)、`endGroupBuying`(L195)、`joinGroupBuying`(L206)、`getGroupOrders`(L280)、`getGroupBuyingStatistics`(L288)、`getGroupOrderHistory`(L314)、`requireActivity`(L322)、`slice`(L333)、`toDTO`(L343)、`toOrderDTO`(L362)。
- `service/impl/PromotionFullReductionServiceImpl.java`（264 行）：见 §1.3 第 16 项（16 方法，含 `checkEligibility` L149、`calculateDiscount` L178、`requireActivity` L198、`copyFields` L209、`slice` L230、`toDTO` L240）。
- `service/impl/CouponServiceImpl.java`（7 方法，全 `ApiResponse.success(null)`）、`service/impl/MarketingChannelServiceImpl.java`（14 方法，全 `null`/`List.of()`/`Map.of()`，含 TODO L48/L53）、`service/impl/MerchantStatsServiceImpl.java`（19 方法，全 `ApiResponse.success(null)`/`List.of()`）。

---

## 2. 对应 Go 实现

| Go 文件 | 路由数 | 函数清单 | 实际行为 |
|---|---|---|---|
| `internal/api/handler/promotion_handler.go` | 36（`router.go:715-760`，`promo := router.Group("/api")`） | `NewPromotionHandler`(L69)、`id`(L72)、`flashResp`(L80)、`CreateFlashSale`(L84)、`GetFlashSale`(L96)、`ListFlashSales`(L107)、`SearchFlashSales`(L116)、`UpdateFlashSale`(L117)、`DeleteFlashSale`(L138)、`BatchDeleteFlashSales`(L145)、`StartFlashSale`(L155)、`EndFlashSale`(L156)、`setFlashStatus`(L157)、`ActiveFlashSales`(L171)、`OrderFlashSale`(L182)、`FlashSaleOrders`(L207)、`FlashSaleStats`(L219)、`FlashSaleHistory`(L240)、`groupResp`(L254)、`CreateGroupBuying`(L257)、`GetGroupBuying`(L266)、`ListGroupBuying`(L277)、`SearchGroupBuying`(L286)、`UpdateGroupBuying`(L287)、`DeleteGroupBuying`(L305)、`BatchDeleteGroupBuying`(L312)、`StartGroupBuying`(L322)、`EndGroupBuying`(L323)、`setGroupStatus`(L324)、`JoinGroupBuying`(L338)、`GroupBuyingOrders`(L365)、`GroupBuyingStats`(L377)、`GroupBuyingHistory`(L391)、`fullResp`(L405)、`CreateFullReduction`(L408)、`GetFullReduction`(L417)、`ListFullReduction`(L428)、`UpdateFullReduction`(L437)、`DeleteFullReduction`(L455)、`StartFullReduction`(L462)、`EndFullReduction`(L476)、`CheckFullReduction`(L490)、`CalculateFullReduction`(L516)、`str`/`i64`/`f64`(L542-544) | 内存 `flash`/`groups`/`fulls` map + `flashOrders`/`groupOrders` slice + `sync.Mutex`，状态与计算均在进程内存，重启丢失；无 DB/事务。 |
| `internal/api/handler/marketing_handler.go` | 30（`router.go:503-540`，`mkt := router.Group("/api")`） | `CreateCoupon`(L14)、`ClaimCoupon`(L17)、`UseCoupon`(L20)、`CouponStats`(L21)、`AvailableCoupons`(L24)、`UserCoupons`(L27)、`GetCoupon`(L28)、`DeleteCoupon`(L31)、`UpdateCouponStatus`(L32)、`CreateMembershipLevel`(L42)、`GetMembershipLevel`(L50)、`AddPoints`(L51)、`MembershipBenefits`(L59)、`MembershipLevels`(L60)、`ActiveMembershipLevels`(L63)、`UpdateMembershipLevel`(L66)、`DeleteMembershipLevel`(L69)、`ListMarketingChannels`(L74)、`SearchMarketingChannels`(L77)、`GetMarketingChannel`(L80)、`CreateMarketingChannel`(L81)、`UpdateMarketingChannel`(L84)、`DeleteMarketingChannel`(L87)、`DeleteMarketingChannelsBatch`(L90)、`ActivateMarketingChannel`(L93)、`DeactivateMarketingChannel`(L96)、`MarketingChannelStats`(L99)、`MarketingChannelOverview`(L102)、`MarketingChannelStatsDateRange`(L105)、`AnalyzeMarketingChannel`(L108) | 全部固定返回（含故意的 404/400/500 模拟），无 service 层。 |
| `internal/api/handler/currency_handler.go` | 57（`router.go:2545-2605`）；其中本模块 41 条（`19` merchant-stats + `22` service-dispute） | `CurrencyHandler.Handle`(L13) | 恒 `response.Success(c,"success",map[string]any{})`（HTTP 200 `{"code":200,"message":"success","data":{},"success":true}`）；其余 16 条 currency/i18n 见模块 14。 |

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 秒杀（14 条路由，`promotion_handler.go:84-251` vs `FlashSaleController.java` + `FlashSaleServiceImpl.java`）

| Go 方法:行号 | Java 对应方法 | 输入 / 输出 / 逻辑 / 副作用对比 | 判定 |
|---|---|---|---|
| `CreateFlashSale`:84-95 | `createFlashSale`(FlashSaleController.java:97-108 → FlashSaleServiceImpl.java:62-89) | Java 校验 `activityName` 非空 → `"活动名称不能为空"`、`flashPrice>0` → `"秒杀价格必须大于0"`、`totalQuantity>0` → `"总数量必须大于0"`；写 `soldQuantity=0`、`status="upcoming"`、`createdAt/updatedAt`、`description=null` 到 `flash_sale` 表，HTTP 201 `ApiResponse.success("创建成功", created)`。Go 仅 `ShouldBindJSON` 失败 → 400 `"参数验证失败"`（L86-89），直接取 `activityName`/`merchantId`/`productId`/`flashPrice`/`originalPrice`/`totalQuantity`，`Status:"upcoming"` 写入内存 map，HTTP 201 `code:200,message:"创建成功"`（L90-94）；`flashPrice<=0`/`totalQuantity<=0`/空名称均不校验。 | **偏差** |
| `GetFlashSale`:96-106 | `getFlashSaleById`(FlashSaleController.java:80-94 → FlashSaleServiceImpl.java:190-193) | Java 未找到 HTTP 404 `ApiResponse.error(404,"秒杀活动不存在")`，找到含 `availableQuantity=max(total-sold,0)`、`startTime`、`endTime`、`createdAt`、`updatedAt`；Go 内存查，未找到 HTTP 404 `{"code":404,"message":"秒杀活动不存在"}`（文案一致），响应仅 9 字段（L80-82），缺 `availableQuantity`/`startTime`/`endTime`/`limitPerUser`/时间戳。 | **偏差** |
| `ListFlashSales`:107-115 | `getFlashSales`(FlashSaleController.java:29-51 → FlashSaleServiceImpl.java:148-161) | Java `page=1,pageSize=10,sortBy="createdAt",sortOrder="desc"`，`current=max(page,1)`、`size=max(pageSize,1)`，按 `createdAt DESC, id DESC` 分页返回 `PageResponse{data,total,page,pageSize,totalPages}`；Go 忽略所有 query 参数，遍历 map（无序）返回 `{"total":len(list),"data":list}`，无 `page`/`pageSize`/`totalPages`/排序。 | **偏差** |
| `SearchFlashSales`:116 | `searchFlashSales`(FlashSaleController.java:54-77 → FlashSaleServiceImpl.java:164-187) | Java 支持 `merchantId`/`keyword`(like activityName)/`status` 过滤 + 分页 + 排序；Go 直接 `h.ListFlashSales(c)`，完全忽略过滤与分页。 | **仅签名** |
| `UpdateFlashSale`:117-137 | `updateFlashSale`(FlashSaleController.java:111-123 → FlashSaleServiceImpl.java:197-232) | Java 校验 `id!=null` → `"活动ID不能为空"`、`requireSale`(L353) → `"秒杀活动不存在"`，可更新 11 个字段（含 `merchantId`/`productId`/`originalPrice`/`totalQuantity`/`startTime`/`endTime`/`status`），`@Transactional` 落库；Go 只更新 `activityName` 和 `flashPrice`（L129-134），其余字段全忽略。 | **偏差** |
| `DeleteFlashSale`:138-144 | `deleteFlashSale`(FlashSaleServiceImpl.java:236-240) | Java `deleteById(id.longValue())`；Go `delete(h.flash,id)` 且恒返回 `true`（即使 id 不存在），无错误。 | **偏差** |
| `BatchDeleteFlashSales`:145-154 | `batchDeleteFlashSales`(FlashSaleServiceImpl.java:244-249) | Java `ids==null||empty` 早退否则 `deleteBatchIds`；Go `ShouldBindJSON` 错误被吞（L147）后删除，恒 `true`。 | **偏差** |
| `StartFlashSale`:155, `setFlashStatus`:157-170 | `startFlashSale`(FlashSaleServiceImpl.java:253-262) | Java 置 `status="ongoing"`，若 `startTime==null` 则 `now.minusSeconds(1)`，写 `updatedAt`，`@Transactional`；Go 只置 `fs.Status="ongoing"`（L161-162），不设置 `startTime`。 | **偏差** |
| `EndFlashSale`:156, `setFlashStatus`:157-170 | `endFlashSale`(FlashSaleServiceImpl.java:266-273) | Java 置 `status="ended"` + `endTime=now` + `updatedAt`；Go 只置 `"ended"`（L162），无 `endTime`。 | **偏差** |
| `ActiveFlashSales`:171-181 | `getActiveFlashSalesDTO`(FlashSaleServiceImpl.java:132-145) | Java 筛 `status=="ongoing"` **且** `startTime<=now` **且** `endTime>=now`（L137-138）；Go 只筛 `Status=="ongoing"`（L175），返回裸数组而非 `ApiResponse<List<FlashSaleDTO>>` 的包装（外层已由 `response.Success` 包装，data 为数组，一致）。时间窗缺失。 | **偏差** |
| `OrderFlashSale`:182-206 | `placeFlashOrder`(FlashSaleServiceImpl.java:277-328) | Java 校验：状态 `"ongoing"`→`"秒杀活动未进行中，无法下单"`(L279-281)、`startTime`/`endTime` 时间窗(L283-288)、`qty>0`→`"购买数量必须大于0"`、userId 非空→`"用户ID不能为空"`、`limitPerUser`→`"超过每人限购数量"`(L296-301)、`sold+qty<=total`→`"秒杀库存不足"`(L302-306)；写 `flash_order` 表（`orderType=PRODUCT/SERVICE`、`flashPrice`、`totalAmount=flashPrice*qty`、`paymentStatus="paid"`、`orderStatus="completed"`、`isBot=false`、时间戳）并更新 `soldQuantity`。Go 仅查存在(404 `"秒杀活动不存在"`)与 `Status=="ongoing"`(500 `"秒杀活动未进行中"`，L196-200)，`qty==0→1` 但允许 `qty<0`，不检查库存/限购/时间窗/userId，直接 `fs.SoldQuantity += qty`（L201，可超卖/负库存）并 append `flashOrder`（`ID=time.Now().UnixNano()`），HTTP 201 返回 `flashSaleId/userId/quantity/totalAmount`（无订单 id/商品/状态）。 | **偏差（P0：超卖）** |
| `FlashSaleOrders`:207-218 | `getFlashOrders`(FlashSaleServiceImpl.java:331-336) | Java 从 `flash_order` 表查并转 `FlashOrderDTO`（含 `id`/`merchantId`/`totalPrice`/`status`/时间戳）；Go 过滤内存 `flashOrders` 返回 4 字段（L213）。 | **偏差** |
| `FlashSaleStats`:219-239 | `getFlashSaleStatistics`(FlashSaleServiceImpl.java:109-129) | Java 返回 9 字段：`flashSaleId`/`activityName`/`status`/`totalQuantity`/`soldQuantity`/`remainingQuantity=max(total-sold,0)`/`totalOrders`/`salesAmount`/**`soldRate=sold*100/total`（2 位 HALF_UP）**；Go 返回 5 字段（L238），缺 `activityName`/`status`/`totalQuantity`/`soldRate`，且 `remainingQuantity` 未做 `max(...,0)` 保护。 | **偏差** |
| `FlashSaleHistory`:240-251 | `getFlashOrderHistory`(FlashSaleServiceImpl.java:339-351) | Java 按 `userId` 查 + 分页（`page=1,pageSize=10`）返回 `PageResponse<FlashOrderDTO>`；Go 忽略分页参数，按 `UserID` 过滤返回 `{"data":[...]}`（L250），且仅 3 字段。 | **偏差** |

### 3.2 拼团（13 条路由，`promotion_handler.go:254-402` vs `GroupBuyingController.java` + `GroupBuyingServiceImpl.java`）

| Go 方法:行号 | Java 对应方法 | 对比 | 判定 |
|---|---|---|---|
| `CreateGroupBuying`:257-265 | `createGroupBuying`(GroupBuyingController.java:108 → GroupBuyingServiceImpl.java:79-114) | Java 校验 `groupPrice>0`→`"拼团价格必须大于0"`；自动命名 `productName+"拼团"`/`serviceName+"拼团"`/`"拼团活动"`(L87-90)；`activityType=PRODUCT/SERVICE`、`groupSize=minParticipants?:2`、`maxGroups=maxParticipants`、`maxJoinPerUser=1`、`totalParticipants=0`、`totalGroups=0`、`totalSales=0`、`autoJoin=false`、`autoRefund=false`、时间戳。Go 无校验（`ShouldBindJSON` 错误被吞 L259）、无自动命名/activityType/限参与/统计初值，仅存 8 字段，HTTP 201 `message:"success"`（Java 为 `"创建成功"` 需核对 Controller）。 | **偏差** |
| `GetGroupBuying`:266-276 | `getGroupBuyingById`(L40-43) | Java 未找到由 Controller 返回 404；Go HTTP 404 `"拼团活动不存在"`（文案一致）；Go 缺 `activityName`/`currentParticipants`/`startTime`/`endTime`/时间戳。 | **偏差** |
| `ListGroupBuying`:277-285 | `getGroupBuyings`(L53-57) | Java `page=0,pageSize=10,sortBy="createdAt",sortOrder="desc"` 分页 + `PageResponse`；Go 忽略分页/排序，返回 `{"total":len,"data":list}`。 | **偏差** |
| `SearchGroupBuying`:286 | `searchGroupBuyings`(L60-75) | Java 支持 `merchantId`/`keyword`/`status` 过滤 + 分页；Go 委托 `ListGroupBuying`，忽略全部条件。 | **仅签名** |
| `UpdateGroupBuying`:287-304 | `updateGroupBuying`(L118-161) | Java 可更新 11 字段并按 `productName`/`serviceName` 重算 `activityName`；Go 只更新 `groupPrice`（L299-301）。 | **偏差** |
| `DeleteGroupBuying`:305-311 / `BatchDeleteGroupBuying`:312-321 | `deleteGroupBuying`(L165-169) / `batchDeleteGroupBuyings`(L173-178) | Go 内存删除恒 `true`，无空列表检查。 | **偏差** |
| `StartGroupBuying`:322, `setGroupStatus`:324-337 / `EndGroupBuying`:323 | `startGroupBuying`(L182-191) / `endGroupBuying`(L195-202) | Java start 设 `startTime=now.minusSeconds(1)`（如空），end 设 `endTime=now`；Go 仅改 `Status`。 | **偏差** |
| `JoinGroupBuying`:338-364 | `joinGroupBuying`(L206-277) | Java 校验：状态 `"ongoing"`→`"拼团活动未进行中，无法参团"`、时间窗、`userId` 非空、`maxJoinPerUser=1`→`"超过每人参与次数限制"`(L221-225)、按 `groupSize=2` 找未满的 pending 团并拼团 ID `"G"+groupId+"-"+UUID前8位`(L226-239)、`maxGroups` 上限→`"拼团活动已成团数量已达上限"`(L245-247)；写 `group_order`（`groupStatus="pending"`、`groupStartTime=now`、`groupEndTime=now.plusHours(24)`、`paymentStatus="paid"`、`quantity=1`、`totalAmount=groupPrice`）并更新活动 `totalParticipants`/`totalGroups`/`totalSales`。Go 仅检查存在与 `Status=="ongoing"`（500 `"拼团活动未进行中"`），`leader` 判定为「整个活动是否已有任意订单」（L353-359，与 Java 按团 id 判定不同），无 `groupId`/24h 成团窗/每人限次/成团上限/销量金额，仅 append `groupOrder{ID:UnixNano,GroupID:id,UserID,IsLeader}`（L360-363）。 | **偏差（P0）** |
| `GroupBuyingOrders`:365-376 | `getGroupOrders`(L280-285) | Java 转 `GroupOrderDTO`（含 `id`/`merchantId`/`quantity`/`totalPrice`/`status`/`createdAt`）；Go 仅 3 字段 `groupId/userId/isLeader`。 | **偏差** |
| `GroupBuyingStats`:377-390 | `getGroupBuyingStatistics`(L288-311) | Java 返回 10 字段（含 `activityName`/`status`/`groupSize`/`maxGroups`/`totalParticipants`/`totalGroups`/`orderCount`/`successGroups`/`totalSales`）；Go 仅 4 字段且 `totalGroups` 硬编码 `1`（L389），无 `successGroups`/`totalSales`。 | **偏差（硬编码）** |
| `GroupBuyingHistory`:391-402 | `getGroupOrderHistory`(L314-320) | Java 分页返回 `PageResponse<GroupOrderDTO>`；Go 忽略分页，返回 `{"data":[...]}` 且仅 2 字段。 | **偏差** |

### 3.3 满减（9 条路由，`promotion_handler.go:405-540` vs `PromotionFullReductionController.java` + `PromotionFullReductionServiceImpl.java`）

| Go 方法:行号 | Java 对应方法 | 对比 | 判定 |
|---|---|---|---|
| `CreateFullReduction`:408-416 | `create`(PromotionFullReductionServiceImpl.java:71-91) | Java 校验 3 项：`"活动名称不能为空"`(L72-74)、`"满减门槛金额必须大于0"`(L75-77)、`"满减金额必须大于0"`(L78-80)；`usedCount=0`、`status=dto.status?:0`、`createdAt/updatedAt`，写 `promotion_full_reduction` 表。Go 吞 JSON 错误(L410)，取 9 字段，`Status:0`，无校验/无时间戳/无 `usedCount`；HTTP 200 `message:"创建成功"`（Java `ApiResponse.success(result)`）。 | **偏差** |
| `GetFullReduction`:417-427 | `getById`(L29-32) | Java 未找到返回 `null`（`ApiResponse.success(null)`）；Go 未找到 `response.Error(c,400,400,"活动不存在")`（L423），状态码/文案不同；Go 缺 `thresholdQuantity`/`applicableScope`/`totalLimit`/`usedCount`/`startTime`/`endTime` 等 10 余字段。 | **偏差** |
| `ListFullReduction`:428-436 | `getList`(Controller.java:26-37 → ServiceImpl.java:52-67) | Java `page=0,size=10,keyword,status,merchantId` + `id DESC` 排序，返回 `Page<DTO>`；Go 忽略分页/筛选/排序，返回 `{"content":list}`（非 `Page` 结构，无 `total`/`size`/`number`）。 | **偏差** |
| `UpdateFullReduction`:437-454 | `update`(L95-105) | Java 校验 `id!=null`→`"活动ID不能为空"`、`requireActivity`→`"满减活动不存在"`，`copyFields` 更新 18 字段 + `updatedAt`；Go 仅更新 `activityName`（L449-451）。 | **偏差** |
| `DeleteFullReduction`:455-461 | `delete`(L109-113) | Go 内存删除恒 `true`。 | **偏差** |
| `StartFullReduction`:462-475 | `start`(L126-135) | Java 置 `status=1`，`startTime==null` 时 `now.minusSeconds(1)`，写 `updatedAt`；Go 只置 `Status=1`（L467）。 | **偏差** |
| `EndFullReduction`:476-489 | `end`(L139-146) | Java 置 `status=2` + `endTime=now` + `updatedAt`；Go 只置 `Status=2`（L481）。 | **偏差** |
| `CheckFullReduction`:490-515 | `checkEligibility`(Controller.java:82-98 → ServiceImpl.java:149-175) | Java 必填 `@RequestParam Integer promotionId, BigDecimal orderAmount, Integer userId`（`orderQuantity` 默认 `1`），校验 6 项：`status==1`(L151-153)、`startTime<=now`(L155-157)、`endTime>=now`(L158-160)、`orderAmount>=thresholdAmount`(L161-164)、`orderQuantity>=thresholdQuantity`(L165-169)、`usedCount<totalLimit`(L170-173)；Controller 返回 `ApiResponse<Map<String,Object>>`。Go 缺 `userId` 入参（L491-496），仅检查 `promotionId`/`orderAmount` 非空与 `amt>=fr.ThresholdAmount`（L506），缺状态/时间窗/数量门槛/总限次；缺参返回 HTTP 500 `Required request parameter 'promotionId' for method parameter type Long is not present`（L494）。 | **偏差（P0）** |
| `CalculateFullReduction`:516-540 | `calculateDiscount`(Controller.java:99-109 → ServiceImpl.java:178-196) | Java 调 `checkEligibility(...,null)` 并计算 `discount=min(reductionAmount, maxDiscountAmount(>0), orderAmount)` 且 `max(0)`；Go 仅 `amt>=ThresholdAmount` 后 `min(ReductionAmount, MaxDiscountAmount)`（L532-538），缺 `discount<=orderAmount` 截断（可出现折扣大于订单额）、缺状态/时间/数量/限次校验。 | **偏差（P0）** |

### 3.4 `marketing_handler.go` 30 方法与 `currency_handler.go` 41 条运营路由

- **优惠券 9 方法**（`marketing_handler.go:14-39` vs `CouponController.java:27-109` + `service/impl/CouponServiceImpl.java:20-47`）：Java 9 个方法全部 `ApiResponse.success(null)`；Go `CreateCoupon` 固定 `{"id":1}`(L15)、`ClaimCoupon`/`GetCoupon` 恒 HTTP 404 `"优惠券不存在"`(L18/29)、`AvailableCoupons` 恒 HTTP 400 `"参数验证失败"`(L25)、`UpdateCouponStatus` 仅检查 body `status` 非空(可用 JSON 而非 Java `@RequestParam String status`)后返回 `true`(L32-39)、其余恒 `true`/`nil`/`{}`。判定 **偏差（固定返回/与 Java 空成功不一致）**。
- **会员等级/积分 8 方法**（L42-71）：Java 对应 `controller/MembershipController.java` 与 `service/marketing/impl/*`；Go `CreateMembershipLevel`/`AddPoints` 绑定成功仍恒 400 `"参数验证失败"`(L48/57)，其余恒 `true`/`nil`/`[]any{}`。判定 **仅签名**。
- **营销渠道 13 方法**（L74-110 vs `MarketingChannelController.java:34-246` + `MarketingChannelServiceImpl.java:17-84`）：Java 全部 `null`/`List.of()`/`Map.of()`（含 2 处 TODO L48/L53）；Go `ListMarketingChannels` 恒 HTTP 500 `"运行时错误"`(L75)，其余恒 `true`/`{"id":1}`/`[]any{}`/`{}`。判定 **仅签名（含刻意 500 模拟）**。
- **运营统计 19 条 + 服务纠纷 22 条**（`router.go:2565-2605` → `currency_handler.go:13-15`）：Java `MerchantStatsController.java` 19 端点（`@RequestParam Integer merchantId`、`LocalDate startDate/endDate`、`limit=10`、`groupBy="day"`）与 `service/impl/MerchantStatsServiceImpl.java` 全 `ApiResponse.success(null)`；`ServiceDisputeController.java` 22 端点（状态枚举 0-5、类型 1-5、审核/调解/仲裁结果枚举、退款/赔偿 `BigDecimal` 等）与 `service/operations/impl/ServiceDisputeServiceImpl.java` 22 方法全 `ApiResponse.success(null)`。Go 41 条全部返回 HTTP 200 `{"code":200,"message":"success","data":{},"success":true}`，全部 **仅签名**。

---

## 4. Java 有、Go 无的功能

1. **数据库持久化与事务**：Java 3 个真实服务均 `@Transactional` 写 `flash_sale`/`flash_order`/`group_buying`/`group_order`/`promotion_full_reduction` 表（MyBatis-Plus `insert`/`updateById`/`deleteBatchIds`）；Go 全在进程内存 map/slice，进程重启即全部丢失、多实例不共享。
2. **秒杀核心风控**：`limitPerUser` 限购校验（FlashSaleServiceImpl.java:296-301）、库存上限 `"秒杀库存不足"`(L302-306)、`startTime`/`endTime` 时间窗(L283-288)、购买数量 `>0` 与 userId 非空校验、`orderType=PRODUCT/SERVICE`、`paymentStatus="paid"`、`orderStatus="completed"`、`isBot=false`、`soldRate`。
3. **拼团成团机制**：`groupSize=2` 自动拼团、UUID 团号 `G{groupId}-{8位}`、`maxJoinPerUser=1`、`maxGroups` 上限、`groupEndTime=now.plusHours(24)` 成团超时窗、`successGroups` 统计、`maxGroups`/`autoJoin`/`autoRefund` 配置（GroupBuyingServiceImpl.java:221-277,288-311）。
4. **满减完整资格与折扣**：`status==1`、起止时间窗、`thresholdQuantity`、`totalLimit`/`usedCount`、`maxDiscountAmount`、`discount<=orderAmount` 截断、创建 3 项校验与 `startTime=now.minusSeconds(1)`（PromotionFullReductionServiceImpl.java:71-196）。
5. **营销服务包 131 个方法**：`service/marketing/impl/*`（10 类 113 方法：优惠券模板/发放/核销/过期、拼团活动、直播活动、秒杀活动、会员等级/权益/积分日志/用户会员、用户优惠券）与 `service/market/impl/LogisticsProviderServiceImpl.java`（15 方法：物流商审核/自动分配/运费/冷链/货到付款/对比）；Go 无对应服务文件。
6. **运营服务**：`service/operations/impl/ServiceDisputeServiceImpl.java` 22 个方法（受理/处理/取消/流程记录/指派/审核/调解/仲裁/商家回应/满意度确认/关闭/批量指派）与 `service/promotion/impl/PromotionDiscountServiceImpl.java`、`PromotionFlashSaleServiceImpl.java`、`PromotionGroupBuyingServiceImpl.java` 共 41 方法；Go 无实现。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 文件:行号 | 路由/方法 | 返回内容 |
|---|---|---|
| `marketing_handler.go:15,17-39,42-71,74-110` | 30 条营销/会员/渠道路由（`router.go:503-540`） | `{"id":1}`、`404 "优惠券不存在"`、`400 "参数验证失败"`、`500 "运行时错误"`、`true`、`nil`、`[]any{}`、`{}`；无 DB 或内存状态 |
| `currency_handler.go:13-15` | 41 条运营路由：`/api/admin/operations/merchant-stats/**`(19) + `/api/admin/operations/service-dispute/**`(22)（`router.go:2565-2605`） | 恒 `response.Success(c,"success",map[string]any{})` → HTTP 200 `{"code":200,"message":"success","data":{},"success":true}` |
| `promotion_handler.go:116` | `SearchFlashSales` | 直接 `h.ListFlashSales(c)`，忽略 `merchantId`/`keyword`/`status`/分页 |
| `promotion_handler.go:286` | `SearchGroupBuying` | 直接 `h.ListGroupBuying(c)`，忽略全部过滤与分页 |
| `promotion_handler.go:203-205` | `Refresh` 不存在于本模块，但 `StartFlashSale`/`EndFlashSale`/`StartGroupBuying`/`EndGroupBuying` 仅改状态字符串 | 见 §3.1/§3.2，无 `startTime`/`endTime` 副作用 |
| `promotion_handler.go:389` | `GroupBuyingStats` | `totalGroups` 硬编码 `1`，`successGroups`/`totalSales` 缺失 |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

**Go 侧**
- `promotion_handler.go:90,260,411`：创建时用 `h.id()` 自增 int64（全局共享 `nextID`，秒杀/拼团/满减共用序列），非 DB 主键；`FlashSaleOrders` 订单 ID 用 `time.Now().UnixNano()`(L202)，`JoinGroupBuying` 同(L360)，高并发下可能重复。
- `promotion_handler.go:186-188`：秒杀下单 `quantity` 解析失败或 0 默认 `1`，允许负数造成 `SoldQuantity` 减少。
- `promotion_handler.go:389`：`"totalGroups": 1` 硬编码。
- `promotion_handler.go:494,520`：缺参错误文案硬编码 `"Required request parameter 'promotionId' for method parameter type Long is not present"`（Java 参数为 `Integer`，且异常由 Spring 抛出）。
- `promotion_handler.go:127,147,259,297,314,410,447,478`：多处以 `_ = c.ShouldBindJSON(&body)` 吞掉解析错误。
- `promotion_handler.go:311-321` 等：删除不存在 ID 恒返回 `true`。
- `marketing_handler.go:15,18,25,29,48,57,75`：大量固定 `{"id":1}`、404/400/500 模拟返回。
- `currency_handler.go:13-15`：单函数处理全部 57 条路由，恒返回空 map。

**Java 侧基线**
- `service/impl/MarketingChannelServiceImpl.java:48,53`：`// TODO` 空方法 `deleteChannel`/`batchDeleteChannels`；其余全返回 `null`/`List.of()`/`Map.of()`。
- `service/marketing/impl/*`（10 类 113 方法）：10 个 `ApiResponse.success(null)` 或 `false`/`List.of()`/`null` 桩（如 `CouponServiceImpl.java:19-88`、`MemberLevelServiceImpl.java:16-67`、`SeckillActivityServiceImpl.java:17-83`）。
- `service/market/impl/LogisticsProviderServiceImpl.java:19-94`：15 个方法全 `ApiResponse.success(null)`。
- `service/operations/impl/ServiceDisputeServiceImpl.java:20-135`：22 个方法全 `ApiResponse.success(null)`。
- `service/promotion/impl/PromotionFlashSaleServiceImpl.java:14-84`、`PromotionGroupBuyingServiceImpl.java:14-84`、`PromotionDiscountServiceImpl.java:14-74`：41 个方法多数为桩（仅 `PromotionFullReductionServiceImpl.java` 264 行是真实现）。
- `service/impl/MerchantStatsServiceImpl.java:15-111`：19 个方法全 `ApiResponse.success(null)`/`List.of()`。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| # | Java 条件/默认值/边界 | Go 现状 | 判定 |
|---|---|---|---|
| 1 | `FlashSaleController.java:31-34` `page=1,pageSize=10,sortBy="createdAt",sortOrder="desc"`；`:59-60` 搜索分页同默认；`:235-236` 用户历史 `page=1,pageSize=10`；`FlashSaleServiceImpl.java:149-150,165-166,340-341` `max(page,1)`/`max(pageSize,1)` | Go 全部忽略分页/排序/过滤，历史返回 `{"data":list}` | 未迁移 |
| 2 | `GroupBuyingController.java:32-35,60-63,230-234` `page=0,pageSize=10,sortBy="createdAt",sortOrder="desc"` | Go 忽略 | 未迁移 |
| 3 | `PromotionFullReductionController.java:27-28` `page=0,size=10` + `Sort.by(DESC,"id")`；`:83,100` `orderQuantity=1` 默认；`:82` `userId` 必填 | Go `ListFullReduction` 返回 `{"content":list}` 无分页；`CheckFullReduction` 无 `userId`；`CalculateFullReduction` 无 `orderQuantity` | 未迁移 |
| 4 | `FlashSaleServiceImpl.java:63-71` 创建校验 3 条文案；`:198-200` 更新 `dto.getId()==null`→`"活动ID不能为空"`；`:353-361` `requireSale`→`"秒杀活动不存在"`，`:354-355` `"秒杀活动ID不能为空"` | Go `CreateFlashSale` 仅 JSON 绑定失败 400；`UpdateFlashSale` 未找到 404 文案一致但无 id 空校验；无业务校验 | 未迁移 |
| 5 | `FlashSaleServiceImpl.java:256-258` start 时 `startTime=now.minusSeconds(1)`；`:268-270` end 时 `endTime=now`；`:137-138` active 时间窗 | Go 仅改 `Status` 字符串，无 `startTime`/`endTime` 字段与时间窗 | 未迁移 |
| 6 | `FlashSaleServiceImpl.java:279-306` 下单 8 项校验与文案（`"秒杀活动未进行中，无法下单"`、`"秒杀活动尚未开始"`、`"秒杀活动已结束"`、`"购买数量必须大于0"`、`"用户ID不能为空"`、`"超过每人限购数量"`、`"秒杀库存不足"`）；`qty=quantity==null?1` | Go 仅状态检查（HTTP 500 `"秒杀活动未进行中"`），`qty==0→1` 但 `qty<0` 放行，无库存/限购/时间窗，可超卖 | 未迁移（P0） |
| 7 | `FlashSaleServiceImpl.java:126-127` `soldRate=total==0?0:sold*100/total`（2 位 HALF_UP）；`:123,386` `remainingQuantity=max(total-sold,0)` | Go `FlashSaleStats` 无 `soldRate`，`remainingQuantity=fs.TotalQuantity-fs.SoldQuantity` 可为负 | 未迁移 |
| 8 | `GroupBuyingServiceImpl.java:83-85` `groupPrice>0`→`"拼团价格必须大于0"`；`:87-90` 活动名拼接；`:97` `groupSize=minParticipants?:2`；`:101` `maxJoinPerUser=1`；`:108-109` `autoJoin=false,autoRefund=false` | Go 无校验/无命名/无这些字段 | 未迁移 |
| 9 | `GroupBuyingServiceImpl.java:208-247` 参团 7 项校验，`groupSize=2` 拼团分配、`UUID` 团号、`maxGroups` 上限、`groupEndTime=now.plusHours(24)`、`maxJoinPerUser` | Go 无团号/时间窗/限次/上限，`leader` 按全活动首单判定（L353-359） | 未迁移（P0） |
| 10 | `GroupBuyingServiceImpl.java:291-309` `successGroups` 按 `groupStatus=="success"` distinct `groupId` 计数、`totalSales=sum(totalAmount)`；`GroupBuyingController.java:230-234` 历史分页 | Go `totalGroups:1` 硬编码，无 `successGroups`/`totalSales`/分页 | 未迁移 |
| 11 | `PromotionFullReductionServiceImpl.java:72-80` 创建 3 项校验文案；`:86` `status=dto.status?:0`；`:85` `usedCount=0` | Go 无校验、无 `usedCount`、无时间戳 | 未迁移 |
| 12 | `PromotionFullReductionServiceImpl.java:129-131` start `startTime=now.minusSeconds(1)`；`:141-143` end `endTime=now` | Go 仅改 `Status` 1/2 | 未迁移 |
| 13 | `PromotionFullReductionServiceImpl.java:151-174` 资格 6 条件（`status==1`、startTime/endTime、`amount>=thresholdAmount`、`quantity>=thresholdQuantity`、`usedCount<totalLimit`）；`:184-195` 折扣 `min(reductionAmount, maxDiscountAmount(>0), orderAmount)` 且 `max(0)` | Go `CheckFullReduction` 仅 `amt>=ThresholdAmount`；`CalculateFullReduction` 仅 `ThresholdAmount` + `MaxDiscountAmount`，无 `orderAmount` 截断 | 未迁移（P0） |
| 14 | `PromotionFullReductionServiceImpl.java:198-206` `requireActivity`→`"活动ID不能为空"`/`"满减活动不存在"`；`PromotionFullReductionController.java:82-83` `userId` 必填 | Go 未找到 `400 "活动不存在"`（Java 为 `ApiResponse.success(null)` 或 BusinessException 全局处理），缺 `userId`；缺参 HTTP 500 | 未迁移 |
| 15 | `ServiceDisputeController.java:29-33` 状态 0-待处理/1-处理中/2-已协商/3-已仲裁/4-已完成/5-已取消、类型 1-5；`:196-199` 满意度 1-5；`limit=10`、`groupBy="day"` | Go 41 条运营路由恒空 `{}`，不解析任何参数 | 未迁移 |
| 16 | `CouponController.java:67` `status` 筛选 `unused`/`expired`；`:99` `status` 仅 `active`/`inactive`；`MarketingChannelController.java:34-35` `page=0,pageSize=10` | Go `UpdateCouponStatus` 仅校验 JSON body `status` 非空，其余固定返回 | 未迁移 |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **真实实现与自动桩的分包错位**：Java 秒杀/拼团真实逻辑在 `service/impl/FlashSaleServiceImpl.java`、`GroupBuyingServiceImpl.java`（根包），而 `service/promotion/impl/PromotionFlashSaleServiceImpl.java`、`PromotionGroupBuyingServiceImpl.java`（`service/promotion/` 包）是 14/15 方法的纯桩；同时 `service/marketing/impl/SeckillActivityServiceImpl.java`、`GroupBuyActivityServiceImpl.java` 又是另一套 13 方法纯桩。Go `promotion_handler.go` 把 `/api/admin/flash-sales`、`/api/admin/group-buying`、`/api/promotion/full-reduction` 三组合并到一个 handler 的 3 个内存 map 中，未区分 Java 的多套服务包。
2. **控制器合并**：Java 3 个独立 Controller（`FlashSaleController` 14、`GroupBuyingController` 13、`PromotionFullReductionController` 9）合并为 Go `PromotionHandler` 36 方法（路由数 14+13+9=36，一一对应），但 `SearchFlashSales`/`SearchGroupBuying` 退化为列表复用。
3. **运营路由挂载到 CurrencyHandler**：Java `controller/operations/MerchantStatsController.java` 与 `ServiceDisputeController.java` 在 Go 被挂到 `currency_handler.go`（`router.go:2565-2605`），与货币/国际化路由共用同一个 `Handle` 空返回函数，模块边界被打乱（模块 14 也涉及此文件）。
4. **响应结构改变**：Java 分页统一 `PageResponse{data,total,page,pageSize,totalPages}`；Go `ListFlashSales`/`ListGroupBuying` 返回 `{"total","data"}`，`ListFullReduction` 返回 `{"content":list}`，历史接口返回 `{"data":list}`，4 种结构互不统一。
5. **错误响应改变**：Java 业务异常走 `BusinessException` + 全局异常处理器（通常 HTTP 200 + `ApiResponse.error(code,msg)` 或 500）；Go 混用 `c.JSON(404/500, ...)` 与 `response.Error(c,400/500,...)`，且满减缺参返回 HTTP 500 携带 Java Spring 原文。
6. **HTTP 方法与路径变化**：Java `PromotionFullReductionController` 的 `start`/`end` 为 `POST /{id}/start|end`，Go 一致；但 `checkEligibility` Java `userId` 必填而 Go 无此参数。

---

## 9. Go 中是否存在功能重复或调用链断裂

1. **调用链断裂**：`promotion_handler.go`、`marketing_handler.go`、`currency_handler.go` 均不 import `internal/service` 或 `internal/repository`，`cmd/server/main.go` 未注入促销/营销/运营服务；`promotion_handler.go` 的状态仅存在于单个 `PromotionHandler` 实例内存，无法跨请求以外的进程边界持久化。
2. **ID 序列共用与潜在冲突**：`PromotionHandler.nextID` 被秒杀、拼团、满减共用（`id()` L72-78），三张表的 ID 空间互相耦合；订单/成团 ID 用 `time.Now().UnixNano()`（L202、L360）有重复风险。
3. **数据不一致**：`OrderFlashSale`(L201) 增加 `SoldQuantity` 但不校验 `TotalQuantity`，`FlashSaleStats`(L238) 的 `remainingQuantity` 可能为负；`ReplenishmentSuggestions` 类问题不涉及本模块，但 `FlashSaleHistory`/`GroupBuyingHistory` 的订单记录与 `FlashSaleOrders`/`GroupBuyingOrders` 共享同一内存 slice，删除活动后订单仍残留（L138-154 只删 `h.flash` map，不删 `h.flashOrders`）。
4. **功能重复**：`SearchFlashSales` 与 `ListFlashSales`、`SearchGroupBuying` 与 `ListGroupBuying` 完全重复；`marketing_handler.go` 会员/渠道的多组 CRUD 为同一套固定返回模板复制；`currency_handler.go.Handle` 与模块 14 的货币/i18n 路由共用同一 handler。
5. **路由顺序风险**：`router.go:724-725` 中 `/admin/flash-sales/search`、`/admin/flash-sales/active` 注册在 `/admin/flash-sales/:id` 之前，顺序正确；`promotion_handler.go:490` 的 `/promotion/full-reduction/check` 与 `router.go:757` 顺序亦在 `/:id` 之后，但 Gin 静态路由优先于参数路由，无冲突。

---

## 10. 待验证映射（标记「待验证」并说明原因）

1. **待验证**：`FlashSaleController.java:97` 与 `GroupBuyingController.java:108` 创建成功时的确切 `message`。原因：Go `CreateFlashSale` 返回 `"创建成功"`（L94）、`CreateGroupBuying` 返回 `"success"`（L264），需核对 Java `FlashSaleDTO`/Controller 的实际文案与 `ApiResponse.success` 重载。
2. **待验证**：Java `BusinessException` 的全局 `@ExceptionHandler` 对 `"秒杀活动不存在"`、`"活动不存在"`、`"满减活动不存在"` 返回的 HTTP 状态码（200 还是 500/400）。原因：需读取 `exception/GlobalExceptionHandler.java`；Go 分别用了 HTTP 404/400/500，无法静态确认一致性。
3. **待验证**：`marketing_handler.go` 会员等级/积分 8 条路由与 Java `controller/MembershipController.java` + `service/marketing/impl/*` 的逐方法映射。原因：Java 侧存在 `controller/MembershipController.java` 与 `service/marketing/impl/MemberLevelServiceImpl.java` 等多套实现，且这些实现均为桩，需确认前端实际调用路径。
4. **待验证**：`currency_handler.go` 41 条运营路由与 Java `MerchantStatsController.java` 19 + `ServiceDisputeController.java` 22 的 1:1 对齐。原因：路径与数量一致，但 Go 共用单一 `Handle`，需确认无其他 handler 覆盖同名路径。

---

## 模块结论

- **Java 方法总数**：297（指定清单 6 个 Controller 90 端点 + 32 个服务类 207 方法；关联对照另有 35 个端点及 `FlashSaleServiceImpl`/`GroupBuyingServiceImpl`/`CouponServiceImpl` 等根包实现）。其中真实业务实现集中在 3 个类：`FlashSaleServiceImpl`（21 方法）、`GroupBuyingServiceImpl`（18 方法）、`PromotionFullReductionServiceImpl`（16 方法），其余服务类多为自动桩。
- **Go 真实实现方法数**：**20 / 297**（仅计 `promotion_handler.go` 中有内存状态读写的 20 个业务方法：秒杀 12 + 拼团 10 + 满减 9 减去纯委托/无状态辅助；按纯业务入口口径为 36 条路由中 34 条有内存读/写、2 条纯委托固定返回，但均**无持久化与事务**）；`marketing_handler.go` 30 条与 `currency_handler.go` 41 条运营路由真实实现数 **0**。
- **迁移状态**：**部分实现（内存模拟，不可用于生产）**；营销/运营部分 **未迁移（固定返回桩）**。

### P0 缺陷清单
1. `promotion_handler.go:182-206` 秒杀下单不校验库存与限购，允许 `SoldQuantity` 超卖与负数数量；无 `@Transactional` 与订单表持久化。
2. `promotion_handler.go:338-364` 拼团参团无 `groupSize`/团号/24h 超时/每人限次/成团上限，团长判定错误（`leader` 按活动全局首单而非按团）。
3. `promotion_handler.go:490-540` 满减资格与折扣计算遗漏 `status==1`、起止时间、`thresholdQuantity`、`totalLimit/usedCount`、`discount<=orderAmount` 截断及 `userId` 必填参数。
4. 三个模块全部无 DB/持久化（Go 无 `internal/service`/`internal/repository` 对应实现），进程重启后所有活动与订单丢失。
5. `marketing_handler.go` 30 条与 `currency_handler.go` 41 条运营路由全部固定返回，其中 `ClaimCoupon`/`GetCoupon` 恒 404、`AvailableCoupons` 恒 400、`ListMarketingChannels` 恒 500，与 Java 全部 `ApiResponse.success(null)` 或真实业务不符。

### P1 缺陷清单
1. 分页/排序/筛选系统性缺失：`ListFlashSales`/`ListGroupBuying`/`SearchFlashSales`/`SearchGroupBuying`/`ListFullReduction`/`FlashSaleHistory`/`GroupBuyingHistory` 忽略 `page/pageSize/sortBy/sortOrder/keyword/merchantId/status`，且返回 4 种互不兼容的分页结构。
2. `UpdateFlashSale` 只更新 `activityName`/`flashPrice`，`UpdateGroupBuying` 只更新 `groupPrice`，`UpdateFullReduction` 只更新 `activityName`；创建/启动/结束均不设置 `startTime`/`endTime`/`updatedAt`/`usedCount`。
3. 创建无业务校验（Java 3 项满减校验、3 项秒杀校验、拼团价格校验全缺失），参数绑定错误被 `_ = c.ShouldBindJSON` 吞掉；满减缺参返回 HTTP 500 携 Spring 原文。
4. `FlashSaleStats` 缺 `soldRate`/`activityName`/`status`/`totalQuantity`；`GroupBuyingStats` 硬编码 `totalGroups:1` 且缺 `successGroups`/`totalSales`；删除活动不清理关联订单。
5. `service/marketing/**`（113 方法）、`service/market/**`（15 方法）、`service/promotion/**` 3 个根包外实现（41 方法）、`service/operations/**`（22 方法）在 Go 侧完全无服务层映射；共享 `nextID` 与 `UnixNano()` 订单 ID 存在并发风险。
