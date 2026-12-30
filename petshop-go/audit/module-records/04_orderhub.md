# 模块 04：订单中心与托管——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`。所有结论均来自逐文件读取源码；特别说明：`/tmp/petshop_inventory.json` 对 `EscrowAccountService.java` 接口记为 0 个方法（接口声明无 `public` 修饰符导致提取遗漏），对 `EscrowAccountServiceImpl` 的 `getAccount`/`confirmReceipt`/`confirmServiceCompletion`/`confirmDelivery`/`releaseFundsAndDistribute` 5 个方法标为 `stub=True` 属误判，本记录以源码实审为准。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（HTTP 方法 + 路径 + 方法名 + 入参 + 返回）

#### 订单中心 Controller
- `controller/api/EscrowController.java`（`@RequestMapping("/api/escrow")`，共 6 个真实端点；inventory 因把类级 `@RequestMapping` 也计为端点而记为 7）
  - `GetMapping` `/api/escrow/account` → `getAccount`(@AuthenticationPrincipal UserDetails userDetails) → `ApiResponse<EscrowAccount>`
  - `GetMapping` `/api/escrow/transactions` → `getTransactionHistory`(@AuthenticationPrincipal UserDetails userDetails, @RequestParam(required=false) @DateTimeFormat(iso=DATE_TIME) LocalDateTime startDate, @RequestParam(required=false) LocalDateTime endDate, @RequestParam(required=false) String transactionType, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) → `ApiResponse<Page<EscrowTransaction>>`
  - `PostMapping` `/api/escrow/orders/{orderId}/confirm-receipt` → `confirmReceipt`(@PathVariable Integer orderId, @AuthenticationPrincipal UserDetails userDetails) → `ApiResponse<Map<String, Object>>`
  - `PostMapping` `/api/escrow/orders/{orderId}/confirm-completion` → `confirmServiceCompletion`(@PathVariable Integer orderId, @AuthenticationPrincipal UserDetails userDetails) → `ApiResponse<Map<String, Object>>`
  - `PostMapping` `/api/escrow/orders/{orderId}/confirm-delivery` → `confirmDelivery`(@PathVariable Integer orderId, @AuthenticationPrincipal UserDetails userDetails) → `ApiResponse<Map<String, Object>>`
  - `GetMapping` `/api/escrow/account/stats` → `getAccountStats`(@AuthenticationPrincipal UserDetails userDetails) → `ApiResponse<Map<String, Object>>`
- `controller/api/RefundController.java`（`@RequestMapping("/api/refund")`，共 16 个端点）
  - `PostMapping` `/api/refund/apply` → `createRefundApplication`(@Valid @RequestBody RefundApplicationRequest request) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
  - `GetMapping` `/api/refund/{refundId}` → `getRefundApplication`(@PathVariable Integer refundId) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
  - `GetMapping` `/api/refund/list` → `getRefundApplications`(@RequestParam(required=false) Integer userId, @RequestParam(required=false) Integer merchantId, @RequestParam(required=false) String status, @RequestParam(defaultValue="1") int page, @RequestParam(defaultValue="10") int size) → `ResponseEntity<ApiResponse<List<RefundApplicationResponse>>>`
  - `PostMapping` `/api/refund/auto-review/{refundId}` → `autoReviewRefund`(@PathVariable Integer refundId) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
  - `PostMapping` `/api/refund/manual-review` → `manualReviewRefund`(@Valid @RequestBody ReviewRefundRequest request) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
  - `PostMapping` `/api/refund/assign-arbitrator` → `assignArbitrator`(@RequestParam Integer refundId, @RequestParam Integer arbitratorId) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
  - `PostMapping` `/api/refund/submit-evidence` → `submitEvidence`(@Valid @RequestBody SubmitEvidenceRequest request) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
  - `PostMapping` `/api/refund/submit-decision` → `submitDecision`(@Valid @RequestBody ArbitrateRefundRequest request) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
  - `PostMapping` `/api/refund/execute/{refundId}` → `executeRefund`(@PathVariable Integer refundId) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/refund/stats` → `getRefundStats`(@RequestParam @DateTimeFormat(iso=DATE_TIME) LocalDateTime startTime, @RequestParam LocalDateTime endTime) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/refund/trend` → `getRefundTrend`(@RequestParam LocalDateTime startTime, @RequestParam LocalDateTime endTime, @RequestParam(defaultValue="day") String groupBy) → `ResponseEntity<ApiResponse<List<Map<String, Object>>>>`
  - `GetMapping` `/api/refund/reasons` → `getRefundReasons`(@RequestParam LocalDateTime startTime, @RequestParam LocalDateTime endTime) → `ResponseEntity<ApiResponse<List<Map<String, Object>>>>`
  - `GetMapping` `/api/refund/user/{userId}` → `getRefundsByUser`(@PathVariable Integer userId) → `ResponseEntity<ApiResponse<List<RefundApplicationResponse>>>`
  - `GetMapping` `/api/refund/merchant/{merchantId}` → `getRefundsByMerchant`(@PathVariable Integer merchantId) → `ResponseEntity<ApiResponse<List<RefundApplicationResponse>>>`
  - `GetMapping` `/api/refund/count/status/{status}` → `countRefundsByStatus`(@PathVariable String status) → `ResponseEntity<ApiResponse<Long>>`
  - `PutMapping` `/api/refund/{refundId}/status` → `updateRefundStatus`(@PathVariable Integer refundId, @RequestParam String status) → `ResponseEntity<ApiResponse<RefundApplicationResponse>>`
- `controller/api/PaymentCallbackController.java`（`@RequestMapping("/api/payment/callback")`，共 5 个端点）
  - `PostMapping` `/api/payment/callback/wechat` → `wechatCallback`(HttpServletRequest request) → `ResponseEntity<String>`
  - `PostMapping` `/api/payment/callback/alipay` → `alipayCallback`(HttpServletRequest request) → `ResponseEntity<String>`
  - `PostMapping` `/api/payment/callback/unionpay` → `unionpayCallback`(HttpServletRequest request) → `ResponseEntity<String>`
  - `PostMapping` `/api/payment/callback/applepay` → `applepayCallback`(@RequestBody String callbackData, @RequestHeader(value="Signature", required=false) String signature) → `ResponseEntity<ApiResponse<PaymentCallback>>`
  - `PostMapping` `/api/payment/callback/googlepay` → `googlepayCallback`(@RequestBody String callbackData, @RequestHeader(value="Signature", required=false) String signature) → `ResponseEntity<ApiResponse<PaymentCallback>>`

### 1.2 内部业务方法（类名.方法名(参数)->返回）

#### `orderhub/service/EscrowAccountService.java`（接口，实际 15 个方法声明，inventory 记为 0）
`createAccount(Integer userId, Integer merchantId, String accountType)->EscrowAccount`；`getAccount(Integer userId, Integer merchantId)->EscrowAccount`；`getUserAccount(Integer userId)->EscrowAccount`；`getMerchantAccount(Integer merchantId)->EscrowAccount`；`freezeAmount(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`；`unfreezeAmount(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`；`transferIn(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`；`transferOut(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`；`getTransactionHistory(Integer accountId, LocalDateTime startDate, LocalDateTime endDate, String transactionType, Pageable pageable)->Page<EscrowTransaction>`；`confirmReceipt(Integer orderId, Integer userId)->boolean`；`confirmServiceCompletion(Integer orderId, Integer userId)->boolean`；`confirmDelivery(Integer orderId, Integer merchantId)->boolean`；`autoConfirmReceipt()->int`；`autoReleaseFunds()->int`；`releaseFundsAndDistribute(Integer orderId)->boolean`。

#### `orderhub/service/impl/EscrowAccountServiceImpl.java`（15 个 public 方法 + 4 个 private 方法）
- `EscrowAccountServiceImpl.createAccount(Integer userId, Integer merchantId, String accountType)->EscrowAccount`（`:47`）
- `EscrowAccountServiceImpl.getAccount(Integer userId, Integer merchantId)->EscrowAccount`（`:70`）
- `EscrowAccountServiceImpl.getUserAccount(Integer userId)->EscrowAccount`（`:81`）
- `EscrowAccountServiceImpl.getMerchantAccount(Integer merchantId)->EscrowAccount`（`:86`）
- `EscrowAccountServiceImpl.freezeAmount(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`（`:92`）
- `EscrowAccountServiceImpl.unfreezeAmount(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`（`:133`）
- `EscrowAccountServiceImpl.transferIn(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`（`:173`）
- `EscrowAccountServiceImpl.transferOut(Integer accountId, BigDecimal amount, Integer orderId, String description)->EscrowTransaction`（`:209`）
- `EscrowAccountServiceImpl.getTransactionHistory(Integer accountId, LocalDateTime startDate, LocalDateTime endDate, String transactionType, Pageable pageable)->Page<EscrowTransaction>`（`:244`）
- `EscrowAccountServiceImpl.confirmReceipt(Integer orderId, Integer userId)->boolean`（`:265`）
- `EscrowAccountServiceImpl.confirmServiceCompletion(Integer orderId, Integer userId)->boolean`（`:299`）
- `EscrowAccountServiceImpl.confirmDelivery(Integer orderId, Integer merchantId)->boolean`（`:333`）
- `EscrowAccountServiceImpl.autoConfirmReceipt()->int`（`:364`）
- `EscrowAccountServiceImpl.autoReleaseFunds()->int`（`:389`）
- `EscrowAccountServiceImpl.releaseFundsAndDistribute(Integer orderId)->boolean`（`:414`）
- private：`getOrderUnified(Integer orderId)->OrderUnified`（`:445`）、`convertToOrderUnified(Object order)->OrderUnified`（`:458`）、`updateOrderStatus(Integer orderId, String status)->void`（`:485`）、`updateEscrowStatus(Integer orderId, String escrowStatus)->void`（`:507`）

#### `service/impl/RefundApplicationServiceImpl.java`（16 个方法，15 个为 null/空集合 stub）
`createRefundApplication(RefundApplicationRequest request, Integer userId)->RefundApplication`（`:21`）；`getRefundApplication(Integer refundId)->RefundApplication`（`:26`）；`getRefundApplications(Integer userId, Integer merchantId, String status, int page, int size)->List<RefundApplication>`（`:31`）；`autoReviewRefund(Integer refundId)->RefundApplication`（`:36`）；`manualReviewRefund(ReviewRefundRequest request, Integer reviewerId)->RefundApplication`（`:41`）；`assignArbitrator(Integer refundId, Integer arbitratorId, Integer adminId)->RefundApplication`（`:46`）；`submitEvidence(SubmitEvidenceRequest request, Integer userId)->RefundApplication`（`:51`）；`submitDecision(ArbitrateRefundRequest request, Integer adminId)->RefundApplication`（`:56`）；`executeRefund(Integer refundId)->RefundTransaction`（`:61`）；`getRefundStats(LocalDateTime startTime, LocalDateTime endTime)->Map<String, Object>`（`:66`）；`getRefundTrend(LocalDateTime startTime, LocalDateTime endTime, String groupBy)->List<Map<String, Object>>`（`:71`）；`getRefundReasons(LocalDateTime startTime, LocalDateTime endTime)->List<Map<String, Object>>`（`:76`）；`getRefundApplicationsByUserId(Integer userId)->List<RefundApplication>`（`:81`）；`getRefundApplicationsByMerchantId(Integer merchantId)->List<RefundApplication>`（`:86`）；`countRefundsByStatus(String status)->Long`（`:91`）；`updateRefundStatus(Integer refundId, String status)->RefundApplication`（`:96`）。接口 `service/RefundApplicationService.java` 声明同名 15 个业务方法（`:14-44`，`countRefundsByStatus` 未列在接口中）。

#### `orderhub/listener/PaymentSuccessListener.java`（2 public + 2 private）
`handlePaymentSuccess(PaymentSuccessEvent event)->void`（`:36`，`@Async @EventListener(PaymentSuccessEvent.class) @Transactional(rollbackFor=Exception.class)`）；`setApplicationContext(ApplicationContext ctx)->void`（`:25`）；private：`updateOrderEscrowStatus(Integer orderId, String orderType, String escrowStatus)->void`（`:74`）、`getSpringBean(String beanName)->Object`（`:100`）。

#### `config/EscrowScheduledTasks.java`（2 个方法）
`autoConfirmReceiptTask()->void`（`:21`，`@Scheduled(cron="0 0 2 * * ?")`）；`autoReleaseFundsTask()->void`（`:32`，`@Scheduled(cron="0 0 3 * * ?")`）。

#### `integration/payment/PaymentCallbackHandler.java`（4 public + 1 private）
`handleCallback(PaymentCallback callback)->void`（`:17`）；`processCallback(String paymentId, String callbackId, Map<String,Object> callbackData)->boolean`（`:22`）；`isCallbackProcessed(String callbackId)->boolean`（`:41`）；`clearExpiredCallbacks()->void`（`:62`）；private `markCallbackAsProcessed(String callbackId, String paymentId)->void`（`:53`）；静态内部类 `PaymentCallbackRecord`（`:68-96`）。

#### `integration/payment/PaymentService.java`（本模块直接调用 1 个）
`handleCallback(PaymentMethod method, String callbackData, String signature)->PaymentCallback`（`:49`）；同文件其余 6 方法 `createPayment`、`queryPayment`、`refund`、`closePayment`、`createPaymentWithRetry`、`getEnabledPaymentMethods` 属于支付网关公共能力，详见 02_core_shop.md。

#### Mapper 接口与 XML
- `orderhub/mapper/EscrowAccountMapper.java` + `resources/mapper/orderhub/EscrowAccountMapper.xml`：4 个自定义方法 `updateBalance(Integer accountId, BigDecimal amount, String operation)->int`（XML `:17-30`）、`updateFrozenBalance(Integer accountId, BigDecimal amount, String operation)->int`（XML `:32-45`）、`selectByUserId(Integer userId)->EscrowAccount`（XML `:47-53`）、`selectByMerchantId(Integer merchantId)->EscrowAccount`（XML `:55-61`）；另继承 MyBatis-Plus `BaseMapper` 的 `insert`/`selectById`/`updateById`。
- `orderhub/mapper/EscrowTransactionMapper.java` + `resources/mapper/orderhub/EscrowTransactionMapper.xml`：`selectTransactionHistory(Integer accountId, LocalDateTime startDate, LocalDateTime endDate, String transactionType)->List<EscrowTransaction>`（XML `:17-31`）、`selectTotalAmount(...)->BigDecimal`（XML `:33-46`）；另继承 `BaseMapper.insert`。
- `resources/mapper/orderhub/OrderUnifiedMapper.xml`：17 条 SQL（`selectByOrderNo` `:40`、`selectUserOrders` `:46`、`selectMerchantOrders` `:62`、`countOrders` `:78`、`statisticsOrderAmount` `:94`、`statisticsByOrderType` `:114`、`statisticsOrderStatus` `:131`、`selectPendingPaymentOrders` `:147`、`selectPendingShipmentOrders` `:155`、`selectPendingReceiptOrders` `:163`、`updateOrderStatus` `:171`、`cancelOrder` `:177`、`selectOrderWithItems` `:186`、`groupOrdersByDate` `:192`、`selectPendingMerchantOrders` `:210` 等），但 XML namespace 为 `com.petshop.mapper.orderhub.OrderUnifiedMapper`（`:3`），Java 实际接口是 `mapper/OrderUnifiedMapper.java` 且包名为 `com.petshop.mapper.OrderUnifiedMapper`（`:1-9`，空接口）——namespace 不匹配，17 条 SQL 无法绑定到 Mapper 接口。
- `controller/api/RefundController.java` 私有辅助：`convertToResponse(RefundApplication refund)->RefundApplicationResponse`（`:242`）、`getCurrentUserId()->Integer`（`:281`）。
- 纯数据结构（无业务方法）：`entity/orderhub/*` 10 个实体、`orderhub/entity/*` 10 个实体（与前者同名）、`orderhub/dto/*` 18 个 DTO、`orderhub/enums/*` 7 个枚举、`orderhub/util/OrderHubConstants.java` 常量类、`integration/payment/PaymentCallback.java`（仅 `isPaymentSuccess()` `:44`）。

---

## 2. 对应 Go 实现

| Java 方法/端点 | Go handler | Go service | Go repository | 判定 |
|---|---|---|---|---|
| `EscrowController.getAccount` | `orderhub_handler.go:29-46 Account` | `orderhub_service.go:22-24 GetAccount` | `orderhub_repository.go:29-36 GetAccount` | 仅签名级偏差 |
| `EscrowController.getTransactionHistory` | `orderhub_handler.go:48-64 Transactions` | `orderhub_service.go:26-28 ListTransactions` | `orderhub_repository.go:38-46 ListTransactions` | 仅签名（返回账户而非流水） |
| `EscrowController.confirmReceipt` | `orderhub_handler.go:102 ConfirmReceipt` | 无 | 无 | 缺失（501） |
| `EscrowController.confirmServiceCompletion` | `orderhub_handler.go:103 ConfirmCompletion` | 无 | 无 | 缺失（501） |
| `EscrowController.confirmDelivery` | `orderhub_handler.go:104 ConfirmDelivery` | 无 | 无 | 缺失（501） |
| `EscrowController.getAccountStats` | `orderhub_handler.go:105 AccountStats` | 无 | 无 | 缺失（501） |
| `EscrowAccountServiceImpl.createAccount` | `orderhub_handler.go:66-81 CreateAccount`（Java 无对应端点） | `orderhub_service.go:30-37 CreateAccount` | `orderhub_repository.go:48-50 CreateAccount` | 语义偏差（Go 直接接收 JSON 模型） |
| `EscrowAccountServiceImpl.updateAccount` / `getUserAccount` / `getMerchantAccount` / `getAccount` | `orderhub_handler.go:83-100 UpdateAccount`（仅写，无读 User/Merchant 专用入口） | `orderhub_service.go:39-46 UpdateAccount` | `orderhub_repository.go:52-54 UpdateAccount` | 部分/偏差 |
| `EscrowAccountServiceImpl.freezeAmount` / `unfreezeAmount` / `transferIn` / `transferOut` / `getTransactionHistory` / `confirmReceipt` / `confirmServiceCompletion` / `confirmDelivery` / `autoConfirmReceipt` / `autoReleaseFunds` / `releaseFundsAndDistribute` / 4 个 private 方法 | 无 | 无 | 无 | 缺失 |
| `RefundController` 16 端点 | `core_handler.go:238-256 Handle`（`router.go:3128-3143`） | 无 | 无 | 缺失（501） |
| `RefundApplicationServiceImpl` 16 方法 | 无 | 无 | 无 | 缺失（Java 自身也是 15/16 stub） |
| `PaymentCallbackController` 5 端点 | `integration_handler.go:15-55 Handle`（`router.go:2010-2014`） | 无 | 无 | 缺失（200 success nil 假成功） |
| `PaymentSuccessListener.handlePaymentSuccess` / `EscrowScheduledTasks` 2 任务 | 无（Go `cmd/server/main.go:123-125` 只 Subscribe `"order.completed"`，`internal/event/bus.go:27-34 Publish` 全项目无调用） | 无 | 无 | 缺失 |
| `PaymentCallbackHandler` 5 方法 | 无 | 无 | 无 | 缺失 |
| `EscrowAccountMapper` 4 方法 / `EscrowTransactionMapper` 2 方法 / `OrderUnifiedMapper.xml` 17 SQL | `orderhub_repository.go:29-54` 仅按 `order_id`/`merchant_id` 查/写 `escrow_account` 单表 | 无 | 无 | 严重缺失 |

Go 侧本模块全部代码仅有 4 个文件 + 1 个模型片段：
- `internal/api/handler/orderhub_handler.go`（105 行，8 个方法：4 个 CRUD + 4 个 501）
- `internal/service/orderhub_service.go`（46 行，4 个方法）
- `internal/repository/orderhub_repository.go`（54 行，5 个方法含 `WithTx`）
- `internal/model/models.go:68-79`（`EscrowAccount` 7 字段，无 `EscrowTransaction`、无 `OrderUnified`）
- `internal/api/router.go:628-639`（6 条 `/api/escrow` 路由）；`cmd/server/main.go:80-82,103` 完成装配（`NewOrderHubHandler(orderHubService)` 非空，因此 `h.svc == nil` 分支实际不可达）。

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 `/api/escrow` 6 个端点逐项对照

| # | Java 输入/输出/逻辑/副作用 | Go 输入/输出/逻辑/副作用 | 判定 |
|---|---|---|---|
| 1 | `EscrowController.getAccount`（`:37-47`）：从 `@AuthenticationPrincipal UserDetails.getUsername()` 取 `Integer.parseInt(username)` 作为 `userId`；`getUserAccount(userId)` 查 `escrow_account WHERE user_id=? AND account_type='USER' LIMIT 1`（`EscrowAccountMapper.xml:47-53`）；不存在则 `createAccount(userId, null, "USER")` **落库**新行（`balance=0, frozen_balance=0, status='ACTIVE'`，`EscrowAccountServiceImpl.java:47-67`）；返回 `ApiResponse.success(account)`（HTTP 200, code=200, message="success"）。副作用：首次调用自动建档。 | `orderhub_handler.go:29-46 Account`：`orderID, _ := strconv.ParseUint(c.Param("orderId"), 10, 64)`；因 `router.go:633` 注册的是 `GET /api/escrow/account`，`:orderId` 为空，故退而读 `c.Query("orderId")`（`:35-39`）；调用 `svc.GetAccount(ctx, uint(orderID))` → `repository.GetAccount` 执行 `WHERE order_id = ?`（`orderhub_repository.go:29-36`）；**找不到返回 `nil, nil`**（`:32-34`），handler 返回 HTTP 200 `response.Success(c, "success", nil)`；出错返回 500 `err.Error()`。不读 JWT 身份、不创建账户、不按 `user_id`/`account_type` 查。 | **偏差（仅签名对应）**：查询键由 `user_id+account_type` 变成 `order_id`，无自动建档、无身份绑定，`orderId` 查询参数与 Java 无关 |
| 2 | `EscrowController.getTransactionHistory`（`:51-75`）：`userId=Integer.parseInt(userDetails.getUsername())`；`page` 默认 0、`size` 默认 20；账户不存在时返回 `PageImpl<>(emptyList, PageRequest.of(page,size), 0)`；存在则 `Sort.by(DESC,"createdAt")` + `getTransactionHistory(account.getId(), startDate, endDate, transactionType, pageable)`（`EscrowAccountServiceImpl.java:244-261`）→ `EscrowTransactionMapper.xml:17-31` 按 `account_id` + 可选 `startDate`/`endDate`/`transactionType` 查 `escrow_transaction ORDER BY created_at DESC`，**Java 内存分页** `subList(start,end)`；返回 `ApiResponse<Page<EscrowTransaction>>`（含 `totalElements/totalPages/content`）。 | `orderhub_handler.go:48-64 Transactions`：仅解析 `c.Query("merchantId")`（默认 0）；`svc.ListTransactions` → `repository.ListTransactions`（`:38-46`）执行 `SELECT * FROM escrow_account [WHERE merchant_id=?] ORDER BY id desc`，返回 `[]model.EscrowAccount`；handler `response.Success(c,"success",list)`，无分页、无时间/类型过滤、无 `total` 字段；错误 500 `err.Error()`。 | **仅签名（数据结构与表均错误）**：Java 查 `escrow_transaction` 分页返回 `Page<EscrowTransaction>`，Go 查 `escrow_account` 全表返回数组；无 `startDate/endDate/transactionType/page/size` |
| 3 | `EscrowController.confirmReceipt`（`:79-93`）：`userId=Integer.parseInt(userDetails.getUsername())`；调用 `escrowAccountService.confirmReceipt(orderId, userId)`；成功返回 `ApiResponse.success({"success":true,"message":"确认收货成功"})`，失败返回 `ApiResponse.error("确认收货失败")`（HTTP 200, body code=500, `dto/ApiResponse.java:47-49`）。Service `:265-295` 有 `@Transactional(rollbackFor=Exception.class)`：`getOrderUnified(orderId)` → 校验 `order.getUserId().equals(userId)` → 校验 `"IN_ESCROW".equals(order.getEscrowStatus())` → `releaseFundsAndDistribute(orderId)` → `updateOrderStatus(orderId, "COMPLETED")`；任何异常被 `catch` 后仅记日志返回 false（事务因异常标记回滚）。 | `orderhub_handler.go:102 ConfirmReceipt` → `notImplemented`（`:25-27`）：HTTP 200 + JSON `{"code":501,"message":"not implemented","data":null,"success":false}`；无 service/repo 调用、无事务、无状态变更。 | **缺失（501 伪实现）** |
| 4 | `EscrowController.confirmServiceCompletion`（`:97-111`）：`userId=Integer.parseInt(username)`；`confirmServiceCompletion(orderId, userId)`；成功 `{"success":true,"message":"确认服务完成成功"}`，失败 `ApiResponse.error("确认服务完成失败")`。Service `:299-329` 逻辑与 `confirmReceipt` 同构（用户归属 + `IN_ESCROW` + `releaseFundsAndDistribute` + `updateOrderStatus("COMPLETED")`），`@Transactional(rollbackFor=Exception.class)`，异常吞掉返回 false。 | `orderhub_handler.go:103 ConfirmCompletion` → `notImplemented`：501 `"not implemented"`。 | **缺失（501 伪实现）** |
| 5 | `EscrowController.confirmDelivery`（`:115-129`）：`merchantId=Integer.parseInt(userDetails.getUsername())`（注意：与 1/2/3/4/6 一样都直接把登录 username 当 merchantId，未区分角色）；调用 `confirmDelivery(orderId, merchantId)`；成功 `{"success":true,"message":"确认发货成功"}`，失败 `ApiResponse.error("确认发货失败")`。Service `:333-360`：`getOrderUnified` → `order.getMerchantId().equals(merchantId)` → 仅 `"PAID".equals(order.getStatus())` 允许 → `updateOrderStatus(orderId,"SHIPPED")`；`@Transactional(rollbackFor=Exception.class)`，异常吞掉返回 false。 | `orderhub_handler.go:104 ConfirmDelivery` → `notImplemented`：501 `"not implemented"`。 | **缺失（501 伪实现）** |
| 6 | `EscrowController.getAccountStats`（`:133-154`）：`userId=Integer.parseInt(username)`；`getUserAccount(userId)`；**账户为空时**返回 `{"balance":0,"frozenBalance":0,"availableBalance":0}`（BigDecimal.ZERO，`:141-145`）；否则 `balance`、`frozenBalance`、`availableBalance = balance.subtract(frozenBalance)`（BigDecimal 精确减法，`:149-151`）；无事务。 | `orderhub_handler.go:105 AccountStats` → `notImplemented`：501 `"not implemented"`。 | **缺失（501 伪实现）** |

### 3.2 Go 额外端点（`CreateAccount` / `UpdateAccount`，Java 无同名端点）

| Go 方法 | 输入/输出/逻辑/副作用 | 对照 Java | 判定 |
|---|---|---|---|
| `orderhub_handler.go:66-81 CreateAccount` | `POST`（`router.go` 未注册该 handler，见第 5 节）`ShouldBindJSON(&model.EscrowAccount)` → `svc.CreateAccount` → `db.WithTransaction`（`orderhub_service.go:30-37`）→ `repository.CreateAccount` `INSERT INTO escrow_account`；成功 200 `"account created"` + 模型；绑定失败 400 `err.Error()`，DB 错误 500 `err.Error()`。无校验 `userId/merchantId/accountType/amount` 正负，不设 `balance/frozen_balance/status/created_at` 默认值。 | Java `EscrowAccountServiceImpl.createAccount(userId, merchantId, accountType)`（`:47-67`）由 `EscrowController.getAccount` 在账户缺失时自动触发，先 `getAccount` 去重，再设置 `BigDecimal.ZERO`、`status="ACTIVE"` 并 `insert`。 | **语义偏差 + 未接入路由**：Go 是裸模型写入，缺去重与默认值，且 `CreateAccount`/`UpdateAccount` 未在 `router.go:628-639` 注册 |
| `orderhub_handler.go:83-100 UpdateAccount` | `id, _ := strconv.ParseUint(c.Param("id"),10,64)`，`ShouldBindJSON(&a)`，`a.ID = uint(id)`，`svc.UpdateAccount` 包 `db.WithTransaction` → `repository.UpdateAccount` 用 GORM `Save(a)`（`:52-54`），成功 200 `"account updated"`。Java 无此端点。 | Java 仅通过 mapper 的 `updateBalance`/`updateFrozenBalance` 原子增减（带余额非负条件），不允许直接覆盖账户行。 | **危险偏差**：`Save` 会 UPSERT 新行且允许客户端直接改写 `amount/status`；Java 没有任何直接改账户余额的 Controller 端点 |

### 3.3 Java 资金核心方法逐项对照（Go 全部「无」）

| Java 方法（源码位置） | 输入/输出/逻辑/副作用 | Go 现状 | 判定 |
|---|---|---|---|
| `EscrowAccountServiceImpl.createAccount`（`:47-67`） | `userId, merchantId, accountType` → `EscrowAccount`；`@Transactional(rollbackFor=Exception.class)`；先 `getAccount` 去重则直接返回旧账户，否则 `balance=0, frozen_balance=0, status="ACTIVE"`，`escrowAccountMapper.insert` 落库。 | 无等价业务方法；`orderhub_handler.go:66-81` 仅裸模型插入 | 缺失 |
| `EscrowAccountServiceImpl.getAccount`（`:70-78`） | `userId != null` → `selectByUserId`；`merchantId != null` → `selectByMerchantId`；均 null → null。**inventory 标 stub 属误判**。 | `orderhub_service.go:22-24` + `orderhub_repository.go:29-36` 仅按 `order_id` 单键查 | 偏差 |
| `EscrowAccountServiceImpl.getUserAccount`（`:81-83`）/ `getMerchantAccount`（`:86-88`） | 分别按 `user_id` / `merchant_id` 查，XML `:47-61` 强制 `account_type = 'USER'` / `'MERCHANT'` 且 `LIMIT 1`。 | 无（Go `GetAccount` 按 `order_id` 查，`model.EscrowAccount` 无 `user_id`/`account_type` 字段） | 缺失 |
| `EscrowAccountServiceImpl.freezeAmount`（`:92-129`） | `amount.compareTo(BigDecimal.ZERO) <= 0` → 抛 `BusinessException("冻结金额必须大于 0")`；账户不存在抛 `"托管账户不存在"`；`available = balance - frozen_balance < amount` 抛 `"可用余额不足"`；`updateFrozenBalance(..., "FREEZE")` 返回 0 抛 `"冻结金额失败"`（XML `:32-45` 附加 `AND balance - frozen_balance - #{amount} >= 0` 保证并发安全）；插入 `EscrowTransaction`（`FREEZE`, `balanceBefore=旧balance`, `balanceAfter=新balance`, `relatedOrderId`, `description`）；`@Transactional(rollbackFor=Exception.class)`。 | 无 | 缺失 |
| `EscrowAccountServiceImpl.unfreezeAmount`（`:133-169`） | 金额 >0（`BusinessException("解冻金额必须大于 0")`）；账户存在；`frozen_balance < amount` 抛 `"冻结余额不足"`；`updateFrozenBalance(...,"UNFREEZE")` 返回 0 抛 `"解冻金额失败"`（XML `:43` 附加 `AND frozen_balance - #{amount} >= 0`）；记 `UNFREEZE` 流水，`balanceBefore/After` 取 **frozenBalance**；事务包裹。 | 无 | 缺失 |
| `EscrowAccountServiceImpl.transferIn`（`:173-205`） | 金额 >0（`"转入金额必须大于 0"`）、账户存在；`updateBalance(...,"ADD")` 返回 0 抛 `"转入资金失败"`；记 `TRANSFER_IN` 流水 `balanceBefore/After`；事务包裹。 | 无 | 缺失 |
| `EscrowAccountServiceImpl.transferOut`（`:209-241`） | 金额 >0（`"转出金额必须大于 0"`）、账户存在；`updateBalance(...,"SUBTRACT")` 返回 0 抛 `"转出资金失败"`（XML `:28` 附加 `AND balance - #{amount} >= 0`）；记 `TRANSFER_OUT` 流水；事务包裹。 | 无 | 缺失 |
| `EscrowAccountServiceImpl.getTransactionHistory`（`:244-261`） | 调 `selectTransactionHistory`（按 `account_id`、可选时间区间与 `transaction_type`、`ORDER BY created_at DESC`）→ 按 `pageable.getOffset()/getPageSize()` **内存切片**返回 `PageImpl`；`start >= size` 时直接返回 `new PageImpl<>(transactions, pageable, size)`（注意此处返回的 content 是未分页的整表，属 Java 侧边界缺陷）。 | `orderhub_service.go:26-28` 返回 `[]model.EscrowAccount` | 缺失且类型错误 |
| `EscrowAccountServiceImpl.releaseFundsAndDistribute`（`:414-443`） | `getOrderUnified(orderId)` → 空返回 false；`getMerchantAccount(order.getMerchantId())`，空则 `createAccount(null, merchantId, "MERCHANT")`；`amount = order.getTotalAmount()`；对**商家账户**执行 `unfreezeAmount(..., "订单完成解冻：" + orderNo)` 与 `transferIn(..., "订单完成入账：" + orderNo)`；`updateEscrowStatus(orderId, "RELEASED")`；`@Transactional(rollbackFor=Exception.class)`；异常捕获记日志返回 false。**注意资金路径本身有逻辑矛盾**：`PaymentSuccessListener` 冻结的是用户账户，这里解冻的是商家账户。 | 无 | 缺失（Java 自身也有资金路径缺陷） |
| `EscrowAccountServiceImpl.autoConfirmReceipt`（`:364-385`） | `@Transactional`；`threshold = now.minusDays(PRODUCT_GUARANTEE_DAYS=7)`；若 `productOrderService != null`，`getOrdersAutoConfirmReceipt(threshold)` 循环 `confirmReceipt` 计数；异常吞掉只记日志；返回成功数。 | 无（Go 无定时任务） | 缺失 |
| `EscrowAccountServiceImpl.autoReleaseFunds`（`:389-410`） | `@Transactional`；`threshold = now.minusDays(SERVICE_GUARANTEE_DAYS=3)`；若 `appointmentService != null`，`getOrdersAutoReleaseFunds(threshold)` 循环 `releaseFundsAndDistribute` 计数；异常吞掉；返回成功数。 | 无 | 缺失 |
| `EscrowAccountServiceImpl.getOrderUnified`（`:445-456`，private） | `orderId.toString().startsWith("AP")` → `appointmentService.getById(orderId)`；`"PR"` → `productOrderService.getById(orderId)`；再 `convertToOrderUnified`（`:458-483`，设置 `orderNo="AP"+id` 或 `"PR"+id`、`orderType`、`userId`、`merchantId`、`totalAmount`、`status`）；否则 null。 | 无 | 缺失（Java 自身 P0 缺陷，见第 7 节） |
| `EscrowAccountServiceImpl.updateOrderStatus` / `updateEscrowStatus`（`:485-527`，private） | 同样以 `orderId.toString().startsWith("AP"/"PR")` 分支，分别调用 `appointmentService.updateById` 或 `productOrderService.updateById` 写 `status`/`escrowStatus` 与 `updatedAt=now`。 | 无 | 缺失（Java 自身 P0 缺陷） |

### 3.4 退款与支付回调对照

| Java 输入/输出/逻辑/副作用 | Go 现状 | 判定 |
|---|---|---|
| `RefundController` 16 端点（`RefundController.java:37-240`）：`@PreAuthorize` 按角色控制（`apply`: USER/MERCHANT/ADMIN；`auto-review`/`assign-arbitrator`/`submit-decision`/`execute`/`updateRefundStatus`: ADMIN；`manual-review`/`stats`/`trend`/`reasons`/`count`: ADMIN/MERCHANT；`submit-evidence`: USER/MERCHANT；`user/{userId}`: USER/ADMIN；`merchant/{merchantId}`: MERCHANT/ADMIN）；`getCurrentUserId()`（`:281-288`）从 `JwtTokenProvider.resolveToken()` 取 `getUserIdFromToken(token).intValue()`；`convertToResponse`（`:242-279`）把 36 个字段逐项映射到 `RefundApplicationResponse`；全部 `ResponseEntity.ok(ApiResponse.success(...))`。 | `router.go:3128-3143` 16 条 `/api/refund/*` 路径全部指向 `coreHandler.Handle`；`core_handler.go:238-256` 仅对 `hasRequiredBody` 中的 10 条路径做空 body 检查（返回 HTTP 500 `"Required request parameter"`，`:248-255`），其余一律 `h.notImplemented(c, "接口尚未迁移（MIG-0060）")`（`:256`），即 HTTP 200 + body `code=501`；无 `@PreAuthorize` 角色校验（仅 `coreAuth` 组 JWTAuth + RoleByPath）。 | **缺失（501）；Java 侧 Service 亦为 15/16 stub** |
| `RefundApplicationServiceImpl` 16 方法（`RefundApplicationServiceImpl.java:20-98`）：15 个直接 `return null` / `List.of()` / `Map.of()`；仅 `countRefundsByStatus`（`:91-93`）`return 0L`。**无数据库读写、无事务、无非空校验**。 | 无 Go service/repository/model（`grep -rn "refund" petshop-go --include="*.go"` 仅在路由与 `hasRequiredBody` 路径集合中出现） | 双方均无真实业务；Go 连数据结构亦无 |
| `PaymentCallbackController.wechatCallback`（`:27-49`）：`readRequestBody`（`:139-152`，按行拼接 XML，异常返回 `""`）；读 `Wechatpay-Signature`；`paymentService.handleCallback(WECHAT, data, signature)` → `PaymentService.java:49-59` 先 `adapter.verifyCallback`（`WechatPaymentAdapter.java:173-182` 解析 XML `generateSign` 比对，失败抛 `PaymentException("签名验证失败")`）→ `adapter.handleCallback`（`:143-165` 校验 `return_code=="SUCCESS"`，`total_fee/100` 转 BigDecimal、`result_code=="SUCCESS"` 决定 PaymentStatus）；`callbackHandler.handleCallback(callback)`；成功返回 **纯字符串** `{"code":"SUCCESS","message":"成功"}`；`PaymentException` → HTTP 200 `{"code":"FAIL","message":"<e.getMessage()>"}`；其他异常 → `{"code":"FAIL","message":"系统异常"}`。 | `router.go:2010` → `integrationHandler.Handle` → `integration_handler.go:34-55 default: response.Success(c, "success", nil)`：HTTP 200 + `{"code":200,"message":"success","data":null,"success":true}`，**不验签、不解析 XML、不触发任何订单或托管状态变更**。 | **缺失（假成功）** |
| `PaymentCallbackController.alipayCallback`（`:51-73`）：`buildCallbackData`（`:154-171` 把全部 query/form 参数拼 `name=value&...`，未 URL 编码）；签名取 `request.getParameter("sign")`；`AlipayPaymentAdapter.verifyCallback`（`:301-314` 用 `AlipaySignature.rsaCheckV1` 与公钥验签）；`handleCallback`（`:271-293` `TRADE_SUCCESS`/`TRADE_FINISHED` → SUCCESS，`total_amount` BigDecimal，currency="CNY"）；成功返回纯字符串 `success`，失败一律 `fail`（`:65-71`）。 | `router.go:2011` → `integrationHandler.Handle` → 200 `success` 信封 JSON | 缺失（契约与验签均不同） |
| `PaymentCallbackController.unionpayCallback`（`:75-97`）：`buildCallbackData`；签名取 `signature`；`UnionPayAdapter.verifyCallback`（`:251-259`）+ `handleCallback`（`:224-246` `respCode=="00"` → SUCCESS，`txnAmt/100`）；成功 `success`，失败 `fail`。 | `router.go:2012` → `integrationHandler.Handle` → 200 `success` 信封 JSON | 缺失 |
| `PaymentCallbackController.applepayCallback` / `googlepayCallback`（`:99-137`）：`@RequestBody String callbackData` + 可选 `Signature` 头；`ApplePayAdapter.handleCallback`（`:122-142`）/ `GooglePayAdapter.handleCallback`（`:144-163`）解析 JSON 并固定 `PaymentStatus.SUCCESS`；成功 `ResponseEntity.ok(ApiResponse.success(callback))`（HTTP 200, code=200, data=PaymentCallback），`PaymentException` → `ApiResponse.error(e.getMessage())`（HTTP 200, code=500）；注意两处 `catch` 未覆盖非 PaymentException 运行时异常。 | `router.go:2013-2014` → `integrationHandler.Handle` → 200 `success` 信封 `data=null` | 缺失 |
| `PaymentCallbackHandler`（`:14-20,22-66`）：`processedCallbacks` 为 **进程内 `ConcurrentHashMap<String, PaymentCallbackRecord>`**，`CALLBACK_EXPIRE_HOURS=24`；`handleCallback` 仅 `put(callback.getOrderId(), new PaymentCallbackRecord())`（注意记录内 `callbackId/processedAt` 均为 null，`isCallbackProcessed` 对同一 key 会 NPE）；`processCallback` 先 `isCallbackProcessed` 幂等判断（超 24h 移除），再 `markCallbackAsProcessed` 只写内存；`clearExpiredCallbacks` 清理过期项。**无数据库持久化、无订单状态更新、无事件发布**。 | 无 | 缺失（Java 自身亦为内存幂等且 `handleCallback` 构造记录不完整） |
| `PaymentSuccessListener.handlePaymentSuccess`（`:33-69`）：`@Async @EventListener(PaymentSuccessEvent.class) @Transactional(rollbackFor=Exception.class)`；自动创建 USER/MERCHANT 托管账户；`transferIn(userAccount, amount, orderId, "支付入账：" + orderType + "订单-" + orderId)` + `freezeAmount(userAccount, amount, orderId, "支付冻结：...")`；`updateOrderEscrowStatus(orderId, orderType, "IN_ESCROW")`（`:74-98` 通过 `getSpringBean("appointmentService"/"productOrderService")` 再调 `updateAppointment`/`updateProductOrder`，异常被吞）；失败重抛。**但全项目 `grep -rn "PaymentSuccessEvent"` 仅命中类定义与两个监听器，无任何 `ApplicationEventPublisher.publishEvent(new PaymentSuccessEvent(...))` 调用**（`event/WebhookEventPublisher.java:29` 发布的是 `WebhooksEventData`，非此类），因此该链路在 Java 侧实际从未被触发。 | Go 无对应监听器；`main.go:123-125` 事件总线只 Subscribe `"order.completed"`，`event/bus.go:27-34 Publish` 全项目零调用 | **双方均断链，Go 完全缺失** |

---

## 4. Java 有、Go 无的功能清单（含对应 Java 文件路径）

1. **托管账户资金账本与原子流水**：`orderhub/service/impl/EscrowAccountServiceImpl.java:92-241` 的 `freezeAmount`/`unfreezeAmount`/`transferIn`/`transferOut` 四个 `@Transactional` 方法 + `orderhub/mapper/EscrowAccountMapper.xml:17-45` 条件更新（余额/冻结余额非负）+ `orderhub/mapper/EscrowTransactionMapper.xml:17-31` 流水查询；Go 无 `EscrowTransaction` 模型、无 `escrow_transaction` 表访问。
2. **托管流水分页与筛选**：`EscrowAccountServiceImpl.java:244-261`、`EscrowTransactionMapper.xml:17-46` 的 `startDate/endDate/transactionType/page/size` 与 `selectTotalAmount`；Go `Transactions` 返回账户数组。
3. **确认收货 / 确认服务完成 / 确认发货**：`EscrowController.java:78-129` + `EscrowAccountServiceImpl.java:265-360` + private `getOrderUnified`/`updateOrderStatus`（`:445-505`）；Go 3 个 handler 均 501。
4. **资金释放与商家分账**：`EscrowAccountServiceImpl.java:414-443 releaseFundsAndDistribute` + `:485-527 updateEscrowStatus`；Go 无。
5. **账户余额统计**：`EscrowController.java:131-154`（`balance/frozenBalance/availableBalance`，空账户零值）；Go `AccountStats` 501。
6. **自动确认收货 / 自动释放资金定时任务**：`EscrowAccountServiceImpl.java:364-410`、`config/EscrowScheduledTasks.java:21-35`（每天 02:00 / 03:00，7 天 / 3 天阈值，调用 `ProductOrderService.getOrdersAutoConfirmReceipt` 与 `PmsAppointmentService.getOrdersAutoReleaseFunds`）；Go 无 cron、无调度器。
7. **支付成功事件托管冻结监听**：`orderhub/listener/PaymentSuccessListener.java:33-110`（`@Async @EventListener`，自动建双账户、入账、冻结、回写 `escrowStatus="IN_ESCROW"`）；Go 无事件订阅者，且 `cmd/server/main.go:123-125` 事件总线无 Publish。
8. **退款申请与仲裁全链路（16 端点 + 16 Service 方法）**：`controller/api/RefundController.java:37-288`、`service/impl/RefundApplicationServiceImpl.java:20-98`、`service/RefundApplicationService.java:14-44`；Go 无 DTO、无模型、无仓储（仅 501 路由）。
9. **五大第三方支付回调验签与协议适配**：`controller/api/PaymentCallbackController.java:27-171`、`integration/payment/PaymentService.java:49-59`、`integration/payment/PaymentCallbackHandler.java:14-96`、`integration/payment/wechat/WechatPaymentAdapter.java:143-182`、`alipay/AlipayPaymentAdapter.java:271-314`、`unionpay/UnionPayAdapter.java:224-259`、`ApplePayAdapter.java:122-154`、`GooglePayAdapter.java:144-176`；Go 仅 `integrationHandler.Handle` 假成功。
10. **统一订单模型与 SQL**：`entity/orderhub/OrderUnified.java`、`orderhub/entity/OrderUnified.java`、`resources/mapper/orderhub/OrderUnifiedMapper.xml:40-216`（17 条 SQL，含 `statisticsOrderAmount`/`statisticsByOrderType`/`statisticsOrderStatus`/`groupOrdersByDate`/待支付待发货待收货列表等）；Go 无统一订单表模型。
11. **订单中心实体/DTO/枚举/常量体系**：`entity/orderhub/*` 与 `orderhub/entity/*` 共 10 类（DistributionRecord/Rule、EscrowAccount/Transaction、Invoice/Application、OrderItem/Unified、RefundApplication/Transaction）、`orderhub/dto/*` 18 类、`orderhub/enums/*` 7 类、`orderhub/util/OrderHubConstants.java`（`AP/PR/MX` 前缀、分账 5%/最低 1/最高 500、退款自动审批上限 100、订单支付超时 30min、默认页大小 20/最大 100）；Go 仅 `models.go:68-79` 一个 7 字段 `EscrowAccount`。
12. **托管账户业务建账语义**：`EscrowController.java:37-47` 读 JWT 用户自动创建 `USER` 账户、`EscrowAccountServiceImpl.java:424-427` 自动创建 `MERCHANT` 账户；Go 无身份绑定与自动建账。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况（附 Go 文件:行号与具体返回）

| Go 位置 | 具体返回内容 | 说明 |
|---|---|---|
| `internal/api/handler/orderhub_handler.go:25-27` | `response.Error(c, 501, 501, "not implemented")` → HTTP 200 `{"code":501,"message":"not implemented","data":null,"success":false}` | `notImplemented` 通用桩 |
| `orderhub_handler.go:102` `ConfirmReceipt` | 同上 501 | 对应 `router.go:635 POST /api/escrow/orders/:id/confirm-receipt` |
| `orderhub_handler.go:103` `ConfirmCompletion` | 同上 501 | 对应 `router.go:636 POST /api/escrow/orders/:id/confirm-completion` |
| `orderhub_handler.go:104` `ConfirmDelivery` | 同上 501 | 对应 `router.go:637 POST /api/escrow/orders/:id/confirm-delivery` |
| `orderhub_handler.go:105` `AccountStats` | 同上 501 | 对应 `router.go:638 GET /api/escrow/account/stats` |
| `orderhub_handler.go:29-33,48-52,66-70,83-87` | `if h.svc == nil { h.notImplemented(c); return }` | `cmd/server/main.go:80-82` 实际注入非空 service，此分支为死代码，但保留 501 语义 |
| `orderhub_handler.go:48-64 Transactions` | HTTP 200 `response.Success(c, "success", list)`，`list` 为 `[]model.EscrowAccount`（无分页、无流水） | 有 DB 读但查询对象/表错误，等同「签名桩」 |
| `router.go:3128-3143` + `core_handler.go:238-256` | 16 条 `/api/refund/*` 路由：10 条缺 body 时 HTTP 500 `"Required request parameter"`（`:248-255`）；全部最终返回 `h.notImplemented(c, "接口尚未迁移（MIG-0060）")` → 501 | 退款整个模块无业务实现 |
| `router.go:3172` + `core_handler.go:370-375` | `POST /api/user/orders/:id/refund` → `UserOrderAction` 501 | Java 订单退款动作无迁移（见 02_core_shop.md） |
| `router.go:2010-2014` + `integration_handler.go:34-55` | 5 条 `/api/payment/callback/*` 路由全部走 `default: response.Success(c, "success", nil)` → HTTP 200 code=200 `data=null` | **假成功**：第三方支付回调会认为通知成功，但订单状态、托管冻结、会员积分全部不触发 |
| `router.go:1603-1611` + `erpHandler.Handle` | `/admin/erp/refund-management/*` 9 条路由（与 `controller/erp/RefundManagementController.java` 对应，Java Service 本身 10 方法均 33 字符 stub） | ERP 退款管理也无真实实现 |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支（附文件:行号）

### Go 侧
- `orderhub_handler.go:25-27` 硬编码 `501 "not implemented"`；`:102-105` 4 个函数体仅一行调用 `h.notImplemented(c)`。
- `orderhub_handler.go:29-39` 硬编码参数回退策略：先读 `c.Param("orderId")`（该路由未定义此参数，恒空），再读 `c.Query("orderId")`；`strconv.ParseUint` 的错误被 `_` 忽略，非法值静默按 0 查询。
- `orderhub_handler.go:53-57` `merchantID := uint(0)` 默认值 + 解析错误忽略，传非法 `merchantId` 时静默退化为「查全表」。
- `orderhub_handler.go:88` `strconv.ParseUint(c.Param("id"),10,64)` 未检查错误，`UpdateAccount` 对应路由未注册。
- `orderhub_handler.go:17-23` `NewOrderHubHandler(svc ...*service.OrderHubService)` 允许无参构造使 `h.svc == nil`，与强依赖注入风格不一致。
- `orderhub_repository.go:38-46` `ListTransactions` 硬编码 `Order("id desc")`，`merchantID == 0` 时无 WHERE 条件返回全表账户。
- `orderhub_repository.go:29-35` `ErrRecordNotFound` 返回 `nil, nil`，与 Java 未找到账户时自动创建或返回空统计不同。
- `core_handler.go:26-231` `hasRequiredBody` / `hasRequiredGet` 路径集合硬编码，`:256` 固定文案 `"接口尚未迁移（MIG-0060）"`。
- `integration_handler.go:34-55` 仅对 8 条白名单路径返回空 map/空数组，其余全部 `response.Success(c,"success",nil)` 硬编码假成功。
- `main.go:123-125` 事件总线只订阅 `"order.completed"`，`event/bus.go:27-34 Publish` 定义存在但**全项目零调用**（`grep` 确认）。
- `internal/service/merchant_orderhub_service_test.go:83` 测试用 `&model.EscrowAccount{OrderID:1, MerchantID:2, Amount:10}` 直接构造假模型，进一步证实 Go 模型按「订单金额快照」而非「余额账本」设计。

### Java 侧（存量缺陷）
- `service/impl/RefundApplicationServiceImpl.java:20-98` 16 个方法中 15 个为 `return null` / `List.of()` / `Map.of()`，仅 `countRefundsByStatus`（`:91-93`）`return 0L`；`RefundController` 16 个端点全部调用这些空壳，例如 `createRefundApplication`（`RefundController.java:40-48`）随后 `convertToResponse(null)`（`:242-243`）必然 NPE；`executeRefund`（`:144-156`）访问 `transaction.getTransactionId()` 同样 NPE。
- `orderhub/service/EscrowAccountServiceImpl.java:445-456,485-527` 用 `Integer.toString().startsWith("AP"/"PR")` 分支，Integer 数字字符串永远不可能以字母开头，因此 `getOrderUnified` 恒返回 `null`，`confirmReceipt`/`confirmServiceCompletion`/`confirmDelivery`/`releaseFundsAndDistribute`/`autoConfirmReceipt`/`autoReleaseFunds` 全部恒失败或恒 0（Java 自身核心链路 P0）。
- `integration/payment/PaymentCallbackHandler.java:17-20` `handleCallback` 仅 `processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord())`，新记录的 `callbackId/processedAt` 为 null；与 `isCallbackProcessed`（`:41-51` 调 `record.getProcessedAt().plusHours(...)`）的 key 语义也不一致（`orderId` vs `callbackId`），重复回调可触发 `NullPointerException`。
- `integration/payment/PaymentCallbackHandler.java:22-39 processCallback` 仅写内存 `ConcurrentHashMap`，无数据库落库，且 `callbackData` 参数完全未使用；`clearExpiredCallbacks`（`:62-66`）无定时调用方。
- `orderhub/listener/PaymentSuccessListener.java:95-97` 捕获并吞掉 `updateOrderEscrowStatus` 的所有异常；同时 `PaymentSuccessEvent` 全项目无发布方（见 3.4 节）。
- `resources/mapper/orderhub/OrderUnifiedMapper.xml:3` namespace 写成 `com.petshop.mapper.orderhub.OrderUnifiedMapper`，与 `mapper/OrderUnifiedMapper.java:1` 的 `com.petshop.mapper.OrderUnifiedMapper` 不符，17 条 SQL 均为未绑定死代码。
- `orderhub/util/OrderHubConstants.java` 中的分账比例（5%）、平台最低/最高手续费（1/500）、自动退款上限（100）、`AP/PR/MX` 前缀等常量均未在 `EscrowAccountServiceImpl` 中实际使用（`releaseFundsAndDistribute` 直接全额 `transferIn`，不按比例分账）。

---

## 7. Java 的特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| Java 条件/默认值/边界（源码位置） | Go 现状 | 迁移判定 |
|---|---|---|
| 身份解析：`EscrowController.java:38-39,59-60,83-84,101-102,119-120,136-137` 全部 `Integer.parseInt(userDetails.getUsername())`，未区分 USER/MERCHANT 角色，`confirmDelivery` 也把 username 当 merchantId | `orderhub_handler.go:29-46,48-64` **完全不读 JWT 身份**，`Account` 读 `query.orderId`，`Transactions` 读 `query.merchantId`；`router.go:630-631` 虽挂 `JWTAuth`+`RoleByPath`，但 handler 不使用身份，**任何已登录用户可传任意 `orderId`/`merchantId` 读取他人账户** | **未迁移 + 引入越权** |
| 账户类型与唯一性：`EscrowAccountMapper.xml:47-61` `WHERE user_id=? AND account_type='USER' LIMIT 1` / `WHERE merchant_id=? AND account_type='MERCHANT' LIMIT 1`；`createAccount` 先查后插去重（`EscrowAccountServiceImpl.java:50-54`） | Go `model.EscrowAccount` 无 `user_id`/`account_type`/`balance`/`frozen_balance` 字段（`models.go:68-79`），`GetAccount` 按 `order_id` 查；`CreateAccount` 无去重、无默认值 | **未迁移** |
| 金额精度：`BigDecimal` 贯穿 `EscrowAccount.balance/frozenBalance`、`EscrowTransaction.amount/balanceBefore/balanceAfter`、`OrderUnified.totalAmount` 与全部 `updateBalance`/`updateFrozenBalance` SQL | Go `model.EscrowAccount.Amount float64`（`models.go:74`），无余额字段；浮点金额存在精度丢失风险 | **未迁移** |
| 金额正数校验：`freezeAmount` `"冻结金额必须大于 0"`（`:96-98`）、`unfreezeAmount` `"解冻金额必须大于 0"`（`:137-139`）、`transferIn` `"转入金额必须大于 0"`（`:177-179`）、`transferOut` `"转出金额必须大于 0"`（`:213-215`） | 无对应方法，也无任何金额校验 | **未迁移** |
| 余额充足与并发保护：`freezeAmount` `available = balance - frozen_balance >= amount` 否则 `"可用余额不足"`（`:105-108`）+ XML `:42` `AND balance - frozen_balance - #{amount} >= 0`；`unfreezeAmount` `frozen_balance >= amount` 否则 `"冻结余额不足"`（`:146-148`）+ XML `:43`；`transferOut` XML `:28` `AND balance - #{amount} >= 0`；全方法 `@Transactional(rollbackFor=Exception.class)` | 无资金变更方法；`UpdateAccount` 仅 `Save(a)` 覆盖整行（包事务但无余额条件、无并发保护） | **未迁移** |
| 托管确认前置条件：`confirmReceipt`/`confirmServiceCompletion` 要求 `order.getUserId().equals(userId)` 且 `"IN_ESCROW".equals(order.getEscrowStatus())`（`:275-283,309-317`）；`confirmDelivery` 要求 `merchantId` 匹配且 `"PAID".equals(order.getStatus())`（`:343-352`）；失败文案 `"确认收货失败"`/`"确认服务完成失败"`/`"确认发货失败"`（HTTP 200 + body code=500，`EscrowController.java:92,110,128`） | 3 个 handler 均 501 `"not implemented"` | **未迁移** |
| 分页默认值与排序：`EscrowController.java:56-57` `page=0,size=20`，`Sort.by(DESC,"createdAt")`；`EscrowAccountServiceImpl.java:253-260` 内存分页；空账户返回 `PageImpl<>(empty, pageable, 0)`（`:64-65`）；`RefundController.java:68-69` `page=1,size=10`；`OrderHubConstants.DEFAULT_PAGE_SIZE=20, MAX_PAGE_SIZE=100` | `Transactions` 无 `page/size`、无 `total`、硬编码 `ORDER BY id desc`（`orderhub_repository.go:44`），无时间/类型过滤 | **未迁移** |
| 账户统计默认值与空账户：`EscrowController.java:140-146` 空账户 `balance=0, frozenBalance=0, availableBalance=0`；非空 `availableBalance=balance.subtract(frozenBalance)`（`:151`） | `AccountStats` 501 | **未迁移** |
| 自动确认/释放阈值：`PRODUCT_GUARANTEE_DAYS=7`、`SERVICE_GUARANTEE_DAYS=3`（`EscrowAccountServiceImpl.java:37-38`），cron `0 0 2 * * ?` / `0 0 3 * * ?`（`EscrowScheduledTasks.java:20,31`） | 无定时任务与常量 | **未迁移** |
| 订单号/类型前缀判断：`OrderHubConstants.OrderPrefix.APPOINTMENT="AP"`、PRODUCT="PR"、MIXED="MX"；`convertToOrderUnified` 生成 `"AP"+id`/`"PR"+id`（`:466,475`） | 无；Go 无 OrderUnified 模型 | **未迁移**；且 Java 用 `Integer.toString().startsWith("AP"/"PR")` 判断是反向错误（数字永不以字母开头），导致确认链路全部不可用 |
| 支付回调验签与响应协议：微信 `Wechatpay-Signature` + XML sign + `{"code":"SUCCESS","message":"成功"}` / `{"code":"FAIL","message":"..."}`（`PaymentCallbackController.java:34-48`）；支付宝 `sign` + RSA + `success`/`fail`（`:58-72`）；银联 `signature` + `success`/`fail`（`:82-96`）；Apple/Google `Signature` 头 + `ApiResponse<PaymentCallback>`（`:101-137`）；微信 `total_fee/100`、银联 `txnAmt/100`、支付宝 `TRADE_SUCCESS`/`TRADE_FINISHED`、银联 `respCode=="00"` | 5 条路径统一 `integration_handler.go:55` 返回 200 `{"code":200,"message":"success","data":null,"success":true}`；无验签、无金额换算、无状态判断 | **未迁移（假成功）** |
| 回调幂等：`PaymentCallbackHandler.java:14-15,41-60` 内存 `ConcurrentHashMap` + 24 小时过期；`processCallback` 重复返回 true；`clearExpiredCallbacks` 清理 | 无 | **未迁移**；Java 自身 `handleCallback` 与 `isCallbackProcessed` key 不一致且可 NPE |
| 角色权限：Java `RefundController.java:39,52,63,83,94,106,119,131,143,160,171,183,194,208,222,232` 16 处 `@PreAuthorize` 角色表达式 | `core_handler.go:238-256` 无角色校验（仅组级 JWTAuth）；`escrow` 组 `RoleByPath()` 仅按路径粗粒度判断 | **未迁移** |
| 状态机：`confirmDelivery` 仅 `PAID→SHIPPED`（`:348-352`）；`releaseFundsAndDistribute` 写 `escrowStatus="RELEASED"`（`:435`）；`OrderCompletionListener.java:47` 用 `@TransactionalEventListener(AFTER_COMMIT)` 处理订单完成/支付成功事件 | Go 无状态机、无事务事件监听 | **未迁移** |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **托管账户查询语义完全改变**：Java `GET /api/escrow/account` 以认证用户 `username→userId` 查 `escrow_account.user_id+account_type='USER'` 并自动建户；Go `router.go:633` 同名路由 `orderhub_handler.go:29-46` 改为按 `query.orderId` 查 `escrow_account.order_id`，不读 JWT、不自动建户、找不到返回 `data=null`。**这是路径相同但业务含义完全不同**。
2. **交易历史退化为账户列表**：Java `GET /api/escrow/transactions` 查 `escrow_transaction` 表返回 `Page<EscrowTransaction>`；Go 同名路径 `Transactions` 查 `escrow_account` 表返回 `[]model.EscrowAccount`，连实体与表名都改变。
3. **路径参数改名**：Java 3 个确认端点均为 `/api/escrow/orders/{orderId}/...`（`EscrowController.java:78,96,114`）；Go `router.go:635-637` 全部改为 `:id`，且因 handler 恒 501 未实际使用参数。
4. **响应结构变化**：Java `ApiResponse{code,message,data}`（无 `success` 字段，`dto/ApiResponse.java:10-15`），Go `pkg/response.Envelope{code,message,data,success}`；Java 失败确认返回 HTTP 200 + code=500 + 中文文案，Go 501 `"not implemented"`；Java 支付回调微信返回纯 JSON 字符串、支付宝/银联返回纯字符串 `success`/`fail`，Go 返回统一信封。
5. **自动建户逻辑位置改变**：Java 由 Controller（`EscrowController.java:42-44`）与事件监听器（`PaymentSuccessListener.java:46-54`）、资金释放（`EscrowAccountServiceImpl.java:424-427`）三处按业务触发；Go 额外暴露了 `CreateAccount`/`UpdateAccount` 两个裸 CRUD handler，但 `router.go:628-639` **未注册它们**，形成「有 handler 无路由」的倒挂。
6. **托管账户模型字段大幅缩减/错配**：Java `orderhub/entity/EscrowAccount.java:20-44` 9 个业务字段（`id,userId,merchantId,accountType,balance,frozenBalance,status,createdAt,updatedAt`），其中无 `order_id`、无 `amount`；Go `models.go:68-79` 7 字段含 `order_id`、`amount`，却缺 `user_id`、`account_type`、`balance`、`frozen_balance`。两者对应同一张 `escrow_account` 表但列集合几乎不重叠，Go 模型与 Java SQL 不兼容。
7. **退款服务整体从「Java 空壳 Controller」变为「Go 501 路由」**：Java RefundController 16 端点有完整 `@PreAuthorize`、DTO 转换与 `getCurrentUserId()`，但底层 Service 15/16 返回 null；Go 直接以 `coreHandler.Handle` 501 兜底，并额外引入 `hasRequiredBody` 对 10 条路径做「缺 body → HTTP 500 `"Required request parameter"`」的前置拦截（`core_handler.go:179-186,248-255`）。
8. **支付回调从「验签+适配+内存幂等」变为「统一假成功」**：5 个适配器被合并为一个 `integrationHandler.Handle` default 分支，第三方回调方会收到成功信号但系统无任何副作用，风险高于 501。
9. **托管与资金链路被拆分到不同模块却均未落地**：Java 支付成功冻结（`orderhub/listener`）、订单支付（`service/ProductOrderService`）、确认收货（`orderhub/service`）在 Go 分别落入 `core_handler.go`（501）与 `orderhub_handler.go`（501），且 Go 事件总线 `Publish` 无调用，跨模块链路彻底断裂。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **4 个 501 handler 占据 4/6 条 OrderHub 路由**：`router.go:635-638` 注册的 `ConfirmReceipt`/`ConfirmCompletion`/`ConfirmDelivery`/`AccountStats` 均直连 `notImplemented`（`orderhub_handler.go:102-105`），OrderHub 真实业务路由覆盖率仅 2/6，且这 2 条（Account/Transactions）查询语义错误。
- **`CreateAccount`/`UpdateAccount` 有 handler/service/repository 但无路由**：`orderhub_handler.go:66-100`、`orderhub_service.go:30-46`、`orderhub_repository.go:48-54` 全链路存在，但 `router.go:628-639` 仅注册 6 条路由，无任何路径指向这两个 handler；同时 Java 中并不存在这两个对外端点，属于迁移时凭空造出的断链 CRUD。
- **事件总线完全无 Publish**：`internal/event/bus.go:27-34` 定义 `Publish(e Event)`，`cmd/server/main.go:123-125` 仅 `bus.Subscribe("order.completed", ...)`，全项目 `grep "Publish("` 仅命中方法定义本身（`content_handler.go:220` 为 `UgcPublish` 方法名，非调用）；Java `PaymentSuccessEvent` 同样无发布方，双方托管冻结链路均无法被支付回调触发。
- **支付回调假成功导致下游断链**：`router.go:2010-2014` → `integration_handler.go:55` 返回成功，但没有调用 `OrderHubService`、没有 `EventBus.Publish`、没有订单状态写入；即使将来实现监听器也不会被触发。
- **退款路由与 OrderHub 路由分属两套 handler 且都无业务**：`/api/refund/*` 走 `coreHandler.Handle`（`router.go:3128-3143`，501 `"接口尚未迁移（MIG-0060）"`），`/api/escrow/*` 走 `OrderHubHandler`（`router.go:628-639`，501 `"not implemented"`）；同一退款/资金领域存在两种 501 文案与两套错误结构；另 `router.go:1603-1611` 的 ERP 退款管理走 `erpHandler.Handle`（同样为通用桩），三处实现互相重复且均无所指。
- **模型/数据库表不兼容导致链路断裂**：Go `model.EscrowAccount` 的 `order_id`/`amount` 列与 Java `EscrowAccountMapper.xml:5-15`（`user_id/merchant_id/account_type/balance/frozen_balance/status`）不一致；若共用同一数据库 `escrow_account` 表，Go `GetAccount` 的 `WHERE order_id = ?` 在 Java schema 下会因未知列报错，Go `CreateAccount` 插入会因缺非空列失败，且 Go `ListTransactions` 把账户行当流水返回。
- **重复中间件**：`router.go:58-64` 全局已挂 `JWTAuth(jwtManager, repo)` + `RoleByPath()`，`escrow` 组 `router.go:630-631` 再次挂载同名中间件（与 01_auth.md 记录的全局重复中间件问题一致），`coreAuth` 组同样重复；对 `/api/escrow/*` 请求造成两次 JWT 解析与角色判定。
- **Go 内部测试与实现同构验证错误契约**：`internal/service/merchant_orderhub_service_test.go:36-83` 的 fake repo 使用 `[]model.EscrowAccount` 模拟 `ListTransactions`，把「交易历史=账户列表」的错误模型固化进测试，后续重构需同步调整。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| `internal/api/handler/orderhub_handler.go:66-100 CreateAccount`/`UpdateAccount` 是否通过其他文件（非 `router.go:628-639`）注册路由 | 待验证 | 全项目 `grep` 未见 `orderHubHandler.CreateAccount`/`UpdateAccount` 的路由注册，但需运行 `go test` / 启动服务枚举完整路由表确认无动态注册 |
| Go `escrow_account` 表实际 DDL（`petshop-go/db/migration/` 与 Java Flyway 脚本） | 待验证 | 已确认 Go `model.EscrowAccount` 与 Java `EscrowAccountMapper.xml` 列集合冲突；未逐行比对两个项目的建表迁移文件以判定哪一侧为权威 schema |
| Java `PaymentSuccessEvent` 是否通过反射、配置文件或外部模块（jar/其他包）发布 | 待验证 | 已在 `src/main/java` 全量 `grep "PaymentSuccessEvent"` 与 `grep "ApplicationEventPublisher"` 确认无直接发布；未检查运行期字节码增强或外部依赖 |
| `orderhub/dto/*` 18 个 DTO 与 `entity/orderhub/*`、`orderhub/entity/*` 两组 10 个实体的完整字段差集 | 待验证 | 已逐字段核对 `EscrowAccount`/`EscrowTransaction`/`OrderUnified` 主要字段；其余 DTO/实体（Distribution/Invoice/Refund 等）仅确认存在，未逐字段展开 |
| `RefundApplicationRequest` / `ReviewRefundRequest` / `SubmitEvidenceRequest` / `ArbitrateRefundRequest` 的 `@Valid` 字段约束与 `@PreAuthorize` 组合在 Java 运行期的实际 HTTP 状态码 | 待验证 | 已读取 `RefundController` 全部 16 端点与方法注解；未打开 4 个请求 DTO 的校验注解源码，也未运行 Spring Boot 实测 |
| `PaymentCallbackController` 5 个回调对应的 `PaymentAdapter` 具体验签配置（密钥/证书/配置文件）是否可用 | 待验证 | 已核对 5 个适配器的 `verifyCallback`/`handleCallback` 源码逻辑；未读取 `PaymentConfig` 与 `application*.yml` 中的密钥配置 |
| Java `OrderUnifiedMapper.xml` 17 条 SQL 的命名空间不匹配是否会阻止 Spring 启动或仅静默失效 | 待验证 | 静态确认 namespace `com.petshop.mapper.orderhub.OrderUnifiedMapper` 无对应 Java 接口；MyBatis-Plus 在 `mapper-locations` 下的加载行为需启动实测 |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：Java 本模块共 **103 项**（27 个真实 Controller 端点 + `EscrowAccountServiceImpl` 15 + `RefundApplicationServiceImpl` 16 + `PaymentSuccessListener` 2 + `EscrowScheduledTasks` 2 + `PaymentCallbackHandler` 4 + `PaymentService.handleCallback` 1 + Mapper 自定义方法 6 + `OrderUnifiedMapper.xml` 17 条 SQL + `RefundController` 2 个私有辅助 + `PaymentCallback.isPaymentSuccess` 1 + 5 个支付适配器 `verifyCallback`/`handleCallback` 10）。其中 Java 自身有真实业务逻辑的 **66 项**（27 个 Controller 端点 + `EscrowAccountServiceImpl` 15 + `PaymentSuccessListener.handlePaymentSuccess` 1 + `EscrowScheduledTasks` 2 + `PaymentCallbackHandler` 4 + `PaymentService.handleCallback` 1 + Mapper 6 + 5 个适配器回调/验签 10，但 `EscrowAccountServiceImpl` 的 6 个确认/释放/自动任务受 `:445-456` 前缀缺陷影响实际不可达，`PaymentSuccessListener` 无事件发布方；`RefundApplicationServiceImpl` 16 项仅 `countRefundsByStatus` 返回 0L、其余全空壳，`OrderUnifiedMapper.xml` 17 条 SQL 因 namespace 不匹配不可绑定）。Go 有真实数据库读写的仅 **4 个 service / 4 个 repository 方法**（`GetAccount`、`ListTransactions`、`CreateAccount`、`UpdateAccount`），对应 `router.go:628-639` 的 **6 条路由中仅 2 条**（`Account`、`Transactions`）被注册执行且二者查询语义与 Java 不兼容；**4 条 501、16 条退款 501、5 条支付回调假成功**。按「Java 真实可达业务项」计迁移率不足 **5%**；按全部 103 项计约 **2%（2/103）**。
- **迁移状态**：**几乎完全未迁移**。仅存在 `escrow_account` 单表的错误字段模型与 4 个裸 CRUD 方法，托管资金账本、流水、确认收货/发货/服务完成、资金释放与分账、自动任务、支付成功事件、退款仲裁、五大支付回调验签全部缺失。更严重的是，Go 的两个可用端点语义与 Java 完全不同（按 `order_id` 查账户而非按认证 `user_id` 自动建户，按 `escrow_account` 表冒充交易历史），且 5 个支付回调返回「假成功」会掩盖订单未支付/未冻结的事实。Java 侧自身也存在核心链路 P0（Integer 前缀判断恒 false、退款 Service 15/16 stub、事件无发布方），并非可正常运行后再逐项对齐的基线。
- **P0 缺陷清单**：
  1. `orderhub_handler.go:102-105` 4 个核心托管端点（`ConfirmReceipt`/`ConfirmCompletion`/`ConfirmDelivery`/`AccountStats`）恒返回 501 `"not implemented"`（`router.go:635-638`），确认收货/发货/服务完成与余额统计全部不可用。
  2. `models.go:68-79 EscrowAccount` 与 Java `orderhub/entity/EscrowAccount.java:20-44`、`EscrowAccountMapper.xml:5-15` 列集合冲突（Go 有 `order_id/amount`，缺 `user_id/account_type/balance/frozen_balance`），且无 `EscrowTransaction` 模型；`orderhub_repository.go:29-46` 在 Java schema 上会因未知列报错，共用库时直接破坏数据访问。
  3. `orderhub_handler.go:29-46 Account` 不读 JWT 身份、按 `query.orderId` 查 `order_id`、找不到返回 `data=null`（`orderhub_repository.go:32-34`），与 Java 按认证 `user_id` 自动建户完全不同，构成越权读取与业务语义错配。
  4. `orderhub_handler.go:48-64 Transactions` + `orderhub_repository.go:38-46 ListTransactions` 查询 `escrow_account` 表并冒充交易历史返回 `[]model.EscrowAccount`，无 `escrow_transaction`、无分页/筛选，`merchantId=0` 或非法值时返回全表账户数据。
  5. `router.go:2010-2014` + `integration_handler.go:55` 5 条支付回调全部返回 HTTP 200 `{"code":200,"message":"success","data":null,"success":true}`，不验签、不解析、不落库、不触发托管冻结或订单状态更新，构成假成功与资金风险。
  6. `router.go:3128-3143` + `core_handler.go:256` 16 条退款端点全部 501 `"接口尚未迁移（MIG-0060）"`，退款申请/审核/仲裁/执行全链路缺失。
  7. Go 缺失全部托管资金操作：`freezeAmount`/`unfreezeAmount`/`transferIn`/`transferOut`（`EscrowAccountServiceImpl.java:92-241`）、`releaseFundsAndDistribute`（`:414-443`）、`autoConfirmReceipt`/`autoReleaseFunds`（`:364-410`）及 `PaymentSuccessListener`（`PaymentSuccessListener.java:33-69`）；`event/bus.go:27-34 Publish` 零调用。
  8. Java 存量 P0：`EscrowAccountServiceImpl.java:445-456,485-527` 以 `Integer.toString().startsWith("AP"/"PR")` 判断订单类型，Integer 永不匹配，导致所有确认/释放/自动任务恒失败；`getOrderUnified` 与 `releaseFundsAndDistribute` 冻结/解冻对象错位（冻结用户账户、解冻商家账户）。
  9. Java 存量 P0：`service/impl/RefundApplicationServiceImpl.java:20-98` 15/16 方法返回 null/空集合，`RefundController` 16 端点调用 `convertToResponse(null)` 或 `transaction.getTransactionId()` 必然 NPE。
- **P1 缺陷清单**：
  1. `orderhub_handler.go:25-27` 用 HTTP 200 + body `code=501` 表达「未实现」，与 Java 错误语义及 HTTP 规范不一致；`core_handler.go:256` 同类 501 文案不同（`"接口尚未迁移（MIG-0060）"`），模块间错误契约分裂。
  2. `orderhub_handler.go:66-100 CreateAccount`/`UpdateAccount` 已实现全链路但 `router.go:628-639` 未注册；且 `CreateAccount` 无去重与 `balance/frozenBalance/status="ACTIVE"` 默认值，`UpdateAccount` 用 GORM `Save` 可 UPSERT 并允许客户端直接覆写账户金额（Java 仅允许带非负条件的原子增减）。
  3. `orderhub_handler.go:34-39,53-57,88` 忽略 `strconv.ParseUint` 错误，`Account` 依赖未定义的 `:orderId` 参数再回退 query，非法输入静默退化为 0 或全表查询。
  4. `model.EscrowAccount.Amount float64`（`models.go:74`）替代 Java `BigDecimal`，金额精度与正负校验均缺失；Java `EscrowAccountServiceImpl.java:96-98,137-139,177-179,213-215` 的 4 类金额 >0 校验与 `"可用余额不足"`/`"冻结余额不足"` 文案未迁移。
  5. `EscrowController.java:38-39,119-120` 直接 `Integer.parseInt(userDetails.getUsername())` 且 `confirmDelivery` 不区分 USER/MERCHANT 角色（Java 存量鉴权缺陷）；Go `router.go:630-631` 与全局 `router.go:58-64` 重复挂载 `JWTAuth`+`RoleByPath`，且 handler 不使用身份，形成双重检查却无数据归属校验。
  6. `EscrowController.java:56-57,68-69` 的 `page=0,size=20,createdAt DESC`、空账户 `PageImpl` 与 `getAccountStats` 零值统计（`BigDecimal.ZERO`，`:140-146`）未迁移；`orderhub_repository.go:44` 硬编码 `id desc`。
  7. `PaymentCallbackHandler.java:14-20,41-51` 内存 `ConcurrentHashMap` 幂等且 `handleCallback` 写入的 `PaymentCallbackRecord` 缺 `callbackId/processedAt`，与按 `callbackId` 判重的 `isCallbackProcessed` 不一致，存在 NPE 与重启丢失幂等状态风险；`clearExpiredCallbacks` 无定时触发。
  8. `resources/mapper/orderhub/OrderUnifiedMapper.xml:3` namespace 与 `mapper/OrderUnifiedMapper.java:1` 不匹配，17 条统一订单 SQL 无法绑定；`OrderHubConstants.java` 的分账 5%/最低 1/最高 500/自动退款上限 100 等常量未在任何业务方法中使用。
  9. Java `EscrowAccountServiceImpl.java:244-261 getTransactionHistory` 在 `start >= transactions.size()` 时返回未分页的整表 `transactions`（`:257`），且分页在 Java 内存中完成而非 SQL `LIMIT`，数据量大时有性能与越界风险；Go 未继承该分页逻辑。
  10. `RefundController` 16 处 `@PreAuthorize` 角色控制与 `getCurrentUserId()`（`RefundController.java:281-288`）未在 Go 实现；`core_handler.go:26-231` 硬编码 `hasRequiredBody` 中 10 条退款路径缺 body 返回 HTTP 500 `"Required request parameter"`，与 Java `@Valid` 的 400 校验语义不同。
