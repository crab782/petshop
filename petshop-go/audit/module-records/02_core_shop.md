# 模块 02：核心商城——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`。结论均来自实际打开源码核对。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（HTTP 方法 + 路径 + 方法名 + 入参 + 返回）

#### 根包 controller（视图层）
- `controller/UserController.java`（共 9 个端点）
  - `GetMapping` `/user/dashboard` → `dashboard`(HttpSession session, Model model) → `String`
  - `GetMapping` `/user/pets` → `pets`(HttpSession session, Model model) → `String`
  - `GetMapping` `/user/pets/add` → `addPetForm`(Model model) → `String`
  - `PostMapping` `/user/pets/add` → `addPet`(@ModelAttribute Pet pet, HttpSession session, RedirectAttributes redirectAttributes) → `String`
  - `GetMapping` `/user/appointments` → `appointments`(HttpSession session, Model model) → `String`
  - `GetMapping` `/user/appointments/book` → `bookAppointmentForm`(HttpSession session, Model model) → `String`
  - `PostMapping` `/user/appointments/book` → `bookAppointment`(@ModelAttribute Appointment appointment, HttpSession session, RedirectAttributes redirectAttributes) → `String`
  - `GetMapping` `/user/profile` → `profile`(HttpSession session, Model model) → `String`
  - `PostMapping` `/user/profile/update` → `updateProfile`(@ModelAttribute User user, HttpSession session, RedirectAttributes redirectAttributes) → `String`
- `controller/HomeController.java`（共 4 个端点）
  - `GetMapping` `/` → `index`() → `String`
  - `GetMapping` `/login` → `login`() → `String`
  - `GetMapping` `/register` → `register`() → `String`
  - `GetMapping` `/admin/login` → `adminLogin`() → `String`
- `controller/OrderExceptionController.java`（共 5 个端点）
  - `PostMapping` `/api/exception/order/report` → `reportException`(@Parameter(description = "异常类型") → `ApiResponse<ExceptionHandleResult>`
  - `PostMapping` `/api/exception/order/{id}/handle` → `handleException`(@Parameter(description = "异常 ID") → `ApiResponse<ExceptionHandleResult>`
  - `PostMapping` `/api/exception/order/{id}/compensate` → `compensate`(@Parameter(description = "异常 ID") → `ApiResponse<CompensationResult>`
  - `GetMapping` `/api/exception/order/statistics` → `getStatistics`(@Parameter(description = "订单 ID") → `ApiResponse<Map<String, Object>>`
  - `GetMapping` `/api/exception/order/my-exceptions` → `getMyExceptions`(@Parameter(description = "页码") → `ApiResponse<List<ExceptionRecord>>`

#### controller/api（用户/宠物/商品/订单/购物车/评价/地址/收藏/搜索/支付回调）
- `controller/api/UserApiController.java`（共 58 个端点）
  - `GetMapping` `/api/user/profile` → `getProfile`() → `ResponseEntity<User>`
  - `PutMapping` `/api/user/profile` → `updateProfile`(@RequestBody User user) → `ResponseEntity<User>`
  - `GetMapping` `/api/user/home/stats` → `getHomeStats`() → `ResponseEntity<ApiResponse<HomeStatsDTO>>`
  - `GetMapping` `/api/user/home/activities` → `getRecentActivities`(@RequestParam(defaultValue = "10") → `ResponseEntity<ApiResponse<List<ActivityDTO>>>`
  - `GetMapping` `/api/user/pets` → `getPets`() → `ResponseEntity<ApiResponse<List<Pet>>>`
  - `PostMapping` `/api/user/pets` → `addPet`(@RequestBody Pet pet) → `ResponseEntity<Pet>`
  - `PutMapping` `/api/user/pets/{id}` → `updatePet`(@PathVariable Integer id, @RequestBody Pet pet) → `ResponseEntity<Pet>`
  - `DeleteMapping` `/api/user/pets/{id}` → `deletePet`(@PathVariable Integer id) → `ResponseEntity<Void>`
  - `GetMapping` `/api/user/pets/{id}` → `getPetById`(@PathVariable Integer id) → `ResponseEntity<Pet>`
  - `GetMapping` `/api/user/appointments` → `getAppointments`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/user/appointments/{id}` → `getAppointmentById`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `PostMapping` `/api/user/appointments` → `createAppointment`(@RequestBody CreateAppointmentRequest request) → `ResponseEntity<ApiResponse<CreateAppointmentResultDTO>>`
  - `PostMapping` `/api/user/appointments/{id}/pay` → `payAppointment`(@PathVariable Integer id, @RequestParam String payMethod) → `ResponseEntity<ApiResponse<PayResultDTO>>`
  - `PostMapping` `/api/user/appointments/{id}/cancel` → `cancelAppointment`(@PathVariable Integer id, @RequestParam(required = false) → `ResponseEntity<ApiResponse<CancelResultDTO>>`
  - `GetMapping` `/api/user/services/{serviceId}/available-slots` → `getAvailableTimeSlots`(@PathVariable Integer serviceId, @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") → `ResponseEntity<ApiResponse<List<TimeSlotDTO>>>`
  - `PostMapping` `/api/user/appointments/{id}/check-in` → `checkIn`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<CheckInResultDTO>>`
  - `GetMapping` `/api/user/appointments/{id}/queue-status` → `getQueueStatus`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<QueueStatusDTO>>`
  - `GetMapping` `/api/user/appointments/stats` → `getAppointmentStats`() → `ResponseEntity<Map<String, Long>>`
  - `GetMapping` `/api/user/orders` → `getOrders`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<PageResponse<OrderDTO>>>`
  - `GetMapping` `/api/user/orders/{id}` → `getOrderById`(@PathVariable Integer id) → `ResponseEntity<OrderDTO>`
  - `PostMapping` `/api/user/orders` → `createOrder`(@RequestBody CreateOrderRequest request) → `ResponseEntity<CreateOrderResponse>`
  - `PostMapping` `/api/user/orders/preview` → `previewOrder`(@RequestBody PreviewOrderRequest request) → `ResponseEntity<OrderPreviewDTO>`
  - `PostMapping` `/api/user/orders/{id}/pay` → `payOrder`(@PathVariable Integer id, @RequestBody PayOrderRequest request) → `ResponseEntity<PayResponse>`
  - `GetMapping` `/api/user/orders/{id}/pay/status` → `getPayStatus`(@PathVariable Integer id) → `ResponseEntity<PayStatusResponse>`
  - `PutMapping` `/api/user/orders/{id}/cancel` → `cancelOrder`(@PathVariable Integer id) → `ResponseEntity<Void>`
  - `PostMapping` `/api/user/orders/{id}/refund` → `refundOrder`(@PathVariable Integer id, @RequestBody RefundOrderRequest request) → `ResponseEntity<Void>`
  - `PutMapping` `/api/user/orders/{id}/confirm` → `confirmReceive`(@PathVariable Integer id) → `ResponseEntity<Void>`
  - `DeleteMapping` `/api/user/orders/{id}` → `deleteOrder`(@PathVariable Integer id) → `ResponseEntity<Void>`
  - `PutMapping` `/api/user/orders/batch-cancel` → `batchCancelOrders`(@RequestBody BatchOperationRequest request) → `ResponseEntity<Void>`
  - `DeleteMapping` `/api/user/orders/batch-delete` → `batchDeleteOrders`(@RequestBody BatchOperationRequest request) → `ResponseEntity<Void>`
  - `GetMapping` `/api/user/services` → `getServices`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/user/addresses` → `getAddresses`() → `ResponseEntity<ApiResponse<List<AddressDTO>>>`
  - `PostMapping` `/api/user/addresses` → `addAddress`(@RequestBody Address address) → `ResponseEntity<ApiResponse<AddressDTO>>`
  - `PutMapping` `/api/user/addresses/{id}` → `updateAddress`(@PathVariable Integer id, @RequestBody Address address) → `ResponseEntity<ApiResponse<AddressDTO>>`
  - `DeleteMapping` `/api/user/addresses/{id}` → `deleteAddress`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `PutMapping` `/api/user/addresses/{id}/default` → `setDefaultAddress`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<AddressDTO>>`
  - `PostMapping` `/api/user/reviews` → `addReview`(@RequestBody Map<String, Object> request) → `ResponseEntity<ApiResponse<Review>>`
  - `GetMapping` `/api/user/reviews` → `getReviews`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<?>>`
  - `GetMapping` `/api/user/reviews/{id}` → `getReviewById`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Review>>`
  - `PutMapping` `/api/user/reviews/{id}` → `updateReview`(@PathVariable Integer id, @RequestBody Map<String, Object> request) → `ResponseEntity<ApiResponse<Review>>`
  - `DeleteMapping` `/api/user/reviews/{id}` → `deleteReview`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `GetMapping` `/api/user/favorites` → `getFavoriteMerchants`() → `ResponseEntity<ApiResponse<List<com.petshop.dto.FavoriteDTO>>>`
  - `PostMapping` `/api/user/favorites` → `addMerchantFavorite`(@RequestBody Map<String, Integer> request) → `ResponseEntity<ApiResponse<com.petshop.dto.FavoriteDTO>>`
  - `DeleteMapping` `/api/user/favorites/{id}` → `removeMerchantFavorite`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `GetMapping` `/api/user/favorites/services` → `getFavoriteServices`() → `ResponseEntity<ApiResponse<List<com.petshop.dto.FavoriteServiceDTO>>>`
  - `PostMapping` `/api/user/favorites/services` → `addServiceFavorite`(@RequestBody Map<String, Integer> request) → `ResponseEntity<ApiResponse<com.petshop.dto.FavoriteServiceDTO>>`
  - `DeleteMapping` `/api/user/favorites/services/{id}` → `removeServiceFavorite`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `PostMapping` `/api/user/favorites/products` → `addProductFavorite`(@RequestBody Map<String, Integer> request) → `ResponseEntity<ApiResponse<com.petshop.dto.FavoriteProductDTO>>`
  - `DeleteMapping` `/api/user/favorites/products/{id}` → `removeProductFavorite`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `GetMapping` `/api/user/favorites/products/{id}/check` → `checkProductFavoriteStatus`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Map<String, Boolean>>>`
  - `GetMapping` `/api/user/notifications` → `getNotifications`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<NotificationDTO>>>`
  - `PutMapping` `/api/user/notifications/{id}/read` → `markNotificationAsRead`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `PutMapping` `/api/user/notifications/read-all` → `markAllNotificationsAsRead`() → `ResponseEntity<ApiResponse<Void>>`
  - `PutMapping` `/api/user/notifications/batch-read` → `batchMarkNotificationsAsRead`(@RequestBody BatchOperationRequest request) → `ResponseEntity<ApiResponse<Void>>`
  - `DeleteMapping` `/api/user/notifications/{id}` → `deleteNotification`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `DeleteMapping` `/api/user/notifications/batch` → `batchDeleteNotifications`(@RequestBody BatchOperationRequest request) → `ResponseEntity<ApiResponse<Void>>`
  - `GetMapping` `/api/user/notifications/unread-count` → `getUnreadNotificationCount`() → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/user/queue/current` → `getCurrentQueue`(@RequestParam Integer merchantId) → `ResponseEntity<ApiResponse<CurrentQueueDTO>>`
- `controller/api/ServiceController.java`（共 6 个端点）
  - `GetMapping` `/api/services/` → `getServices`(@Parameter(description = "服务名称关键字") → `ResponseEntity<ApiResponse<PageResponse<PetService>>>`
  - `GetMapping` `/api/services/{id}` → `getServiceById`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<PetService>>`
  - `GetMapping` `/api/services/search` → `searchServices`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<PetService>>>`
  - `GetMapping` `/api/services/recommended` → `getRecommendedServices`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<PetService>>>`
  - `GetMapping` `/api/services/by-category/{categoryId}` → `getServicesByCategory`(@Parameter(description = "分类 ID", required = true) → `ResponseEntity<ApiResponse<List<PetService>>>`
  - `GetMapping` `/api/services/types` → `getServiceTypes`() → `ResponseEntity<ApiResponse<List<Map<String, String>>>>`
- `controller/api/ProductController.java`（共 5 个端点）
  - `RequestMapping` `/api/products` → `getProducts`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/products/` → `getProducts`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/products/{id}` → `getProductById`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Product>>`
  - `GetMapping` `/api/products/search` → `searchProducts`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/products/{id}/reviews` → `getProductReviews`(@PathVariable Integer id, @RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Review>>>`
- `controller/api/ProductBusinessController.java`（共 9 个端点）
  - `GetMapping` `/api/products/business/expiry/near` → `getNearExpiryProducts`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/products/business/expiry/check/{productId}` → `checkExpiry`(@PathVariable Integer productId) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/products/business/expiry/expiring-soon` → `getExpiringSoonProducts`(@RequestParam(defaultValue = "30") → `ResponseEntity<ApiResponse<List<Product>>>`
  - `PostMapping` `/api/products/business/expiry/update-status` → `updateExpiryStatus`() → `ResponseEntity<ApiResponse<String>>`
  - `GetMapping` `/api/products/business/limit/check` → `checkPurchaseLimit`(@RequestParam Integer userId, @RequestParam Integer productId, @RequestParam int quantity) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/products/business/limit/region/check` → `checkRegionRestriction`(@RequestParam Integer productId, @RequestParam String region) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/products/business/size/available` → `getAvailableSizes`(@RequestParam Integer productId) → `ResponseEntity<ApiResponse<List<String>>>`
  - `GetMapping` `/api/products/business/size/stock` → `getSizeStock`(@RequestParam Integer productId, @RequestParam String size) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `PostMapping` `/api/products/business/size/validate` → `validateSize`(@RequestParam Integer productId, @RequestParam String size, @RequestParam(required = false, defaultValue = "1") → `ResponseEntity<ApiResponse<Map<String, Object>>>`
- `controller/api/ProductRecommendationController.java`（共 9 个端点）
  - `RequestMapping` `/api/recommendations` → `getAllScenarios`() → `ResponseEntity<ApiResponse<List<ProductRecommendation>>>`
  - `GetMapping` `/api/recommendations/scenarios` → `getAllScenarios`() → `ResponseEntity<ApiResponse<List<ProductRecommendation>>>`
  - `GetMapping` `/api/recommendations/scenarios/enabled` → `getEnabledScenarios`() → `ResponseEntity<ApiResponse<List<ProductRecommendation>>>`
  - `GetMapping` `/api/recommendations/scenario/{scenario}` → `getRecommendedByScenario`(@PathVariable String scenario) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/recommendations/product/{productId}/similar` → `getSimilarProducts`(@PathVariable Integer productId) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/recommendations/product/{productId}/combination` → `getCombinationRecommendations`(@PathVariable Integer productId) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/recommendations/user/{userId}/personalized` → `getPersonalizedRecommendations`(@PathVariable Integer userId) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/recommendations/special-offers` → `getSpecialOfferRecommendations`() → `ResponseEntity<ApiResponse<List<Map<String, Object>>>>`
  - `PostMapping` `/api/recommendations/trigger` → `triggerRecommendation`(@RequestParam Integer userId, @RequestParam Integer productId, @RequestParam String action) → `ResponseEntity<ApiResponse<List<Product>>>`
- `controller/api/CartController.java`（共 6 个端点）
  - `RequestMapping` `/api/user/cart` → `getCart`() → `ResponseEntity<ApiResponse<List<Cart>>>`
  - `GetMapping` `/api/user/cart/` → `getCart`() → `ResponseEntity<ApiResponse<List<Cart>>>`
  - `PostMapping` `/api/user/cart/` → `addToCart`(@RequestBody Map<String, Object> request) → `ResponseEntity<ApiResponse<Cart>>`
  - `PutMapping` `/api/user/cart/` → `updateCart`(@RequestBody Map<String, Object> request) → `ResponseEntity<ApiResponse<Cart>>`
  - `DeleteMapping` `/api/user/cart/{id}` → `removeFromCart`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `DeleteMapping` `/api/user/cart/batch` → `batchRemoveFromCart`(@RequestBody Map<String, List<Integer>> request) → `ResponseEntity<ApiResponse<Void>>`
- `controller/api/SearchApiController.java`（共 5 个端点）
  - `GetMapping` `/api/search/suggestions` → `getSearchSuggestions`(@RequestParam String keyword) → `ResponseEntity<SearchSuggestionsDTO>`
  - `GetMapping` `/api/search/hot-keywords` → `getHotKeywords`(@RequestParam(required = false, defaultValue = "10") → `ResponseEntity<List<HotKeywordDTO>>`
  - `PostMapping` `/api/user/search-history` → `saveSearchHistory`(@RequestBody Map<String, String> request, HttpSession session) → `ResponseEntity<Void>`
  - `GetMapping` `/api/user/search-history` → `getSearchHistory`(@RequestParam(required = false, defaultValue = "10") → `ResponseEntity<List<String>>`
  - `DeleteMapping` `/api/user/search-history` → `clearSearchHistory`(HttpSession session) → `ResponseEntity<Void>`
- `controller/api/MerchantController.java`（共 7 个端点）
  - `GetMapping` `/api/merchants` → `getMerchants`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Merchant>>>`
  - `GetMapping` `/api/merchants/search` → `searchMerchants`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Merchant>>>`
  - `GetMapping` `/api/merchant/{id}` → `getMerchantById`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Merchant>>`
  - `GetMapping` `/api/merchant/{id}/services` → `getMerchantServices`(@PathVariable Integer id, @RequestParam(required = false) → `ResponseEntity<ApiResponse<List<PetService>>>`
  - `GetMapping` `/api/merchant/{id}/products` → `getMerchantProducts`(@PathVariable Integer id, @RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Product>>>`
  - `GetMapping` `/api/merchant/{id}/reviews` → `getMerchantReviews`(@PathVariable Integer id, @RequestParam(required = false) → `ResponseEntity<ApiResponse<List<Review>>>`
  - `GetMapping` `/api/merchant/{id}/available-slots` → `getAvailableSlots`(@PathVariable Integer id, @RequestParam String date) → `ResponseEntity<ApiResponse<Map<String, List<String>>>>`
- `controller/api/MerchantServiceController.java`（共 7 个端点）
  - `RequestMapping` `/api/merchant/services` → `batchUpdateStatus`(@RequestBody Map<String, Object> request, Authentication authentication) → `ApiResponse<?>`
  - `PutMapping` `/api/merchant/services/batch/status` → `batchUpdateStatus`(@RequestBody Map<String, Object> request, Authentication authentication) → `ApiResponse<?>`
  - `PutMapping` `/api/merchant/services/batch/on-shelf` → `batchOnShelf`(@RequestBody Map<String, Object> request, Authentication authentication) → `ApiResponse<?>`
  - `PutMapping` `/api/merchant/services/batch/off-shelf` → `batchOffShelf`(@RequestBody Map<String, Object> request, Authentication authentication) → `ApiResponse<?>`
  - `DeleteMapping` `/api/merchant/services/batch` → `batchDelete`(@RequestBody Map<String, Object> request, Authentication authentication) → `ApiResponse<?>`
  - `PutMapping` `/api/merchant/services/{id}/pricing` → `updatePricing`(@PathVariable Integer id, @RequestBody Map<String, Object> pricing, Authentication authentication) → `ApiResponse<?>`
  - `PutMapping` `/api/merchant/services/{id}/booking-rules` → `updateBookingRules`(@PathVariable Integer id, @RequestBody Map<String, Object> rules, Authentication authentication) → `ApiResponse<?>`
- `controller/api/PublicApiController.java`（共 12 个端点）
  - `GetMapping` `/api/public/services` → `getServices`() → `ResponseEntity<List<PetService>>`
  - `GetMapping` `/api/public/services/{id}` → `getService`(@PathVariable Integer id) → `ResponseEntity<PetService>`
  - `GetMapping` `/api/public/merchants` → `getMerchants`() → `ResponseEntity<List<Merchant>>`
  - `GetMapping` `/api/public/merchants/{id}` → `getMerchant`(@PathVariable Integer id) → `ResponseEntity<Merchant>`
  - `GetMapping` `/api/public/merchants/{id}/services` → `getMerchantServices`(@PathVariable Integer id) → `ResponseEntity<List<PetService>>`
  - `GetMapping` `/api/public/merchants/{id}/products` → `getMerchantProducts`(@PathVariable Integer id) → `ResponseEntity<List<Product>>`
  - `GetMapping` `/api/public/products/{id}` → `getProduct`(@PathVariable Integer id) → `ResponseEntity<Product>`
  - `GetMapping` `/api/public/products` → `getProducts`(@RequestParam(required = false) → `ResponseEntity<List<Product>>`
  - `GetMapping` `/api/public/categories` → `getCategories`() → `ResponseEntity<ApiResponse<List<CategoryDTO>>>`
  - `GetMapping` `/api/public/pet-types` → `getPetTypes`() → `ResponseEntity<ApiResponse<List<PetTypeDTO>>>`
  - `GetMapping` `/api/public/trade-modes` → `getTradeModes`() → `ResponseEntity<ApiResponse<List<TradeModeDTO>>>`
  - `GetMapping` `/api/public/delivery-methods` → `getDeliveryMethods`() → `ResponseEntity<ApiResponse<List<DeliveryMethodDTO>>>`
- `controller/api/PaymentController.java`（共 5 个端点）
  - `PostMapping` `/api/payment/create` → `createPayment`(@RequestBody PaymentRequest request) → `ApiResponse<PaymentResult>`
  - `GetMapping` `/api/payment/query` → `queryPayment`(@RequestParam String orderId, @RequestParam(required = false) → `ApiResponse<PaymentResult>`
  - `PostMapping` `/api/payment/refund` → `refund`(@RequestBody RefundRequest request, @RequestParam(required = false) → `ApiResponse<RefundResult>`
  - `PostMapping` `/api/payment/close` → `closePayment`(@RequestParam String orderId, @RequestParam(required = false) → `ApiResponse<Boolean>`
  - `GetMapping` `/api/payment/methods` → `getEnabledPaymentMethods`() → `ApiResponse<List<PaymentMethodInfo>>`
- `controller/api/PaymentCallbackController.java`（共 5 个端点）
  - `PostMapping` `/api/payment/callback/wechat` → `wechatCallback`(HttpServletRequest request) → `ResponseEntity<String>`
  - `PostMapping` `/api/payment/callback/alipay` → `alipayCallback`(HttpServletRequest request) → `ResponseEntity<String>`
  - `PostMapping` `/api/payment/callback/unionpay` → `unionpayCallback`(HttpServletRequest request) → `ResponseEntity<String>`
  - `PostMapping` `/api/payment/callback/applepay` → `applepayCallback`(@RequestBody String callbackData, @RequestHeader(value = "Signature", required = false) → `ResponseEntity<ApiResponse<PaymentCallback>>`
  - `PostMapping` `/api/payment/callback/googlepay` → `googlepayCallback`(@RequestBody String callbackData, @RequestHeader(value = "Signature", required = false) → `ResponseEntity<ApiResponse<PaymentCallback>>`

#### controller/mobile
- `controller/mobile/MobileOrderController.java`（共 8 个端点）
  - `PostMapping` `/api/mobile/order/create` → `createOrder`(@RequestBody CreateOrderRequest request) → `ResponseEntity<ApiResponse<CreateOrderResponse>>`
  - `GetMapping` `/api/mobile/order/list` → `getOrderList`(@RequestParam(defaultValue = "1") → `ResponseEntity<ApiResponse<PageResponse<OrderDTO>>>`
  - `GetMapping` `/api/mobile/order/{orderNo}` → `getOrderDetail`(@PathVariable String orderNo) → `ResponseEntity<ApiResponse<OrderDTO>>`
  - `PostMapping` `/api/mobile/order/pay` → `payOrder`(@RequestBody Map<String, String> request) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `PostMapping` `/api/mobile/order/cancel` → `cancelOrder`(@RequestBody Map<String, String> request) → `ResponseEntity<ApiResponse<Void>>`
  - `PostMapping` `/api/mobile/order/refund` → `refundOrder`(@RequestBody Map<String, String> request) → `ResponseEntity<ApiResponse<Void>>`
  - `PostMapping` `/api/mobile/order/confirm` → `confirmOrder`(@RequestBody Map<String, String> request) → `ResponseEntity<ApiResponse<Void>>`
  - `PostMapping` `/api/mobile/order/review` → `reviewOrder`(@RequestBody Map<String, Object> request) → `ResponseEntity<ApiResponse<Void>>`
- `controller/mobile/MobileUserController.java`（共 16 个端点）
  - `RequestMapping` `/api/mobile/user` → `getProfile`() → `ResponseEntity<ApiResponse<UserDTO>>`
  - `GetMapping` `/api/mobile/user/profile` → `getProfile`() → `ResponseEntity<ApiResponse<UserDTO>>`
  - `PutMapping` `/api/mobile/user/profile` → `updateProfile`(@RequestBody UserDTO userDTO) → `ResponseEntity<ApiResponse<UserDTO>>`
  - `PostMapping` `/api/mobile/user/upload-avatar` → `uploadAvatar`(@RequestParam("file") → `ResponseEntity<ApiResponse<Map<String, String>>>`
  - `GetMapping` `/api/mobile/user/pets` → `getPets`() → `ResponseEntity<ApiResponse<List<PetDTO>>>`
  - `PostMapping` `/api/mobile/user/pets` → `addPet`(@RequestBody PetDTO petDTO) → `ResponseEntity<ApiResponse<PetDTO>>`
  - `PutMapping` `/api/mobile/user/pets/{id}` → `updatePet`(@PathVariable Long id, @RequestBody PetDTO petDTO) → `ResponseEntity<ApiResponse<PetDTO>>`
  - `DeleteMapping` `/api/mobile/user/pets/{id}` → `deletePet`(@PathVariable Long id) → `ResponseEntity<ApiResponse<Void>>`
  - `GetMapping` `/api/mobile/user/addresses` → `getAddresses`() → `ResponseEntity<ApiResponse<List<AddressDTO>>>`
  - `PostMapping` `/api/mobile/user/addresses` → `addAddress`(@RequestBody AddressDTO addressDTO) → `ResponseEntity<ApiResponse<AddressDTO>>`
  - `PutMapping` `/api/mobile/user/addresses/{id}` → `updateAddress`(@PathVariable Long id, @RequestBody AddressDTO addressDTO) → `ResponseEntity<ApiResponse<AddressDTO>>`
  - `DeleteMapping` `/api/mobile/user/addresses/{id}` → `deleteAddress`(@PathVariable Long id) → `ResponseEntity<ApiResponse<Void>>`
  - `PostMapping` `/api/mobile/user/addresses/set-default` → `setDefaultAddress`(@RequestBody Map<String, Long> request) → `ResponseEntity<ApiResponse<Void>>`
  - `GetMapping` `/api/mobile/user/favorites` → `getFavorites`() → `ResponseEntity<ApiResponse<List<FavoriteDTO>>>`
  - `PostMapping` `/api/mobile/user/favorites` → `addFavorite`(@RequestBody Map<String, Long> request) → `ResponseEntity<ApiResponse<Void>>`
  - `DeleteMapping` `/api/mobile/user/favorites` → `removeFavorite`(@RequestBody Map<String, Long> request) → `ResponseEntity<ApiResponse<Void>>`
- `controller/mobile/MobileServiceController.java`（共 4 个端点）
  - `GetMapping` `/api/mobile/service/list` → `getServiceList`(@RequestParam(defaultValue = "1") → `ResponseEntity<ApiResponse<PageResponse<PetServiceDTO>>>`
  - `GetMapping` `/api/mobile/service/{id}` → `getServiceDetail`(@PathVariable Long id) → `ResponseEntity<ApiResponse<PetServiceDTO>>`
  - `GetMapping` `/api/mobile/service/categories` → `getCategories`() → `ResponseEntity<ApiResponse<List<CategoryDTO>>>`
  - `GetMapping` `/api/mobile/service/recommend` → `getRecommendServices`() → `ResponseEntity<ApiResponse<List<PetServiceDTO>>>`
- `controller/mobile/MobileAppointmentController.java`（共 5 个端点）
  - `PostMapping` `/api/mobile/appointment/create` → `createAppointment`(@RequestBody CreateAppointmentRequest request) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/mobile/appointment/list` → `getAppointmentList`(@RequestParam(defaultValue = "1") → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/mobile/appointment/{id}` → `getAppointmentDetail`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `PostMapping` `/api/mobile/appointment/cancel` → `cancelAppointment`(@RequestBody Map<String, Object> request) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `PutMapping` `/api/mobile/appointment/{id}` → `updateAppointment`(@PathVariable Integer id, @RequestBody AppointmentDTO appointmentDTO) → `ResponseEntity<ApiResponse<AppointmentDTO>>`

### 1.2 内部业务方法与 Mapper（按类列出完整方法名）

#### 核心 Service（真实业务实现）
- `service/UserService.java`（25 个）：`register(User)->User`；`login(String,String)->User`[stub]；`findByEmail(String)->User`；`findById(Integer)->User`；`findAll()->List<User>`；`findAll(Pageable)->Page<User>`；`update(User)->User`；`delete(Integer)->void`；`getCurrentUser()->UserDTO`；`updateCurrentUser(UserDTO)->UserDTO`；`findByPhone(String)->User`[stub]；`findByUsername(String)->User`[stub]；`uploadAvatar(MultipartFile)->String`；`getPets()->List<PetDTO>`[stub]；`addPet(PetDTO)->PetDTO`；`updatePet(Long,PetDTO)->PetDTO`；`deletePet(Long)->void`[stub]；`getAddresses()->List<AddressDTO>`[stub]；`addAddress(AddressDTO)->AddressDTO`；`updateAddress(Long,AddressDTO)->AddressDTO`；`deleteAddress(Long)->void`[stub]；`setDefaultAddress(Long)->void`[stub]；`getFavorites()->List<FavoriteDTO>`[stub]；`addFavorite(Long)->void`[stub]；`removeFavorite(Long)->void`[stub]。私有 `convertToDTO` 等见源码。
- `service/PetService.java`（5 个）：`create(Pet)->Pet`；`findById(Integer)->Pet`；`findByUserId(Integer)->List<Pet>`；`update(Pet)->Pet`；`delete(Integer)->void`。
- `service/ProductOrderService.java`（31 个）：`findById(Integer)->ProductOrder`；`getById(Integer)->ProductOrder`；`findByIdWithMerchant(Integer)->ProductOrder`；`findByMerchantId(Integer)->List<ProductOrder>`；`findByUserId(Integer)->List<ProductOrder>`；`findByMerchantIdAndStatus(Integer,String)->List<ProductOrder>`；`update(ProductOrder)->ProductOrder`；`updateProductOrder(ProductOrder)->void`；`updateById(ProductOrder)->void`；`getOrdersAutoConfirmReceipt(LocalDateTime)->List<OrderUnified>`；`create(ProductOrder)->ProductOrder`；`getUserOrders(Integer,String,String,LocalDateTime,LocalDateTime,Integer,Integer)->PageResponse<OrderDTO>`；`getOrderDetail(Integer,Integer)->OrderDTO`；`createOrder(Integer,CreateOrderRequest)->CreateOrderResponse`；`previewOrder(Integer,PreviewOrderRequest)->OrderPreviewDTO`；`payOrder(Integer,Integer,String)->PayResponse`；`getPayStatus(Integer,Integer)->PayStatusResponse`；`cancelOrder(Integer,Integer)->void`；`refundOrder(Integer,Integer,String)->void`；`confirmReceive(Integer,Integer)->void`；`deleteOrder(Integer,Integer)->void`；`batchCancel(List<Integer>,Integer)->void`；`batchDelete(List<Integer>,Integer)->void`；`verifyOrder(Integer,String)->ProductOrder`；`getVerificationStatus(Integer)->Map<String,Object>`；`getOrdersByCategory(Integer,Integer,String,Integer,Integer)->PageResponse<OrderDTO>`；`getOrdersByTradeMode(Integer,String,String,Integer,Integer)->PageResponse<OrderDTO>`；`getOrdersByDeliveryMethod(Integer,String,String,Integer,Integer)->PageResponse<OrderDTO>`；`getOrdersByVerificationStatus(Integer,String,Integer,Integer)->PageResponse<OrderDTO>`；`getMerchantOrdersWithFilters(Integer,String,String,Integer,String,String,...)->PageResponse<OrderDTO>`；`getOrderDetailWithNewFields(Integer,Integer)->OrderDTO`。
- `service/AddressService.java`（9 个）：`create(Address)->AddressDTO`；`findById(Integer)->AddressDTO`；`findByIdEntity(Integer)->Address`；`findByUserId(Integer)->List<AddressDTO>`；`update(Address)->AddressDTO`；`delete(Integer)->void`；`clearDefaultByUserId(Integer)->void`；`setDefault(Integer,Integer)->AddressDTO`[stub]；`toEntity(AddressDTO,User)->Address`。私有 `toDTO`。
- `service/ReviewService.java`（27 个）：`create(Review)->Review`；`findById(Integer)->Review`；`findByMerchantId(Integer)->List<Review>`；`findByUserId(Integer)->List<Review>`；`findByUserId(Integer,Page<Review>)->Page<Review>`；`findByAppointmentId(Integer)->Review`；`findByUserIdWithPaging(Integer,Integer,int,int)->Page<ReviewDTO>`；`findByUserIdWithPagingAndRating(Integer,Integer,int,int)->Page<ReviewDTO>`；`findByServiceId(Integer)->List<Review>`；`findByMerchantId(Integer,Page<Review>)->Page<Review>`；`searchReviews(Integer,Integer,String,Page<Review>)->Page<Review>`；`getRecentReviews(Integer,int)->List<Review>`；`replyToReview(Integer,String)->Review`[stub]；`update(Review)->Review`；`delete(Integer)->void`；`getAverageRating(Integer)->Double`；`getRatingDistribution(Integer)->Map<Integer,Long>`；`getReviewStatistics(Integer)->Map<String,Object>`；`getReviewsWithPaging(Integer,Integer,String,int,int,String,String)->Page<Review>`；`auditReview(Integer,String,String)->Review`[stub]；`batchUpdateStatus(List<Integer>,String)->int`；`batchDelete(List<Integer>)->int`；`getAllReviews(int,int)->Page<Review>`；`searchAdminReviews(Integer,String,Integer,String,int,int)->Page<Review>`；`getPendingReviews(String,int,int)->Page<Review>`；`findAll()->List<Review>`；`asyncUpdateReviewStats(Integer)->CompletableFuture<Void>`。
- `service/FavoriteService.java`（10 个）：`getFavoriteMerchants(Integer)->List<FavoriteDTO>`；`getFavoriteServices(Integer)->List<FavoriteServiceDTO>`；`getFavoriteProducts(Integer)->List<FavoriteProductDTO>`；`addMerchantFavorite(Integer,Integer)->FavoriteDTO`；`addServiceFavorite(Integer,Integer)->FavoriteServiceDTO`；`addProductFavorite(Integer,Integer)->FavoriteProductDTO`；`removeMerchantFavorite(Integer,Integer)->void`；`removeServiceFavorite(Integer,Integer)->void`；`removeProductFavorite(Integer,Integer)->void`；`isProductFavorited(Integer,Integer)->boolean`。
- `service/SearchService.java`（5 个）：`getSearchSuggestions(String)->SearchSuggestionsDTO`；`getHotKeywords(Integer)->List<HotKeywordDTO>`；`saveSearchHistory(Integer,String)->void`；`getSearchHistory(Integer,Integer)->List<String>`；`clearSearchHistory(Integer)->void`。
- `service/AppointmentService.java`（26 个，直接读源码 `service/AppointmentService.java:58-975`）：`getOrdersAutoReleaseFunds(LocalDateTime)->List<OrderUnified>`；`createAppointmentWithTimeSlot(Integer,Integer,Integer,Integer,String)->Appointment`；`createAppointmentWithTimeSlot(Integer,Integer,Integer,Integer,String,String,Map<...>,Double,String,String)->Appointment`；`payAppointment(Integer,Integer,String)->Map<String,Object>`；`cancelAppointment(Integer,Integer,String)->Map<String,Object>`；`expireUnpaidAppointments()->void`；`getAppointmentDetail(Integer,Integer)->Map<String,Object>`；`getUserAppointments(Integer,String,int,int)->Map<String,Object>`；`getMerchantAppointments(Integer,String,LocalDate,...)->Map<String,Object>`；`checkIn(Integer,Integer)->Map<String,Object>`；`markNoShowForMissedAppointments()->void`；`create(Appointment)->Appointment`；`findById(Integer)->Appointment`；`findByIdWithRelations(Integer)->Appointment`；`findByUserId(Integer)->List<Appointment>`；`findByMerchantId(Integer)->List<Appointment>`；`update(Appointment)->Appointment`；`delete(Integer)->void`；`findPurchasedServices(Integer,String,String,int,int)->Map<String,Object>`；`createAppointment(User,PetService,Pet,...)->Appointment`；`findByUserIdWithFilters(Integer,String,String,...)->Map<String,Object>`；`findByIdAndUserId(Integer,Integer)->AppointmentDTO`；`getAppointmentStats(Integer)->Map<String,Long>`；`validateServiceRequirements(Integer,Map<String,Object>)->boolean`；`calculateServicePrice(Integer,Map<String,Object>)->BigDecimal`；`checkBoardingCapacity(Integer,LocalDateTime,LocalDateTime)->boolean`；`validateAndCreateAppointment(Integer,Integer,...)->Map<String,Object>`；`findAll()->List<Appointment>`；`updateAppointment(Appointment)->void`。
- `service/UserHomeService.java`（2 个）：`getHomeStats(Integer)->HomeStatsDTO`；`getRecentActivities(Integer,int)->List<ActivityDTO>`。
- `service/PetServiceService.java`（19 个）：`create(PetService)->PetService`；`findById(Integer)->PetService`；`findByIdWithMerchant(Integer)->PetService`；`findByMerchantId(Integer)->List<PetService>`；`findAll()->List<PetService>`；`findAll(Pageable)->Page<PetService>`；`update(PetService)->PetService`；`delete(Integer)->void`；`batchUpdateStatus(List<Integer>,String)->int`；`batchOnShelf(List<Integer>)->int`；`batchOffShelf(List<Integer>)->int`；`findByType(String)->List<PetService>`；`searchByKeyword(String)->List<PetService>`；`findRecommended()->List<PetService>`；`searchServices(...)->Page<PetService>`（2 个重载）；`getRecommendedServices()->List<PetService>`；`convertToDTO(PetService)->ServiceDTO`[stub]；`convertToDTOList(List<PetService>)->List<ServiceDTO>`。
- `service/OrderValidationService.java`（4 个）：`isValid(...)->boolean`；`getErrorMessage(...)->String`；`success(...)->ValidationResult`；`failure(...)->ValidationResult`。
- `integration/payment/PaymentService.java`（7 个）：`createPayment(PaymentRequest)->PaymentResult`；`queryPayment(String,String,PaymentMethod)->PaymentResult`；`refund(RefundRequest,PaymentMethod)->RefundResult`；`handleCallback(PaymentMethod,String,String)->PaymentCallback`；`closePayment(String,String,PaymentMethod)->boolean`；`createPaymentWithRetry(PaymentRequest,int)->PaymentResult`；`getEnabledPaymentMethods()->List<PaymentMethod>`。另有 `integration/payment/PaymentCallbackHandler.java`：`handleCallback(PaymentCallback)->void`、`processCallback(String,String,Map)->boolean`、`isCallbackProcessed(String)->boolean`、`clearExpiredCallbacks()->void`（直接读源码）。

#### 核心 Service 接口与实现（大量为空壳）
- 接口（0 方法，方法定义在 impl）：`service/ProductService.java`、`service/OrderService.java`、`service/CartService.java`、`service/ProductReviewService.java`、`service/ProductSizeService.java`、`service/ProductExpiryService.java`、`service/PurchaseLimitService.java`、`service/ProductRecommendationService.java`、`service/ServiceService.java`、`service/OrderUnifiedService.java`。
- `service/impl/ProductServiceImpl.java`（37 个，34 stub）：`getProductById(Long)`；`reduceStock(Long,int)`；`create(Product)`；`findById(Integer)`；`findByIdWithMerchant(Integer)`；`findByMerchantId(Integer)`；`findByMerchantId(Integer,Pageable)`；`findByMerchantIdAndStatus(Integer,String)`；`findByMerchantIdAndStatus(Integer,String,Pageable)`；`findByMerchantIdAndCategory(Integer,String)`；`findByMerchantIdAndCategory(Integer,String,Pageable)`；`findByStatus(String)`；`findByStatus(String,Pageable)`；`findAll()`；`findAll(Pageable)`；`searchProducts(Integer,String,String,String,Pageable)`；`searchAllProducts(String,String,String,Pageable)`；`update(Product)`；`delete(Integer)`；`batchDelete(List<Integer>)`；`batchUpdateStatus(List<Integer>,String)`；`findLowStockProducts(Integer)`；`findAllLowStockProducts()`；`updateStock(Integer,Integer)`；`setStock(Integer,Integer)`；`countByMerchantId(Integer)`；`countByMerchantIdAndStatus(Integer,String)`；`countLowStockProducts(Integer)`；`enableProduct(Integer)`；`disableProduct(Integer)`；`findAllByOrderByCreatedAtDesc(Pageable)`；`adminSearchProducts(...)`（2 个重载）；`searchProducts(String,...)`（2 个重载）；`findByMerchantIdAndPetType(Integer,String,Pageable)`；`searchProductsWithFilters(...)`。仅 3 个 `count*` 非 stub。
- `service/impl/CartServiceImpl.java`（8 个，8 stub）：`getCartByUser(User)`；`addToCart(User,Product,Integer,Integer,String)`；`updateCartItem(User,Integer,Integer)`；`removeFromCart(User,Integer)`；`batchRemoveFromCart(User,List<Integer>)`；`clearCart(User)`；`validateCartItems(User)`；`isMixedCart(List<Cart>)`。
- `service/impl/OrderServiceImpl.java`（15 个，15 stub）：`getOrderList(Pageable,Long,String)`；`getOrderById(Long)`；`getOrderByOrderNo(String)`；`createOrder(OrderDTO)`；`createOrder(CreateOrderRequest)`；`updateOrder(Long,OrderDTO)`；`cancelOrder(Long,String)`；`cancelOrder(String,String)`；`updateOrderStatus(Long,String)`；`getUserOrders(Long)`；`getMerchantOrders(Long)`；`payOrder(String,String)`；`refundOrder(String,String)`；`confirmOrder(String)`；`reviewOrder(String,Integer,String)`。
- `service/impl/ServiceServiceImpl.java`（10 个，10 stub）：`getServiceList(Pageable,Long,String)`；`getServiceById(Long)`；`getServicesByCategory(Long)`；`getHotServices(int)`；`createService(PetServiceDTO)`；`updateService(Long,PetServiceDTO)`；`deleteService(Long)`；`updateServiceStatus(Long,String)`；`getServiceCategories()`；`getRecommendServices()`。
- `service/impl/ProductReviewServiceImpl.java`（10 个，9 stub）：`getMerchantReviews(...)`；`getReviewById(Integer)`；`replyReview(Integer,Integer,String)`；`explainReview(Integer,Integer,String)`；`auditReview(Integer,String,String,Integer)`；`deleteReview(Integer,Integer)`；`getReviewStatistics(Integer)`；`getRatingDistribution(Integer)`；`getReviewTrend(Integer,String,String)`；`markAsFlagged(Integer,String)`。
- `service/impl/ProductExpiryServiceImpl.java`（6 个，6 stub）：`checkAndUpdateNearExpiry`；`getNearExpiryProducts`；`getAllNearExpiryProducts`；`isExpired`；`getExpiringSoonProducts`；`batchUpdateNearExpiryStatus`。
- `service/impl/ProductSizeServiceImpl.java`（7 个，7 stub）：`parseSizeOptions`；`validateSizeSelection`；`getSizeStock`；`isSizeStockSufficient`；`getAvailableSizes`；`reduceSizeStock`；`generateStandardSizeConfig`。
- `service/impl/PurchaseLimitServiceImpl.java`（6 个，6 stub）：`checkPurchaseLimit`；`getUserPurchasedQuantity`；`getUserProductOrders`；`getAvailableQuantity`；`checkRegionRestriction`；`getRestrictedRegions`。
- `service/impl/ProductRecommendationServiceImpl.java`（9 个，9 stub）：`getAllScenarios`；`getRecommendedProductsByScenario`；`getRecommendationByScenario`；`getEnabledScenarios`；`triggerRecommendation`；`getCombinationRecommendations`；`getSimilarProducts`；`getPersonalizedRecommendations`；`getSpecialOfferRecommendations`。
- **空文件（0 行、0 方法）**：`service/impl/AddressServiceImpl.java`、`ReviewServiceImpl.java`、`FavoriteServiceImpl.java`、`PetServiceImpl.java`、`UserServiceImpl.java`、`ProductOrderServiceImpl.java`、`AppointmentServiceImpl.java`、`SearchServiceImpl.java`、`UserHomeServiceImpl.java`。

#### Mapper 接口与 XML
- `mapper/UserMapper.java`（3 个自定义）：`selectByEmail(String)->User`（`SELECT * FROM user WHERE email = #{email}`）；`selectByPhone(String)->User`；`selectByUsername(String)->User`；其余继承 MyBatis-Plus `BaseMapper<User>`。
- `mapper/PetMapper.java`：仅继承 `BaseMapper<Pet>`，无自定义方法。
- `mapper/ProductMapper.java`：`selectByIdWithMerchant(Integer)->Product`（XML `resources/mapper/ProductMapper.xml:34-50`：`SELECT p.*, m.id as merchant_id, m.name as merchant_name, ... FROM product p LEFT JOIN merchant m ON p.merchant_id = m.id WHERE p.id = #{id}`，含 `ProductWithMerchantMap` 映射 11 个 merchant 字段）。
- `mapper/ProductOrderMapper.java`：`selectByIdWithMerchant(Integer)->ProductOrder`（XML `resources/mapper/ProductOrderMapper.xml:41-57`：`SELECT po.*, m.* FROM product_order po LEFT JOIN merchant m ON po.merchant_id = m.id WHERE po.id = #{id}`，含 17 个 `ProductOrder` 字段 + `merchant` association）。
- `mapper/CartMapper.java`：仅继承 `BaseMapper<Cart>`。
- `mapper/ReviewMapper.java`（5 个自定义）：`getAverageRatingByMerchantId(Integer)->Double`（`SELECT AVG(rating) FROM review WHERE merchant_id = #{merchantId}`）；`getAverageRating()->Double`；`getRatingDistributionByMerchantId(Integer)->List<Map<String,Object>>`；`selectByIds(List<Integer>)->List<Review>`（`<foreach>` IN 查询）；`countByMerchantId(Integer)->Long`。
- `mapper/AddressMapper.java`：`clearDefaultByUserId(Integer)->int`（`UPDATE address SET is_default = false WHERE user_id = #{userId}`）。
- `mapper/FavoriteMapper.java`：仅继承 `BaseMapper<Favorite>`。

**Java 方法总数（本模块范围）**：185 个端点 + 约 256 个 Service 方法 + 14 个 Mapper 自定义方法 ≈ **455 项**。

---

## 2. 对应 Go 实现

Go 核心路由集中在 `internal/api/router.go:2608-3283`（core 段，共 **662 条 coreHandler 路由**，其中 572 条指向 `coreHandler.Handle`），另外 `coreHandler` 的显式资源 handler 共 27 个函数（`internal/api/handler/core_handler.go`）；`internal/service/core_service.go`（118 行，21 个业务方法）；`internal/repository/core_repository.go`（155 行，19 个方法）；`internal/model/core.go`（4 个模型：`Pet`/`Product`/`Order`/`Appointment`，表名 `pet`/`product`/`product_order`/`appointment`）。

| Java 领域 / 方法 | Go 实现（文件:行号） |
|---|---|
| `PetService.create/findById/findByUserId/update/delete`；`UserApiController` 宠物 5 端点；`UserController.addPet`；`MobileUserController` 宠物 4 端点 | `core_handler.go:285-299,377-457`（`ListPets/GetPet/CreatePet/UpdatePet/DeletePet`/`handlePet`）；`core_service.go:23-46`；`core_repository.go:46-71`；路由 `router.go:2632-2634,3151-3155,3268-3271` |
| `ProductController` 3 端点、`ProductServiceImpl` 37 方法、`ProductMapper.selectByIdWithMerchant` | `core_handler.go:300-314,459-539`（`ListProducts/GetProduct/CreateProduct/UpdateProduct/DeleteProduct`/`handleProduct`）；`core_service.go:49-72`；`core_repository.go:73-98`；`model/core.go:21-34`；路由 `router.go:2663-2671,2799-2800,2962-2968` |
| `ProductOrderService.createOrder/getUserOrders/payOrder/cancelOrder/refundOrder/...`；`UserApiController` 订单 12 端点；`MobileOrderController` 8 端点 | `core_handler.go:315-329,541-627`（`ListOrders/GetOrder/CreateOrder/UpdateOrder/DeleteOrder`/`handleOrder`）→ **仅通用 CRUD**；`core_service.go:75-98`；`core_repository.go:100-128`；`model/core.go:36-50`；订单状态操作路由 `router.go:3165-3176` 指向 `coreHandler.UserOrderAction` → `core_handler.go:370-372` 501 `"订单状态操作接口尚未迁移（MIG-0060）"`；`router.go:2656-2657` 指向 `ListOrders`/`UpdateOrder` |
| `AppointmentService` 29 方法；`UserApiController` 预约 8 端点；`MobileAppointmentController` 5 端点；`UserController` 预约 3 端点 | `core_handler.go:330-341,629-704`（`ListAppointments/GetAppointment/CreateAppointment/UpdateAppointment`/`handleAppointment`）；`core_service.go:101-118`；`core_repository.go:130-155`；`model/core.go:52-65`；预约状态操作路由 `router.go:3159-3164,2652-2653` 指向 `coreHandler.AppointmentAction` → `core_handler.go:373-375` 501 |
| `CartController` 6 端点、`CartServiceImpl` 8 方法 | **无**（`router.go` 中无 `/api/user/cart` 的专用 handler；501 或 404） |
| `FavoriteService` 10 方法、`UserApiController` 收藏 9 端点、`MobileUserController` 收藏 3 端点 | **无真实实现**：`core_handler.go:358-360 ProductEngagement` 返回 501（仅 `router.go:3194-3196` 三条 `/api/user/favorites/products*`）；其余收藏路由无 |
| `ReviewService` 27 方法、`ProductReviewServiceImpl` 10 方法、评价端点 | **无**：`core_handler.go:358-360 ProductEngagement` 501（`/api/products/:id/reviews` `router.go:2802`）；`/api/user/reviews*` 无真实 handler |
| `AddressService` 9 方法、地址端点 | **无**（`router.go` 中 `/api/user/addresses*` 无真实 handler） |
| `SearchService` 5 方法、`SearchApiController` 5 端点、`ProductController.searchProducts` | **无**：`core_handler.go:358-360 ProductEngagement` 501（`/api/products/search` `router.go:2801`）；`/api/search/*` 无真实 handler |
| `ProductBusinessController` 9 端点、`ProductExpiryServiceImpl`/`ProductSizeServiceImpl`/`PurchaseLimitServiceImpl` | **无**：`core_handler.go:355-357 ProductBusiness` 501（9 条路由 `router.go:2790-2798`） |
| `ProductRecommendationController` 9 端点、`ProductRecommendationServiceImpl` | **无**（仅 `router.go` 中 501/404） |
| `PaymentController` 5 端点、`PaymentCallbackController` 5 端点、`PaymentService`/`PaymentCallbackHandler` | **无**（`router.go` 未见 `/api/payment` 或 `/api/payment/callback` 路由批量注册，见第 4 节） |
| `OrderExceptionController` 5 端点 | **无**（异常模块另有 `internal/api/handler/exception_handler.go` 与 `internal/service/exception_service.go`，但路由前缀为 `/api/exception`，需按具体路径核对，见第 10 节待验证） |
| `UserController` 视图层 9 端点、`HomeController` 4 端点 | `router.go:2608-2618` 中 `/`、`/login`、`/register`、`/admin/login`、`/user/dashboard`、`/user/pets`、`/user/pets/add`、`/user/appointments`、`/user/appointments/book`、`/user/profile`、`/user/profile/update` 全部 → `coreHandler.Handle` → `core_handler.go:256` 501 `"接口尚未迁移（MIG-0060）"` |
| `MerchantController` / `MerchantServiceController` / `PublicApiController` / `ServiceController` / `MobileServiceController` / `MobileUserController.getProfile` 等 | 大部分 → `coreHandler.Handle` 501；`/api/merchant/:id/products` → `ListProducts`（`router.go:2713`）；`/api/mobile/user/pets*` → `coreHandler` 宠物 CRUD（`router.go:3268-3271`）；`/api/mobile/user/profile` → `coreHandler.Handle` 501（router.go 中对应行见下） |

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 宠物（Pet）：唯一真正逐方法对应的一组

1. **`PetService.create` ↔ `CoreService.CreatePet` + `CoreHandler.CreatePet`**
   - Java：`PetService.java:16-19` `petMapper.insert(pet); return pet;`；`UserApiController.addPet(@RequestBody Pet)` 直接返回 `ResponseEntity<Pet>`；无校验、无鉴权、无事务（`@Transactional` 无）。
   - Go：`core_handler.go:291-293` + `:405-415` 解析 `model.Pet` JSON → `core_service.go:26-31` 在 `s.db != nil` 时走 `db.WithTransaction` → `core_repository.go:46-48` GORM `Create(p)` 落 `pet` 表 → handler 返回 `response.Success(c, "success", pet)`（HTTP 200 envelope code 200，data 为 Pet 对象）。
   - 判定：**偏差（响应结构变化）**。Java `UserApiController.addPet` 返回裸 `Pet` 对象（HTTP 200），Go 包在 `ApiResponse{code,message,data,success}` 中；Java `MobileUserController.addPet`（`MobileUserController.java`）返回 `ApiResponse<PetDTO>` 且消息 `"添加成功"` 类，Go 统一 `"success"`。副作用一致（落 `pet` 表）、均无字段校验。
2. **`PetService.findById` ↔ `CoreService.GetPet` + `CoreHandler.GetPet`**
   - Java：`PetService.java:21-23` `petMapper.selectById(id)`，无则返回 `null`（控制器返回裸 `null`/200 或 `ResponseEntity.ok(null)`）。
   - Go：`core_handler.go:379-392` `parseID(c)` 从 `:id` 或路径末段数字解析，`id==0` 时走列表；`GetPet` 返回 nil → `response.Error(c, 404, 404, "宠物不存在")`；错误 → 500；成功 → 200 `"success"` + pet。
   - 判定：**偏差（404 语义与硬编码中文文案，Java 无 404 分支）**。另 `handlePet` 的 GET 分支用同一个 `handlePet` 处理 `ListPets` 与 `GetPet`（`core_handler.go:285-290`），完全依赖 `parseID` 的「路径末段是否为数字」启发式（`:266-272`），若 `/api/user/pets/abc` 会退化为列表。
3. **`PetService.findByUserId` ↔ `CoreService.ListPets` + `CoreHandler.ListPets`**
   - Java：`PetService.java:25-28` `new LambdaQueryWrapper<Pet>().eq(Pet::getUserId, userId)`，**无排序**；`UserApiController.getPets()` 无 userId 参数，按当前登录用户取；`MobileUserController.getPets()` 同理。
   - Go：`core_handler.go:393-404` 从 query `userId` 取过滤条件（**未提供时 userID=0，返回全表**）→ `core_repository.go:49-57` `Order("id desc").Find(&out)`（**按 id desc 排序**）。
   - 判定：**偏差（P0 越权/数据暴露 + 排序差异）**。Go 忽略 JWT 身份（不调用 `middleware.GetIdentity`），任何已登录用户传 `?userId=1` 即可读任意用户宠物；不传 `userId` 则返回全表。Java `UserApiController.getPets()` 从 `SecurityContextHolder` 获取当前用户 ID（见 `UserApiController.java` 绛部实现），无法跨用户读取。
4. **`PetService.update` ↔ `CoreService.UpdatePet` + `CoreHandler.UpdatePet`**
   - Java：`PetService.java:30-33` `petMapper.updateById(pet); return pet;`；`UserApiController.updatePet(@PathVariable Integer id, @RequestBody Pet pet)` 无存在性检查、无归属校验。
   - Go：`core_handler.go:416-442` 先 `GetPet(id)` 检查存在（不存在 → 404 `"宠物不存在"`）→ 绑定 JSON → `pet.ID=id; pet.CreatedAt=existing.CreatedAt` → `Save(p)` 事务落库 → 返回 200 `"success"` + pet。
   - 判定：**部分一致（增加存在性检查与 createdAt 保留，但同样无归属校验）**。注意 `Save` 全量覆盖：未传字段会清零（如 `Name=""`），Java `updateById` 默认忽略 null 字段。
5. **`PetService.delete` ↔ `CoreService.DeletePet` + `CoreHandler.DeletePet`**
   - Java：`PetService.java:35-37` `petMapper.deleteById(id)`（物理删除），无存在性校验。
   - Go：`core_handler.go:443-453` 事务内 `Delete(&model.Pet{}, id)`（GORM 物理删除，模型无 `DeletedAt`），无存在性校验，成功 200 `"success", nil`。
   - 判定：**一致（含无归属校验的缺口）**。

### 3.2 商品（Product）

6. **`ProductServiceImpl`（37 方法）↔ `CoreService/Repository` 商品 5 方法**
   - Java：`ProductServiceImpl.java` 34/37 方法为 `return null` / `return List.of()` 空壳（如 `getProductById`、`reduceStock`、`findByIdWithMerchant`、`searchProducts` 等，`body_len=12/17`）；仅 `countByMerchantId`、`countByMerchantIdAndStatus`、`countLowStockProducts` 有真实查询；`ProductMapper.xml:34-50` 的 `selectByIdWithMerchant` 是 LEFT JOIN merchant 的富查询，但 `ProductServiceImpl.findByIdWithMerchant` 并未调用它（`return null`）。
   - Go：`core_handler.go:459-539` + `core_service.go:49-72` + `core_repository.go:73-98` 提供真实 `CreateProduct/GetProduct/ListProducts/UpdateProduct/DeleteProduct`；`model/core.go:21-34 Product` **仅有 10 个字段**（id/merchantId/name/category/price/stock/status/description/createdAt/updatedAt），而 Java `entity/Product.java` 还有 `image`、`lowStockThreshold`、`petType`、`categoryId`、`prescriptionRequired`、`restrictedRegions`、`purchaseLimit`、`specialAttributes`、`merchant` 等；`ListProducts` 仅支持 `?merchantId=`，无关键字/状态/分类/价格区间/分页/排序（固定 `Order("id desc")`）；`GetProduct` 无 merchant LEFT JOIN。
   - 判定：**Go 比 Java 空壳实现更完整，但与 Java 实体/Mapper XML 契约偏差严重**。Go `handleProduct` GET 分支 `:468` 用 `!strings.HasSuffix(path, "s")` 区分单条与列表，依赖 `c.FullPath()` 字面量，属于脆弱启发式。
   - 副作用：Go 写 `product` 表，事务包裹（`core_service.go:52-72`）；Java 空壳无副作用。商品库存扣减/低价预警/状态切换/审核全部**无对应**。

### 3.3 订单（ProductOrder / Order）

7. **`ProductOrderService.createOrder` ↔ `CoreHandler.CreateOrder` + `CoreService.CreateOrder`**
   - Java：`ProductOrderService.java:190-393`（`@Transactional`）：校验用户存在（`"User not found"`）、地址存在且归属用户（`"Address not found"` / `"Address does not belong to user"`）、items 非空（`"Order items cannot be empty"`）；逐项查商品（`"Product not found: " + id`）、状态必须 `"enabled"`（`"Product is not available: " + name`）、库存充足（`"Insufficient stock for product: " + name`）、`BigDecimal` 计算 `totalProductPrice`；**所有商品必须同商家**（`"All products must be from the same merchant"`）；`resolveDeliveryMethod`（活体宠物/普通商品混装规则）；处方药必须上传处方图（`"处方药商品需要上传处方图片：" + name`）；地区限制（`"该商品不支持您所在地区：" + name`）；限购校验（`"购买数量超过限购限制 (限购N件): " + name`）；自提生成核销码并创建核销码记录（`:310-316,361-374`，24h 过期）；冷链 `+15.00`、大件 `+20.00`（`:325-335`）；`orderNo = "ORD" + System.currentTimeMillis()`、`status="pending"`、`freight=0`、`tradeMode` 默认 `"direct"`、`auditStatus`（有处方 `"pending"` 否则 `"approved"`）；插入 `product_order`、插入 `product_order_item`、**扣减商品库存**；返回 `CreateOrderResponse(id, orderNo)`。
   - Go：`core_handler.go:321-323` + `:575-585` 仅 `c.ShouldBindJSON(&model.Order)` → `core_service.go:78-83` 事务 → `core_repository.go:100-102` `Create(o)` 写 `product_order` 表 → 返回 `response.Success(c, "success", o)`。
   - 判定：**缺失（仅签名/表级 CRUD）**。上述**全部业务校验、BigDecimal 金额、运费/冷链/大件附加费、配送方式推导、处方/地区/限购、核销码、订单明细写入、库存扣减、订单号生成均为无**。Go `model.Order`（`model/core.go:36-50`）甚至**没有 `orderNo` 以外的业务字段**（缺 freight、paidAt、transactionId、deliveryMethod、tradeMode、prescriptionUrl、auditStatus、verificationCode 等），且 `TotalPrice` 为 `float64`（**金额精度风险**）。
8. **`ProductOrderService.getUserOrders` / `getOrderDetail` / `payOrder` / `cancelOrder` / `refundOrder` / `confirmReceive` / `deleteOrder` / `previewOrder` ↔ Go `handleOrder`**
   - Java：分页 `PageResponse<OrderDTO>`（按 `createdAt desc`，支持 status/keyword/日期区间，`ProductOrderService.java:137-175`）；详情归属校验（`"You don't have permission to view this order"`，`:177-188`）；支付仅 `pending` 可付 → `status="paid"`、`paidAt`、`transactionId="TXN"+currentTimeMillis`、`expireTime=now+30min`（`:489-516`）；取消仅 `pending/paid` 可取消且 `paid` 时 `restoreStock`（`:553-575`）；退款仅 `paid/shipped` 可退且恢复库存（`:577-597`）；确认收货仅 `shipped` → `completed`（`:599-617`）；删除仅 `completed/cancelled` 且删 `product_order_item`（`:619-639`）；`getPayStatus` 状态映射（`:518-551`）。
   - Go：`router.go:3165-3176` 中 `/api/user/orders/:id/pay`、`/cancel`、`/refund`、`/confirm`、`/preview`、`/batch-cancel`、`/batch-delete` 全部 → `coreHandler.UserOrderAction` → `core_handler.go:370-372` 返回 501 `"订单状态操作接口尚未迁移（MIG-0060）"`；`GET /api/user/orders` 与 `GET /api/user/orders/:id` → `handleOrder` 通用列表/详情（过滤 `userId`/`merchantId` query，排序 `id desc`，无分页）；`PUT /api/merchant/orders/:id/status` → `UpdateOrder`（通用 `Save` 无状态机校验）；`DELETE /api/user/orders/:id` → `DeleteOrder` 物理删除无任何状态校验。
   - 判定：**缺失 / 仅签名**。Java `@Transactional` 状态机与库存恢复完全无迁移。
9. **`OrderServiceImpl`（15 方法）**：Java 全为 `return null` 空壳（`service/impl/OrderServiceImpl.java:1-91`），Go 对应 CRUD 已覆盖部分字段但对业务无增益；判定：**Java 空壳 / Go 仅基础 CRUD**。

### 3.4 预约（Appointment）

10. **`AppointmentService.createAppointmentWithTimeSlot` ↔ `CoreHandler.CreateAppointment`**
    - Java：`AppointmentService.java:100-180` `@Transactional`：查 `UserBan` 禁止预约（`"您已被禁止预约，原因：..."`）；服务存在与 `"enabled"`（`"该服务已下架"`）；时间段存在且 `availableSlots>0`（`"该时间段已无可用名额"`）；排班存在；`timeSlotMapper.lockSlot(timeSlotId)` 乐观/条件锁，失败 → `"预约失败，该时间段名额已被抢光"`；计算 `calculateServicePrice`；`status="pending_payment"`；`appointment_time = scheduleDate + startTime`；异常时 `releaseSlot` 回滚名额。
    - Go：`core_handler.go:336-338` + `:663-673` 仅 `ShouldBindJSON(&model.Appointment)` → `CreateAppointment` 事务 `Create` 写 `appointment` 表；`model/core.go:52-65` 仅 11 个字段，无 `serviceId`、`timeSlotId`、`scheduleId`、`totalPrice`、`paidAt`、`transactionId`、`notes` 等。
    - 判定：**缺失（仅最简表级 CRUD）**。封禁、上下架、名额并发锁、价格计算、30 分钟支付超时、签到、爽约、排队、取消均**无迁移**；`router.go:3159-3164,2652-2653` 的预约状态操作全部 → `AppointmentAction` 501。

### 3.5 购物车 / 收藏 / 评价 / 地址 / 搜索 / 支付回调 / 商品业务规则 / 推荐

11. **购物车**：Java `CartController.java`（6 端点）+ `CartServiceImpl.java`（8 方法全 stub `List.of()`/`null`/`Map.of()`/`false`，含 `// TODO: implement` 行 34,39,44）→ Go **无对应**。判定：**Java 空壳 / Go 缺失**。
12. **收藏**：Java `FavoriteService.java`（10 方法，真实逻辑，含重复收藏 `"Already favorited this merchant/service/product"`、用户/目标不存在 `"User not found"`/`"Merchant not found"`/`"Service not found"`/`"Product not found"`、删除不存在 `"Favorite not found"`、`@Transactional`、按 `isNotNull(merchantId/serviceId/productId)` 分类型查询，`FavoriteService.java:46-198`）；Go `core_handler.go:358-360 ProductEngagement` 对 `/api/user/favorites/products`（`router.go:3194-3196`）返回 501 `"商品收藏/搜索/评价/统计接口尚未迁移（MIG-0060）"`，其余收藏路由无。判定：**Go 缺失**。
13. **评价**：Java `ReviewService.java`（27 方法，真实逻辑，如 `getAverageRating`、`getRatingDistribution`、`searchReviews`、`batchUpdateStatus`、`batchDelete`、`asyncUpdateReviewStats`；`replyToReview`/`auditReview` 为 stub）；`ReviewMapper.java` 5 个聚合 SQL；Go `core_handler.go:358-360 ProductEngagement` 501（`/api/products/:id/reviews` `router.go:2802`）；`ProductReviewServiceImpl`（10 方法 9 stub）无对应。判定：**Go 缺失**。
14. **地址**：Java `AddressService.java`（9 方法，真实逻辑，`setDefault` 校验归属并 `clearDefaultByUserId` + `updateById` 事务，`:55-65`；`toEntity` 默认 `isDefault=false`，`:90`）；`AddressMapper.clearDefaultByUserId`（`UPDATE address SET is_default = false WHERE user_id = #{userId}`）；Go **无地址模型/仓库/handler**。判定：**Go 缺失**。
15. **搜索**：Java `SearchService.java`（5 方法，`getSearchSuggestions` 2596 字符、`getHotKeywords` 744 字符、`saveSearchHistory` 945 字符、`getSearchHistory` 623 字符、`clearSearchHistory` 170 字符）；Go `ProductEngagement` 501（`/api/products/search` `router.go:2801`），`/api/search/*` 无。判定：**Go 缺失**。
16. **商品业务规则 / 推荐**：Java `ProductBusinessController`（9 端点）对应 3 个 ServiceImpl 全 stub；Go `ProductBusiness`（`core_handler.go:355-357`）501 `"商品业务规则接口尚未迁移（MIG-0060）"`。Java `ProductRecommendationController`（9 端点）`ProductRecommendationServiceImpl` 9 全 stub；Go 无。判定：**双方均无真实业务，Go 显式 501**。
17. **支付与回调**：Java `PaymentController`（5 端点）+ `integration/payment/PaymentService.java`（7 方法，`createPaymentWithRetry` 809 字符含重试）+ `PaymentCallbackController.java`（5 回调端点，微信返回 `{"code":"SUCCESS","message":"成功"}` / `{"code":"FAIL","message":...}`，支付宝/银联返回 `"success"`/`"fail"`，Apple/Google 返回 `ApiResponse<PaymentCallback>`；`PaymentCallbackHandler.handleCallback` 把回调记入内存 `ConcurrentHashMap processedCallbacks`，TTL 24h，`PaymentCallbackHandler.java:14-20,41-51`）；Go **无对应路由与实现**。判定：**Go 缺失**。
18. **订单异常**：Java `OrderExceptionController.java`（5 端点 `/api/exception/order/*`）；Go 无 `core` 段对应（见第 10 节待验证 `exception_handler.go` 是否覆盖）。
19. **视图层**：Java `UserController`（9 视图端点，读 `HttpSession` 取 `user` 属性并渲染 / 重定向）、`HomeController`（4 静态视图）；Go `router.go:2609-2618,2631,2638-2639` 全部 → `coreHandler.Handle` → `core_handler.go:256` 501 `"接口尚未迁移（MIG-0060）"`，或按 `hasRequiredBody[path]` 先检查 body 非空，缺 body 返回 HTTP 500 `"Required request parameter"`（`core_handler.go:248-254`，**注意状态码为 500 而非 400**）。

---

## 4. Java 有、Go 无的功能清单

| Java 功能 | Java 文件路径 | Go 现状 |
|---|---|---|
| 购物车 6 端点 + 8 方法 | `controller/api/CartController.java`、`service/CartService.java`、`service/impl/CartServiceImpl.java` | 无 |
| 收藏 12+ 端点 + `FavoriteService` 10 方法（含重复/不存在校验、按类型查询） | `controller/api/UserApiController.java`、`controller/mobile/MobileUserController.java`、`service/FavoriteService.java` | 无（3 条路由 501） |
| 评价 10+ 端点 + `ReviewService` 27 方法 + `ReviewMapper` 5 聚合 SQL + `ProductReviewServiceImpl` 10 方法 | `controller/api/UserApiController.java`、`controller/api/ProductController.java`、`service/ReviewService.java`、`mapper/ReviewMapper.java`、`service/impl/ProductReviewServiceImpl.java` | 无（1 条路由 501） |
| 地址 4 端点 + `AddressService` 9 方法 + `AddressMapper.clearDefaultByUserId` | `controller/api/UserApiController.java`、`controller/mobile/MobileUserController.java`、`service/AddressService.java`、`mapper/AddressMapper.java` | 无 |
| 搜索建议/热词/历史 5 端点 + `SearchService` 5 方法 | `controller/api/SearchApiController.java`、`service/SearchService.java` | 无（`/api/products/search` 501） |
| 商品业务规则 9 端点（有效期、限购、地区、尺码）+ 3 个 ServiceImpl | `controller/api/ProductBusinessController.java`、`service/impl/ProductExpiryServiceImpl.java`、`ProductSizeServiceImpl.java`、`PurchaseLimitServiceImpl.java` | 501（`core_handler.go:355-357`） |
| 商品推荐 9 端点 + `ProductRecommendationServiceImpl` | `controller/api/ProductRecommendationController.java`、`service/impl/ProductRecommendationServiceImpl.java` | 无 |
| 支付下单/查询/退款/关闭/支付方式 + 5 个支付回调 + `PaymentService` 7 方法 + `PaymentCallbackHandler` | `controller/api/PaymentController.java`、`controller/api/PaymentCallbackController.java`、`integration/payment/PaymentService.java`、`integration/payment/PaymentCallbackHandler.java` | 无 |
| `ProductOrderService.createOrder` 全套业务（用户/地址校验、同商家、stock、BigDecimal、处方药、地区、限购、核销码、冷链/大件附加费、订单明细、库存扣减） | `service/ProductOrderService.java:190-393` | 无（仅 `model.Order` 10 字段 CRUD） |
| 订单状态机与 `restoreStock`、支付状态映射、核销、订单筛选/统计 | `service/ProductOrderService.java:395-1030` | 无（8 条状态操作路由 501，`core_handler.go:370-372`） |
| `AppointmentService` 封禁校验、时间名额 `lockSlot/releaseSlot`、价格计算、30min 支付超时、签到、爽约、排队、取消 | `service/AppointmentService.java:94-975` | 无（7 条状态操作路由 501，`core_handler.go:373-375`） |
| `ProductMapper.selectByIdWithMerchant` / `ProductOrderMapper.selectByIdWithMerchant` 的 merchant LEFT JOIN | `resources/mapper/ProductMapper.xml:34-50`、`resources/mapper/ProductOrderMapper.xml:41-57` | 无（`core_repository.go:58-65,85-92,115-122` 均 `First(&out, id)` 单表） |
| 订单异常 5 端点 | `controller/OrderExceptionController.java` | 无（待验证 `exception_handler.go`） |
| 视图层 13 端点（`/user/*`、`/`、`/login` 等） | `controller/UserController.java`、`controller/HomeController.java` | 501（`core_handler.go:256`） |
| `MobileUserController` 的 profile/upload-avatar/addresses/favorites + `MobileOrderController` 8 端点 + `MobileServiceController` 4 端点 + `MobileAppointmentController` 5 端点 | `controller/mobile/MobileOrderController.java`、`MobileUserController.java`、`MobileServiceController.java`、`MobileAppointmentController.java` | 仅宠物 4 端点复用 `coreHandler`；其余 501/404 |
| `PublicApiController` 12 端点、`MerchantController` 7 端点、`MerchantServiceController` 7 端点、`ServiceController` 6 端点 | `controller/api/PublicApiController.java`、`MerchantController.java`、`MerchantServiceController.java`、`ServiceController.java` | 仅 `/api/merchant/:id/products` → `ListProducts`；其余 501/404 |

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

`internal/api/handler/core_handler.go` 中统一抛出 501 的 8 个函数，以及 `Handle`：

| Go 文件:行号 | 路由数量/示例 | 具体返回内容 |
|---|---|---|
| `core_handler.go:238-257 Handle` | 572 条 core 路由（如 `router.go:2609-2618` `/admin/dashboard`、`/`、`/user/profile`；`router.go:2638-2650` `/user/profile/update`、`/api/merchant/services`；`router.go:2660-2662` 商品订单状态/物流/核销） | 若 `hasRequiredGet[path]` 且无 query → HTTP 500 `{"code":500,"message":"Required request parameter","data":null,"success":false}`（`:244`）；若 `hasRequiredBody[path]` 且 body 为空/非法 → 同上（`:251`）；否则 `notImplemented(c, "接口尚未迁移（MIG-0060）")` → HTTP 501 `{"code":501,"message":"接口尚未迁移（MIG-0060）",...}`（`:256,348-350`） |
| `core_handler.go:352-354 AdoptionPet` | 8 条（`router.go:2924-2929,3063-3064`） | 501 `"领养宠物接口尚未迁移（MIG-0065）"` |
| `core_handler.go:355-357 ProductBusiness` | 9 条（`router.go:2790-2798`） | 501 `"商品业务规则接口尚未迁移（MIG-0060）"` |
| `core_handler.go:358-360 ProductEngagement` | 6 条（`router.go:2801-2802,2828,3194-3196`） | 501 `"商品收藏/搜索/评价/统计接口尚未迁移（MIG-0060）"` |
| `core_handler.go:361-363 TreatmentOrder` | 5 条（`router.go:2742-2746`） | 501 `"治疗订单接口尚未迁移（MIG-0060）"` |
| `core_handler.go:364-366 DistributionOrder` | 2 条（`router.go:3099-3100`） | 501 `"分销订单接口尚未迁移（MIG-0060）"` |
| `core_handler.go:367-369 OrderStatistics` | 1 条（`router.go:2825`） | 501 `"订单统计接口尚未迁移（MIG-0060）"` |
| `core_handler.go:370-372 UserOrderAction` | 8 条（`router.go:3168-3176`） | 501 `"订单状态操作接口尚未迁移（MIG-0060）"` |
| `core_handler.go:373-375 AppointmentAction` | 7 条（`router.go:2652-2653,3159-3164`） | 501 `"预约状态操作接口尚未迁移（MIG-0060）"` |

`core_handler.go:343-346` 注释明确承认："The Java side for these domains is Stub or has no implementation, and the Go side has no persisted business logic yet (MIG-0060 / MIG-0065). Return an explicit 501 instead of reading or writing the wrong table." 此外 `core_handler.go:454-456,536-538,624-626,701-703` 各 `default` 分支返回 `response.Success(c, "success", map[string]any{})` 空对象。

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

- Java 空壳：`service/impl/CartServiceImpl.java:17-55`（8 方法全 `List.of()`/`null`/`Map.of()`/`false`，`:34,39,44` 有 `// TODO: implement`）；`service/impl/OrderServiceImpl.java`（15 方法全 `return null`/`List.of()`，`body_len=7-17`）；`service/impl/ProductServiceImpl.java`（37 中 34 stub）；`service/impl/ServiceServiceImpl.java`（10 全 stub）；`service/impl/ProductReviewServiceImpl.java`（9/10 stub）；`service/impl/ProductExpiryServiceImpl.java`（6 全 stub）；`service/impl/ProductSizeServiceImpl.java`（7 全 stub）；`service/impl/PurchaseLimitServiceImpl.java`（6 全 stub）；`service/impl/ProductRecommendationServiceImpl.java`（9 全 stub）；`service/impl/category/ServiceCategoryServiceImpl.java`（27 全 stub）；`service/category/impl/ProductCategoryServiceImpl.java`（13 方法均 `return ApiResponse.error(...)` 类固定 33 字符实现）；**9 个 0 字节 impl 文件**（`AddressServiceImpl`、`ReviewServiceImpl`、`FavoriteServiceImpl`、`PetServiceImpl`、`UserServiceImpl`、`ProductOrderServiceImpl`、`AppointmentServiceImpl`、`SearchServiceImpl`、`UserHomeServiceImpl`）。
- Java `UserService.java:327-380`：移动端宠物/地址/收藏 11 个方法为 `return List.of()` / 原样返回入参 / 空方法体（`body_len=0,14,17`）。
- Java `ProductOrderService.java:641-657`：`batchCancel`/`batchDelete` 使用空 `catch (Exception e) {}` 吞异常。
- Go 硬编码：`core_handler.go:26-231` 硬编码 205 条 `hasRequiredBody` 路径集合（且 `hasRequiredGet` 始终为空 map，`:16,22`，即所有 GET 必填参数校验从未生效）；`:256` `"接口尚未迁移（MIG-0060）"`、`:353` `"领养宠物接口尚未迁移（MIG-0065）"`、`:244,251` HTTP 500 `"Required request parameter"`；`:387,428,475,510,551,598,639,686` 404 `"宠物不存在"`/`"商品不存在"`/`"订单不存在"`/`"预约不存在"`；`:419,446,500,527,589,616,677` 400 `"invalid id"`。
- Go 通用 CRUD 默认：`core_repository.go:55,82,112,142` 固定 `Order("id desc")`；`core_handler.go:393-398,462-467,557-568,645-656` query 参数缺失默认 `userID=0/merchantID=0` 即不过滤；`handlePet`/`handleOrder`/`handleAppointment` 的 `default` 分支返回空 map（`:455,625,702`）。
- Go `core_handler.go:259-273 parseID`：路径末段数字启发式，非 `:id` 命名参数场景有歧义；`handleProduct` `:468` `!strings.HasSuffix(path, "s")` 用路径尾字母判断单条/列表。
- Go 硬编码金额无相关代码：`internal/model/core.go:26,43` 商品/订单金额为 `float64`，无 Java `BigDecimal` 等价；无默认值/精度/负数校验。
- Go `router.go:2608` 注释 `// ---- Core module (no auth) ----` 但实际受全局 `JWTAuth` 中间件约束（`router.go:63`，`middleware/auth.go:41-54` 未将 `/api/products`、`/api/user`、`/user` 列入公开路径），注释与运行行为矛盾。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移

| Java 条件/默认值 | Java 证据 | Go 现状 |
|---|---|---|
| 下单金额 `BigDecimal` 精确计算（`price × quantity` + 冷链 `15.00` + 大件 `20.00`，`freight=0`） | `ProductOrderService.java:221,245-246,325-343` | **未迁移**：`model/core.go:43 TotalPrice float64`，仅直接持久化请求值，无计算 |
| 下单同商家校验 `"All products must be from the same merchant"` | `ProductOrderService.java:256-259` | **未迁移** |
| 商品状态必须 `"enabled"`、库存充足、扣减库存 | `ProductOrderService.java:232-241,376-389` | **未迁移**（`core_service.go:78-83` 直接 Create） |
| 地址归属用户校验 + 订单归属用户校验（`"Address does not belong to user"` / `"You don't have permission to ..."`） | `ProductOrderService.java:208-211,183-185,496-498,560-562,584-586,606-608,626-628` | **未迁移**：`core_handler.go` 从不读取 `middleware.GetIdentity`，`?userId=` 任意传；`handleOrder` 无归属校验 |
| 处方药必填处方图、审核状态 `pending/approved` | `ProductOrderService.java:281-285,318-323` | **未迁移** |
| 地区限制 `restrictedRegions` 与限购 `purchaseLimit` | `ProductOrderService.java:287-307` | **未迁移** |
| 自提核销码 + 24h 过期 + `verificationCodeService.generateCode` | `ProductOrderService.java:310-316,361-374` | **未迁移** |
| 订单号 `"ORD"+currentTimeMillis`、交易号 `"TXN"+currentTimeMillis` | `ProductOrderService.java:338,507` | **未迁移**：Go `Order.OrderNo` 为客户端传入字段，无生成逻辑 |
| 订单状态机：支付仅 `pending`、取消仅 `pending/paid`、退款仅 `paid/shipped`、确认收货仅 `shipped`、删除仅 `completed/cancelled`；`paid`/退款恢复库存 | `ProductOrderService.java:500-502,564-574,588-596,610-616,630-638` | **未迁移**（8 条路由 501；`DeleteOrder` 直接物理删除无状态判断） |
| 分页默认值与排序：`getUserOrders` `Page<>(page,pageSize)` + `orderByDesc(createdAt)`；`PageResponse` 含 `total/page/pageSize/totalPages` | `ProductOrderService.java:137-175` | **未迁移**：`core_repository.go:103-114` 返回全量 `[]model.Order`，`Order("id desc")`，无 `total`/分页结构 |
| 预约：用户封禁、服务 `"enabled"`、`timeSlotMapper.lockSlot` 并发名额锁、支付 30min 超时、默认 `status="pending_payment"` | `AppointmentService.java:103-179,182-217` | **未迁移**（仅最简 Create，无 lockSlot/超时/状态机） |
| 默认地址互斥：`clearDefaultByUserId` + `setDefault` 校验归属，`toEntity` `isDefault` 默认 `false` | `AddressService.java:55-65,90`；`AddressMapper.java:11-12` | **未迁移**（无 Address 模型/表操作） |
| 收藏唯一性（重复收藏 400）、缺失 404、按 `merchantId/serviceId/productId` 非空分类 | `FavoriteService.java:46-198` | **未迁移**（501/无路由） |
| 商品分类创建默认值：`status="enabled"`、`sort=0`、`productCount=0`；分类删除保护 `productCount>0` / 子分类非空 | 见 `03_category.md`（`CategoryService.java:18-38,91-101`、`AdminCategoryService.java:88-118,141-155`） | **未迁移**（`core_handler.go:355-357` 501） |
| 软删除 | Java 核心表未启用逻辑删除（MyBatis-Plus `deleteById` 物理删除；`PetService.java:35-37`、`AddressService.java:46-48`） | Go GORM 模型无 `DeletedAt`，`Delete(...)` 物理删除，一致 |
| 幂等/并发锁 | Java `timeSlotMapper.lockSlot`（`AppointmentService.java:135`）、`EscrowAccountMapper.xml:27-28,42-43` 条件更新防并发超扣 | Go 无并发锁/条件更新；`core_service.go` 仅用 `db.WithTransaction` 包裹单条 CRUD，无隔离级别或 `SELECT ... FOR UPDATE` |
| 错误码与文案 | Java 400/404 业务异常 + 中英文混合文案（见上） | Go 404 `"宠物不存在"`/`"商品不存在"`/`"订单不存在"`/`"预约不存在"`、400 `"invalid id"`、501 `"接口尚未迁移（MIG-0060）"`、500 `"Required request parameter"`；**缺失全部 Java 业务错误文案** |
| 公开路径 permitAll | `SecurityConfig.java:87-94` `/api/products/**`、`/api/services/**`、`/api/search/**`、`/user/**` | **未迁移**：`middleware/auth.go:41-54` 未列入，无 token → 401 |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **多个 Java 方法被合并为一个 Go Handle**：所有 Java 细粒度端点（如 `UserApiController` 58 个、`MobileOrderController` 8 个、`CartController` 6 个、`ProductBusinessController` 9 个）在 Go 中或被合并到 `coreHandler.Handle`（572 条路由共用 1 个函数，统一 501），或被合并到 8 个按领域划分的 501 函数（`AdoptionPet`、`ProductBusiness`、`ProductEngagement`、`TreatmentOrder`、`DistributionOrder`、`OrderStatistics`、`UserOrderAction`、`AppointmentAction`）。
2. **CRUD 方法跨资源合并**：`ListPets`/`GetPet` 共用 `handlePet`（`core_handler.go:285-290,377-457`）；`ListProducts`/`GetProduct` 共用 `handleProduct`；`ListOrders`/`GetOrder` 共用 `handleOrder`；`ListAppointments`/`GetAppointment` 共用 `handleAppointment`。单条与列表区分依赖 `parseID` 和路径后缀启发式（`:259-273,468`）。
3. **路径参数改动**：Java `MobileOrderController.getOrderDetail(@PathVariable String orderNo)`（按订单号查询），Go `/api/user/orders/:id` 按 `uint` ID 解析（`core_handler.go:544` `parseID`）；Java `MobileUserController` `/api/mobile/user/pets/{id}` 为 `Long`，Go 为 `uint`；Go `router.go:2633` `/user/pets/add` GET 被绑定到 `ListPets`（Java 是表单页 `addPetForm`）。
4. **响应结构变化**：Java `UserApiController.getPets()` 返回 `ApiResponse<List<Pet>>` 且 Pet 含 `image`、`breed`?（见 `entity/Pet.java`），Go 返回 `ApiResponse` 包裹 `model.Pet`（10 字段，字段名一致但缺 Java 实体多字段）；Java 订单分页 `PageResponse<OrderDTO>` 变为 Go 裸数组 `[]model.Order`；Java 商品 `Product` 含 `merchant` 关联（XML），Go 无。
5. **认证边界改变**：Java `UserApiController` 所有端点均 `.authenticated()`（`SecurityConfig.java:95`），从 `SecurityContextHolder` 获取 userId；Go 全局 JWT 认证但 handler 完全不从 JWT 取身份，改由 query `userId` 传入，造成越权面扩大（`core_handler.go:394,559,647`）。
6. **视图层重定向变 JSON**：Java `UserController`/`HomeController` 返回模板名/重定向，Go 全部 501 JSON。
7. **HTTP 状态码变化**：Java 缺必填参数通常 400，Go `core_handler.go:244,251` 对 `hasRequiredBody` 缺 body 返回 **500** `"Required request parameter"`；Java 无 501，Go 大量 501。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **大规模路由指向单一 501 函数**：572 条 `coreHandler.Handle` + 46 条 8 个专用 501 函数 = **618/662 条 core 路由（93.4%）无任何业务逻辑**，仅占路由表而无调用链下游（无 service/repository 调用）。
- **资源 handler 未区分身份**：`ListPets`、`ListProducts`、`ListOrders`、`ListAppointments` 全部由 query 参数驱动（`core_handler.go:393-399,462-481,557-569,645-657`），与 `middleware.GetIdentity(c)` 无连接，权限校验链断裂。
- **同一 handler 被复用至语义不同的路由**：`coreHandler.ListProducts` 同时服务 `/api/merchant/products`、`/api/admin/products`、`/api/products`、`/api/merchant/:id/products`（`router.go:2663,2713,2799,2962`）；`ListOrders` 同时服务 `/api/merchant/orders` 与 `/api/user/orders`（`:2656,3165`）；`ListAppointments` 同时服务 `/user/appointments`、`/api/merchant/appointments`、`/api/user/appointments`（`:2635,2651,3156`）；`CreatePet`/`UpdatePet`/`DeletePet` 同时服务 `/api/user/pets*` 与 `/api/mobile/user/pets*`（`:3151-3155,3268-3271`），但 Java 侧 UserApiController 与 MobileUserController 的 DTO/响应/业务规则不同。
- **路由与 501 函数重复覆盖**：`router.go:3158` `POST /api/user/appointments` → `CreateAppointment`（真实写库），但 `router.go:3159-3164` `/api/user/appointments/:id/pay` 等 → `AppointmentAction` 501，创建后无法继续业务流转；`router.go:3167` `POST /api/user/orders` → `CreateOrder`（真实写库），但 `:3168-3173` 预览/支付/取消/退款 → `UserOrderAction` 501，链路断裂。
- **`hasRequiredGet` 恒为空**：`core_handler.go:16,22,242-247` 定义了 GET 必填参数检查，但 `NewCoreHandler` 从未向该 map 写入任何 key，属于死代码。
- **重复 middleware**：全局 `JWTAuth`/`RoleByPath`（`router.go:63-64`）与 core 段之外各 group 重复挂载；`core` 段路由全部在全局 JWT 之下，注释 `(no auth)`（`router.go:2608`）与实际不符。
- **Java 侧空壳与 Go 侧 501 重复**：商品业务规则、推荐等 Java ServiceImpl 本身全 stub，Go 再注册路由并 501，形成"双层空实现"，无真实服务链路。
- **未接入的事件总线**：`cmd/server/main.go:123-125` `bus.Subscribe("order.completed", ...)` 无 `Publish`，与订单完成/支付成功的状态流转无关。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| `OrderExceptionController` 5 个 `/api/exception/order/*` 端点对应 Go `internal/api/handler/exception_handler.go` / `router.go:152-203` `/api/exception` 组 | 待验证 | 本轮重点核对 `core_handler.go`；`router.go:152-203` 存在 `exc`（`/api/exception`）分组及 `order := exc.Group("/order")`（`:182`），但需逐行对照 `exception_handler.go` 才能确认是否等价覆盖 `reportException/handleException/compensate/getStatistics/getMyExceptions` |
| `Java entity/Product.java`、`entity/Pet.java`、`entity/ProductOrder.java`、`entity/Appointment.java` 完整字段列表 | 待验证 | 已从 `ProductMapper.xml`/`ProductOrderMapper.xml`/`ProductOrderService.java` 明确大量字段未在 Go `internal/model/core.go` 出现；完整字段差集需逐字段比对实体源码与数据库 `db/migration/V0001__init_core_tables.sql` |
| `MobileOrderController` / `MobileUserController` / `UserApiController` 内部取当前用户 ID 的实现细节（Session vs SecurityContext vs `@RequestHeader`） | 待验证 | inventory 仅提供方法签名；已核对 `UserService.getCurrentUser()` 与 `MobileAuthController`，但未逐行读完 988 行 `UserApiController.java` 全部 58 个方法的身份获取方式 |
| `/api/payment`、`/api/user/cart`、`/api/user/addresses`、`/api/user/reviews`、`/api/search/*` 是否在 `router.go` 其他分组中存在隐藏映射 | 待验证 | 已按 `go_routes` 全量筛选 `coreHandler` 及检查 `router.go` 分组开头；需以 `grep` 全路由表复核是否有其他 handler 名称命中（如 `currencyHandler.Handle`、`promotionHandler`） |
| Java 数据库 migration（`db/migration/`）与 Go `db/migration/V0001__init_core_tables.sql` 的表结构一致性 | 待验证 | 本轮聚焦接口与业务方法对照，未逐表比对 DDL |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：本模块 Java 共约 **455** 项（185 端点 + 256 Service 方法 + 14 Mapper 自定义方法），其中 Java 自身真实实现约 **160 项**（其余约 95 个 Service 方法为 `return null`/`List.of()` 空壳，包括 Cart/Order/Product/Service/ProductReview/ProductExpiry/ProductSize/PurchaseLimit/ProductRecommendation  impl）；Go 有真实持久化逻辑的仅 **19 个** CRUD 方法（Pet 5 + Product 5 + Order 5 + Appointment 4，`core_service.go` + `core_repository.go`）对应约 **15 条**路由，其余 **618/662 条 core 路由（93.4%）返回 501**。按 Java 真实业务方法计，真实迁移率约 **12%（19/160）**；按全部 Java 项计约 **4%（19/455）**。
- **迁移状态**：**严重未迁移**。除 Pet/Product/Order/Appointment 四张表的基础 CRUD 外，核心商城业务（下单、支付、状态机、购物车、收藏、评价、地址、搜索、预约名额锁、支付回调、商品规则）全部缺失或空壳。
- **P0 缺陷清单**：
  1. `core_handler.go:370-375` + `router.go:3168-3176,3159-3164`：订单/预约状态操作全 501，创建出的订单/预约无法支付、取消、退款、确认收货，核心交易闭环断裂。
  2. `service/ProductOrderService.java:190-393`、`service/AppointmentService.java:100-180` 的下单/预约业务（同商家、库存扣减、BigDecimal 附加费、处方/地区/限购、核销码、`lockSlot` 并发名额锁）完全无对应；Go `model/core.go:36-65` 缺少关键业务字段。
  3. `core_handler.go:393-399,557-569,645-657`：ListPets/ListOrders/ListAppointments 使用客户端 query `userId`/`merchantId` 而非 JWT 身份，且不传参返回全表，存在越权读取/数据泄露（对比 `SecurityConfig.java:95` `.authenticated()` 与 Java 按当前用户取数）。
  4. 购物车、收藏、评价、地址、搜索、支付回调共 40+ Java 端点在 Go 无实现（`core_handler.go:348-375` 501），Java `FavoriteService`/`ReviewService`/`AddressService`/`SearchService`/`PaymentService` 均为真实业务逻辑。
- **P1 缺陷清单**：
  1. `core_handler.go:238-257 Handle` 的 `hasRequiredBody` 缺 body 返回 HTTP **500** `"Required request parameter"`（应为 400）；`hasRequiredGet` 恒空为死代码。
  2. `core_handler.go:259-273,468` 用路径末段数字/尾字母启发式区分单条与列表，脆弱且对非法 ID 退化为列表。
  3. `core_repository.go:55,82,112,142` 固定 `Order("id desc")`，无分页/`PageResponse` 结构；与 Java `createdAt desc` + 分页不一致。
  4. `core_handler.go:416-442,498-524,586-612,674-700` 的 Update 使用 GORM `Save` 全量覆盖，未传字段被清零；Java `updateById` 忽略 null。
  5. `internal/model/core.go:26,43` 金额 `float64` 无 `BigDecimal` 精度保证；无 `ProductMapper.xml`/`ProductOrderMapper.xml` 的 merchant LEFT JOIN 富查询。
  6. `router.go:2608` 注释 `(no auth)` 与实际全局 JWT 中间件矛盾；`middleware/auth.go:41-54` 未放行 Java `SecurityConfig.java:87-94` 的公开商品/服务/搜索/用户页面。
  7. Java 9 个 0 字节 `service/impl/*.java` 与大量 `return null` 空壳实现本身即为存量技术债，Go 侧 501 是显式暴露而非修复。
