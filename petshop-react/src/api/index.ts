import api, { axiosInstance } from './axios'
import './interceptors'

export { api, axiosInstance }
export type { WrappedAxiosResponse } from './axios'

export {
  login,
  logout,
  register,
  merchantRegister,
  adminRegister,
  getUserInfo,
  updateUserInfo,
  sendVerifyCode,
  resetPassword,
  changePassword
} from './auth'

export type {
  LoginData,
  RegisterData,
  MerchantRegisterData,
  AdminRegisterData,
  UserInfo,
  UpdateUserInfoData,
  SendVerifyCodeData,
  ResetPasswordData,
  ChangePasswordData
} from './auth'

export {
  getUserPets,
  getPetById,
  addPet,
  updatePet,
  deletePet,
  getUserAppointments,
  cancelAppointment,
  createUserAppointment,
  getServices,
  getServiceById,
  getServicesByKeyword,
  getMerchantInfoById,
  getMerchantServicesById,
  getMerchantReviewsById,
  addFavorite,
  getFavorites,
  removeFavorite,
  addServiceFavorite,
  getServiceFavorites,
  removeServiceFavorite,
  searchProducts,
  searchServices,
  getProducts,
  getProductById,
  getProductReviews,
  addProductFavorite,
  removeProductFavorite,
  checkProductFavorite,
  addToCart,
  purchaseProduct,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  addReview,
  getUserReviews,
  updateReview,
  deleteReview as deleteUserReview,
  getCart,
  updateCartItem,
  removeFromCart,
  getProductOrders,
  getMerchantList,
  getUserReviewsList,
  getHomeStats,
  getRecentActivities,
  getRecommendedServices,
  getAppointmentById,
  getAppointmentStats,
  getUserPurchasedServices,
  batchRemoveFromCart,
  getMerchantProductsById,
  getMerchantAvailableSlots,
  searchMerchants,
  checkIn,
  getQueueStatus,
  getCurrentQueue,
  getPetDetail,
  getPets,
  createPet,
  getTodayAppointment,
  getOrderDetail,
  getPaymentStatus,
  submitApplication,
  getAdoptionDetail,
  getAdoptionList,
  getAuctionDetail,
  placeBid,
  getAuctionList,
  getBreedingDetail,
  getBreedingList,
  getCheckInStatus,
  getCheckInRecords,
  getCartList,
  getInstallmentOrders,
  getInstallmentOrderDetail,
  repayInstallment,
  getInstallmentPlans,
  getHealthPackages,
  getInsuranceProducts,
  getMyInsurances,
  applyInsurance,
  getMedicalRecordDetail,
  getMedicalRecords,
  getMembershipInfo,
  getMembershipLevels,
  searchArticles,
  getHotKeywords,
  getSearchHistory
} from './user'

export type {
  Pet,
  Appointment,
  Service,
  MerchantReview,
  Favorite,
  Product,
  MerchantInfo,
  FavoriteMerchant,
  FavoriteService,
  Review,
  Address,
  CartItem,
  ProductOrder,
  OrderDetail,
  UserOrderItem,
  OrderAddress,
  OrderTimelineItem,
  MerchantListItem,
  UserReview,
  HomeStats,
  Activity,
  AppointmentDetail,
  AppointmentStats,
  UserPurchasedService,
  MerchantAvailableSlot,
  MerchantAvailableSlotsResponse,
  QueueStatus,
  CurrentQueue,
  AdoptionApplication,
  Auction,
  Breeding,
  CheckInRecord,
  InstallmentOrder,
  InstallmentPlan,
  HealthPackage,
  InsuranceProduct,
  MyInsurance,
  MedicalRecord,
  MembershipInfo as UserMembershipInfo,
  MembershipLevel as UserMembershipLevel,
  Article
} from './user'

export {
  getMerchantReviews,
  replyReview,
  deleteMerchantReview,
  getMerchantInfo,
  updateMerchantInfo,
  getMerchantServices,
  addService,
  updateService,
  deleteService as deleteMerchantService,
  getMerchantServiceById as getMerchantServiceInfoById,
  getMerchantServiceOrders,
  updateServiceOrderStatus,
  getMerchantProducts,
  addProduct,
  updateProduct,
  deleteProduct as deleteMerchantProduct,
  getMerchantProductById as getMerchantProductInfoById,
  getCategories,
  getPetTypes,
  addCategory,
  updateCategory,
  deleteCategory,
  getMerchantAppointments,
  updateAppointmentStatus,
  getMerchantProductOrders,
  updateProductOrderStatus,
  updateProductOrderLogistics,
  getMerchantRevenueStats,
  getMerchantAppointmentStats,
  getMerchantSettings,
  updateMerchantSettings,
  changePassword as changeMerchantPassword,
  bindPhone,
  bindEmail,
  sendVerifyCode as sendMerchantVerifyCode,
  getMerchantDashboard,
  getRecentOrders,
  getRecentReviews,
  getReviewStatistics,
  toggleShopStatus,
  getWaitingQueue,
  callNext,
  completeService,
  skipCustomer,
  getMerchantShopInfo,
  updateMerchantShopInfo,
  getMerchantShopStatus,
  updateMerchantShopStatus,
  getPromotions,
  getPromotionDetail,
  createPromotion,
  updatePromotion,
  deletePromotion,
  updatePromotionStatus,
  getAllServiceCategories as getAllMerchantServiceCategories,
  getServiceCategories as getMerchantServiceCategories,
  createServiceCategory,
  updateServiceCategory as updateMerchantServiceCategory,
  deleteServiceCategory as deleteMerchantServiceCategory,
  getMerchantOrders,
  getMerchantOrderDetail,
  shipOrder as shipMerchantOrder,
  getOrderStats as getMerchantOrderStats,
  getProductById as getMerchantProductById,
  getServiceById as getMerchantServiceById
} from './merchant'

export type {
  MerchantService,
  TimePeriodPrice,
  BookingRules,
  MerchantServiceOrder,
  MerchantProduct,
  MerchantCategory,
  MerchantPetType,
  MerchantAppointment,
  MerchantReviewType,
  ReviewQuery,
  ReviewListResponse,
  MerchantProfileInfo,
  MerchantSettings,
  ChangePasswordData as MerchantChangePasswordData,
  BindPhoneData,
  BindEmailData,
  DashboardStats,
  MerchantRecentOrder,
  RecentReview,
  ReviewStatistics,
  QueueItem,
  QueueResponse,
  MerchantShopInfo,
  ShopBusinessHours,
  MerchantShopStatus,
  Promotion,
  PromotionQuery,
  MerchantPaginationParams,
  PromotionListResponse,
  MerchantServiceCategory,
  OrderStats as MerchantOrderStats,
  OrderQuery as MerchantOrderQueryType,
  Appointment as MerchantAppointmentType,
  AppointmentStats as MerchantAppointmentStatsType,
  Product as MerchantProductType,
  MerchantOrder
} from './merchant'

export {
  getAdminDashboard,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  batchUpdateUserStatus,
  batchDeleteUsers,
  getUserDetailById,
  getAllMerchants,
  updateMerchantStatus,
  getMerchantDetailById,
  getPendingMerchants,
  auditMerchant,
  deleteMerchant,
  getAllServices,
  updateServiceStatus,
  batchUpdateServiceStatus,
  batchDeleteServices,
  deleteService as deleteAdminService,
  getSystemConfig,
  updateSystemConfig,
  batchUpdateProductStatus,
  batchDeleteProducts,
  getAllReviews,
  deleteReview as deleteAdminReview,
  getAllProducts,
  getAdminProducts,
  updateProductStatus,
  deleteProduct as deleteAdminProduct,
  getPendingShops,
  auditShop,
  getOperationLogs,
  deleteLog,
  clearLogs,
  getRoles,
  addRole,
  updateRole,
  deleteRole,
  getPermissions,
  getActivities,
  addActivity,
  updateActivity,
  deleteActivity,
  toggleActivityStatus,
  getTasks,
  addTask,
  updateAdminTask,
  deleteTask,
  executeTask,
  getReviewsForAudit,
  approveReview,
  markReviewViolation,
  getAllServiceCategories,
  addServiceCategory,
  updateServiceCategory,
  deleteServiceCategory as deleteAdminServiceCategory,
  updateServiceCategoryStatus,
  getAllPetTypes,
  addPetType,
  updatePetType,
  deletePetType,
  updatePetTypeStatus,
  getAllDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  updateDepartmentStatus,
  getAllCategories,
  getAdminCategoryTree,
  createCategory,
  updateAdminCategory,
  deleteAdminCategory,
  toggleCategory,
  getAllTradeModes,
  createTradeMode,
  updateTradeMode,
  deleteTradeMode,
  toggleTradeMode,
  getAllDeliveryMethods,
  createDeliveryMethod,
  updateDeliveryMethod,
  deleteDeliveryMethod,
  toggleDeliveryMethod
} from './admin'

export type {
  DashboardData,
  User,
  Merchant,
  AdminService,
  Review as AdminReview,
  AdminProduct,
  RecentOrder,
  RecentAppointment,
  UserReview as AdminUserReview,
  UserDetail,
  MerchantDetail,
  PaginationParams,
  SystemConfig,
  Shop,
  OperationLog,
  Role,
  Permission,
  Activity as AdminActivity,
  AdminTask,
  ServiceCategory,
  PetType,
  Department,
  Category,
  TradeMode,
  DeliveryMethod
} from './admin'

export {
  getAvailableSlots,
  createAppointment,
  payAppointment,
  getAppointmentPayStatus
} from './appointment'

export type {
  TimeSlot,
  AvailableSlotsResponse,
  CreateAppointmentData,
  CreateAppointmentResponse,
  PayAppointmentResponse,
  AppointmentPayStatus
} from './appointment'

export {
  getProductCategories,
  getProductCategoryTree,
  addProductCategory,
  updateProductCategory,
  deleteProductCategory,
  updateProductCategoryStatus
} from './product'

export type {
  ProductCategory,
  ProductQuery,
  ProductListResponse
} from './product'

export {
  getOrders,
  getOrderById,
  cancelOrder,
  refundOrder,
  confirmReceiveOrder,
  deleteOrder,
  batchCancelOrders,
  batchDeleteOrders,
  payOrder,
  getPayStatus,
  previewOrder,
  createOrder,
  getMerchantOrders as getMerchantOrderList,
  getMerchantOrderDetail as getMerchantOrderDetailInfo,
  shipOrder,
  getOrderStats
} from './order'

export type {
  OrderQuery,
  OrderListResponse,
  PayStatusResponse,
  OrderPreview,
  MerchantOrderQuery as MerchantOrderQueryInfo,
  MerchantOrder as MerchantOrderInfo,
  OrderItem,
  ShippingAddress,
  OrderStats
} from './order'

export { paymentApi } from './payment'

export type {
  PaymentMethod,
  PaymentType,
  PaymentRequest,
  PaymentResult,
  RefundRequest,
  RefundResult,
  PaymentCallback
} from './payment'

// ==================== 新增迁移的 API 模块 ====================

// Tracking - 用户行为追踪
export {
  sendTrackingEvent,
  sendTrackingEvents,
  queryTrackingEvents,
  getTrackingStats
} from './tracking'

export type {
  TrackingEvent,
  TrackingEventQuery,
  TrackingStatsQuery,
  TrackingEventListResponse,
  TrackingStats
} from './tracking'

// Logistics - 物流查询
export {
  getLogisticsProviders,
  createLogisticsOrder,
  queryLogisticsOrder,
  subscribeTracking,
  generateLogisticsLabel,
  cancelLogisticsOrder,
  getLogisticsTrackingInfo,
  logisticsHealthCheck
} from './logistics'

export type {
  LogisticsProvider,
  LogisticsOrder,
  TrackingInfo,
  TrackingEvent as LogisticsTrackingEvent,
  CreateLogisticsOrderRequest,
  SubscribeTrackingRequest,
  GenerateLabelRequest
} from './logistics'

// Merchant Loan - 商户贷款
export {
  getMerchantLoanProducts,
  getMerchantLoanProductDetail,
  getAvailableLoanProducts,
  applyMerchantLoan,
  getMyLoanApplications,
  getLoanApplicationDetail,
  cancelLoanApplication,
  getLoanApplicationStats,
  getMyLoans,
  getLoanDetail,
  getLoanRepaymentPlan,
  repayMerchantLoan,
  calculateLoanPrepayment,
  getLoanStats,
  getLoanRepayments,
  getRepaymentStats,
  getNextLoanRepayment
} from './merchant-loan'

export type {
  MerchantLoanProduct,
  MerchantLoanApplication,
  MerchantLoan,
  MerchantLoanRepayment,
  LoanDetail,
  ApplicationStats,
  LoanStats,
  RepaymentStats,
  PrepaymentCalculation
} from './merchant-loan'

// Insurance - 保险服务
export {
  getInsuranceProducts as getInsuranceCatalogProducts,
  getInsuranceProductDetail,
  purchaseInsurance,
  getInsurancePolicyDetail,
  getMyInsurancePolicies,
  cancelInsurancePolicy,
  submitInsuranceClaim,
  getInsuranceClaimDetail,
  getMyInsuranceClaims,
  getClaimsByPolicyId,
  auditInsuranceClaim,
  approveInsuranceClaim,
  rejectInsuranceClaim,
  markInsuranceClaimAsPaid
} from './insurance'

export type {
  InsurancePolicy,
  PurchaseInsuranceRequest,
  InsuranceClaim,
  ClaimApplicationRequest,
  InsuranceProductQuery,
  InsuranceProductListResponse,
  InsurancePolicyQuery,
  InsurancePolicyListResponse,
  InsuranceClaimQuery,
  InsuranceClaimListResponse
} from './insurance'

// Finance - 财务管理
export {
  getAdminFinanceOverview,
  getAdminInsuranceStats,
  getAdminInstallmentStats,
  getAdminLoanStats,
  getAdminRiskStats,
  getAdminInsuranceProducts,
  createAdminInsuranceProduct,
  updateAdminInsuranceProduct,
  updateAdminInsuranceProductStatus,
  getAdminInstallmentPlans,
  createAdminInstallmentPlan,
  updateAdminInstallmentPlan,
  updateAdminInstallmentPlanStatus,
  getAdminMerchantLoanProducts,
  createAdminMerchantLoanProduct,
  updateAdminMerchantLoanProduct,
  updateAdminMerchantLoanProductStatus,
  getAdminLoanApplications,
  approveAdminLoanApplication,
  rejectAdminLoanApplication,
  getAdminClaims,
  approveAdminClaim,
  rejectAdminClaim,
  getAdminHighRiskUsers,
  getAdminFinanceReports
} from './finance'

export type {
  FinanceOverview,
  InsuranceStats,
  InstallmentStats,
  RiskStats,
  HighRiskUser,
  PageResponse,
  FinanceReport,
  FinanceListParams
} from './finance'

// Schedule - 排班管理
export {
  getSchedules,
  getSchedule,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  createTimeSlots,
  generateTimeSlots,
  updateTimeSlot,
  deleteTimeSlot,
  batchCreateSchedules,
  getSchedulesByDateRange,
  getSchedulesByDate
} from './schedule'

export type {
  Schedule,
  ScheduleQuery,
  ScheduleListResponse,
  CreateScheduleData,
  UpdateScheduleData,
  CreateTimeSlotData,
  GenerateTimeSlotsParams,
  BatchCreateSchedulesParams,
  ScheduleRequest
} from './schedule'

// Announcement - 公告管理
export {
  getAnnouncements,
  getAnnouncementById,
  getAnnouncementDetail,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  publishAnnouncement,
  unpublishAnnouncement
} from './announcement'

export type {
  Announcement,
  CreateAnnouncementRequest,
  UpdateAnnouncementRequest
} from './announcement'

// Message - 消息中心
export {
  getMessages,
  getUnreadMessages,
  getUnreadMessageCount,
  getMessage,
  sendMessage,
  markMessageAsRead,
  markAllMessagesAsRead,
  markBatchMessagesAsRead,
  deleteMessage,
  deleteBatchMessages,
  getMessageStats,
  searchMessages,
  getMessagePreference,
  updateMessagePreference,
  updateMessageChannels,
  updateMessageTypes,
  updateMessageQuietMode
} from './message'

export type {
  Message,
  MessageStats,
  SendMessageRequest,
  MessagePreference,
  MessageQuery,
  MessageListResponse
} from './message'

// Promotion - 促销活动
export {
  getFullReductionPromotions,
  getFullReductionDetail,
  createFullReduction,
  updateFullReduction,
  deleteFullReduction,
  startFullReduction,
  endFullReduction,
  checkFullReductionEligibility,
  calculateFullReduction,
  getDiscountPromotions,
  getDiscountDetail,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  startDiscount,
  endDiscount,
  checkDiscountEligibility,
  calculateDiscount,
  getFlashSalePromotions,
  getFlashSaleDetail,
  createFlashSale,
  updateFlashSale,
  deleteFlashSale,
  startFlashSale,
  endFlashSale,
  joinFlashSale,
  getFlashSaleOrders,
  getFlashSaleStatistics,
  getActiveFlashSales,
  getGroupBuyingPromotions,
  getGroupBuyingDetail,
  createGroupBuying,
  updateGroupBuying,
  deleteGroupBuying,
  startGroupBuying,
  endGroupBuying,
  joinGroupBuying,
  getGroupBuyingOrders,
  getGroupBuyingStatistics,
  getGroupMembers,
  getPromotionStackRules,
  createPromotionStackRule,
  updatePromotionStackRule,
  deletePromotionStackRule,
  calculateStackedDiscount
} from './promotion'

export type {
  FullReductionPromotion,
  DiscountPromotion,
  FlashSalePromotion,
  GroupBuyingPromotion,
  PromotionStackRule,
  PromotionListParams,
  CheckEligibilityParams,
  StackedDiscountParams,
  StackedDiscountResult,
  JoinFlashSaleRequest,
  JoinFlashSaleResponse,
  JoinGroupBuyingRequest,
  JoinGroupBuyingResponse
} from './promotion'

// Search - 搜索服务
export {
  getSearchSuggestions,
  getHotKeywords as getSearchHotKeywords,
  saveSearchHistory,
  getSearchHistory as getSearchUserHistory,
  clearSearchHistory
} from './search'

export type {
  SearchSuggestions,
  HotKeyword
} from './search'

export {
  getServiceItems,
  getServiceItemDetail,
  createServiceItem,
  updateServiceItem,
  deleteServiceItem,
  batchUpdateServiceItemsStatus,
  batchDeleteServiceItems,
  getServicePackages,
  createServicePackage,
  updateServicePackage,
  deleteServicePackage,
  getServiceProcesses,
  addServiceProcess,
  updateServiceProcess,
  deleteServiceProcess,
  updateServiceStandard,
  getServiceStandard
} from './pms'

export type {
  PmsServiceItem,
  ServiceItemCreateRequest,
  ServiceItemUpdateRequest,
  PmsServicePackage,
  ServicePackageCreateRequest,
  ServicePackageUpdateRequest,
  PmsServiceProcess,
  ServiceProcessCreateRequest,
  PmsServiceStandard,
  ServiceStandardUpdateRequest
} from './pms'

export {
  getServiceRecords,
  getServiceRecordDetail,
  updateServiceRecord,
  getQualityChecks
} from './pmsServiceRecord'

export type {
  ServiceRecordDTO,
  ServiceRecordQuery,
  ServiceRecordListResponse,
  PmsServiceQualityCheck
} from './pmsServiceRecord'

export {
  getTechnicianList,
  getTechnicianDetail,
  createTechnician,
  updateTechnician,
  deleteTechnician
} from './pmsTechnician'

export type {
  Technician,
  TechnicianQuery,
  TechnicianListResponse,
  TechnicianCreateRequest
} from './pmsTechnician'

export {
  getApprovals,
  getApprovalDetail,
  createApproval,
  withdrawApproval,
  getDocuments,
  getDocumentDetail,
  createDocument,
  updateDocument,
  deleteDocument,
  publishDocument,
  getMeetings,
  getMeetingDetail,
  createMeeting,
  updateMeeting,
  cancelMeeting,
  getMyTasks,
  getTaskDetail,
  createTask,
  updateTask,
  cancelTask,
  getMaterials,
  getMaterialDetail,
  deleteMaterial,
  updateMaterialPermission,
  downloadMaterial
} from './oa'

export type {
  Approval,
  ApprovalQuery,
  ApprovalListResponse,
  Document,
  DocumentQuery,
  DocumentListResponse,
  Meeting,
  MeetingQuery,
  MeetingListResponse,
  Task,
  TaskQuery,
  OATaskListResponse as TaskListResponse,
  Material,
  MaterialQuery,
  MaterialListResponse
} from './oa'

export {
  getCustomers,
  getCustomerDetail,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addCustomerTag,
  removeCustomerTag,
  getCustomerFollowups,
  addCustomerFollowup,
  getCustomerPortrait,
  getCustomerStats,
  getMembers,
  getMemberDetail,
  updateMember,
  getMemberLevels,
  createMemberLevel,
  updateMemberLevel,
  getMemberPoints,
  adjustMemberPoints,
  getCampaigns,
  getCampaignDetail,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  getCoupons,
  getCouponDetail,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getMarketingStats,
  getServiceRequests,
  getServiceRequestDetail,
  updateServiceRequest,
  getServiceSurveys,
  createSurvey,
  getSurveyStats,
  getRepurchaseStats,
  getRepurchaseTrends,
  getRepurchaseCustomers,
  getRepurchaseReminders,
  sendRepurchaseReminder,
  getReferrals,
  sendReferralReward,
  getCustomerTags,
  createCustomerTag,
  updateCustomerTag,
  deleteCustomerTag,
  getFollowups,
  createFollowup
} from './crm'

export type {
  Customer,
  CustomerTag,
  CustomerFollowup,
  CustomerPortrait,
  CustomerStats,
  Member,
  MemberLevel,
  MemberPointLog,
  MarketingCampaign,
  Coupon,
  MarketingStats,
  ServiceRequest,
  ServiceSurvey,
  SurveyQuestion,
  SurveyStats,
  RepurchaseStats,
  RepurchaseTrend,
  RepurchaseCustomer,
  RepurchaseReminder,
  Referral,
  Followup,
  CustomerListParams,
  MemberListParams,
  CampaignListParams,
  CouponListParams,
  ServiceRequestListParams,
  ServiceSurveyListParams,
  FollowupListParams
} from './crm'

export {
  getFinanceOverview,
  getPendingMatters,
  getRevenueTrends,
  getCostStructure,
  getInvoices,
  getInvoiceDetail,
  createInvoice,
  updateInvoice,
  getExpenses,
  getExpenseDetail,
  createExpense,
  approveExpense,
  getCostRecords,
  createCostRecord,
  getInventoryStats,
  getInventoryProducts,
  getInventoryProductDetail,
  getInRecords,
  getInRecordDetail,
  createInRecord,
  getOutRecords,
  getOutRecordDetail,
  createOutRecord,
  getInventoryChecks,
  getInventoryCheckDetail,
  createInventoryCheck,
  completeInventoryCheck,
  getTransferRecords,
  getTransferRecordDetail,
  createTransferRecord,
  getWarningProducts,
  getPurchaseOrders,
  getPurchaseOrderDetail,
  createPurchaseOrder,
  updatePurchaseOrder,
  approvePurchaseOrder,
  receivePurchaseOrder,
  getSuppliers,
  getSupplierDetail,
  createSupplier,
  updateSupplier,
  getPurchasePlans,
  getPurchasePlanDetail,
  createPurchasePlan,
  updatePurchasePlan,
  getSalesStats,
  getSalesAnalysis,
  getSalesRanking,
  getWarehouses,
  getWarehouseDetail,
  createWarehouse,
  updateWarehouse,
  getWarehouseLocations,
  getShelves,
  createShelf,
  getColdChainRecords,
  createColdChainRecord,
  getWarehouseStaff,
  assignWarehouseStaff,
  removeWarehouseStaff
} from './erp'

export type {
  PendingMatter,
  RevenueTrend,
  CostStructure,
  Invoice,
  Expense,
  CostRecord,
  InventoryStats,
  WarningProduct,
  InventoryProduct,
  InRecord,
  InRecordItem,
  OutRecord,
  OutRecordItem,
  InventoryCheck,
  TransferRecord,
  TransferItem,
  PurchaseOrder,
  PurchaseOrderItem,
  Supplier,
  PurchasePlan,
  PurchasePlanItem,
  SalesStats,
  SalesAnalysis,
  SalesRanking,
  Warehouse,
  WarehouseLocation,
  Shelf,
  ColdChainRecord,
  WarehouseStaff,
  InventoryListParams,
  PurchaseListParams,
  SalesListParams
} from './erp'

// Merchant Tier - 商户分层与权益
export {
  getTierByMerchantId,
  getTierBenefits,
  adjustTier,
  getTierList,
  getTierStatistics,
  getTierChangeLogs,
  TIER_LEVELS,
  getTierLevelColor,
  getTierLevelName,
  getTierLevelTagType
} from './merchant-tier'

export type {
  MerchantTier,
  TierBenefit,
  TierAdjustRequest,
  TierChangeLog,
  TierStatistics
} from './merchant-tier'

// Merchant Exit - 商户退出管理
export {
  applyExit,
  getExitById,
  reviewExit,
  freezeMerchant,
  unfreezeMerchant,
  getExitList,
  checkExitEligibility
} from './merchant-exit'

export type {
  MerchantExit,
  MerchantExitQuery,
  MerchantExitListResponse,
  MerchantExitRequest,
  ExitReviewRequest,
  ExitFreezeRequest,
  ExitEligibilityCheck
} from './merchant-exit'

// Service Category & Template - 服务类目与服务模板
export {
  getServiceCategoryTree,
  getServiceCategoryChildren,
  createServiceCategory as createServiceCategoryNode,
  updateServiceCategory as updateServiceCategoryNode,
  deleteServiceCategory as deleteServiceCategoryNode,
  sortServiceCategory,
  moveServiceCategory,
  importServiceCategories,
  exportServiceCategories,
  getServiceCategoryDetail
} from './serviceCategory'

export {
  getServiceTemplates,
  getServiceTemplateDetail,
  createServiceTemplate,
  updateServiceTemplate,
  deleteServiceTemplate,
  copyServiceTemplate,
  toggleServiceTemplate,
  getServiceTemplateUsageStats,
  getAvailableServiceTemplates,
  applyServiceTemplate
} from './serviceTemplate'

export type { ServiceTemplate, ServiceTemplateItem } from './serviceTemplate'

// Detail Pages - 详情展示页面配套 API
export {
  getCategoryAccessRules,
  getCategoryAccessRuleByCategoryId,
  createCategoryAccessRule,
  updateCategoryAccessRule,
  deleteCategoryAccessRule,
  toggleCategoryAccessRule,
  validateCategoryAccess,
  getCategoryAccessRuleDetail,
  getServiceCategoriesForRule,
  getMerchantsForRule
} from './categoryAccessRule'

export type {
  CategoryAccessCondition,
  CategoryAccessRule
} from './categoryAccessRule'

export {
  getCategoryLogs,
  getCategoryLogDetail,
  exportCategoryLogs
} from './categoryLog'

export type { CategoryLog, CategoryLogListResponse } from './categoryLog'

export {
  getAvailableInstallmentPlans,
  getAllInstallmentPlans,
  getInstallmentPlanById,
  calculateInstallment,
  createInstallmentOrder,
  getInstallmentOrderDetailById,
  getMyInstallmentOrders,
  getInstallmentRepaymentPlan,
  repayInstallmentOrder,
  cancelInstallmentOrder,
  getPendingInstallmentRepayments
} from './installment'

export type {
  InstallmentPlan as FinanceInstallmentPlan,
  InstallmentOrder as FinanceInstallmentOrder,
  InstallmentRepayment as FinanceInstallmentRepayment,
  InstallmentCalculation,
  InstallmentOrderDetail as FinanceInstallmentOrderDetail,
  CreateInstallmentOrderRequest,
  RepayInstallmentRequest
} from './installment'

export {
  CREDIT_LEVELS,
  getCreditByMerchantId,
  getCreditScoreDetail,
  adjustCredit,
  getCreditList,
  getCreditStatistics,
  getCreditLogs,
  getCreditLevelColor,
  getCreditLevelName,
  getCreditLevelTagType
} from './merchantCredit'

export type {
  MerchantCredit,
  CreditScoreLog,
  CreditAdjustRequest,
  CreditStatistics
} from './merchantCredit'

export {
  getExceptionList,
  getExceptionDetail,
  handleException,
  getExceptionHandlingHistory
} from './exceptionManagement'

export type {
  ExceptionType,
  ExceptionStatus,
  ExceptionLevel,
  ExceptionRecord,
  ExceptionHandlingRecord,
  ExceptionQueryParams,
  ExceptionHandleParams
} from './exceptionManagement'

export {
  getMedicalRecordDetail as getMerchantMedicalRecordDetail,
  getMedicalRecordList,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord
} from './medical-record'

export type {
  MedicalRecordDetail,
  MedicalExamRecord,
  MedicalPrescriptionItem,
  MedicalHospitalization,
  MedicalSurgery
} from './medical-record'

export { uploadFile as uploadIntegrationFile } from './upload'
export type { UploadResult } from './upload'

export { executeIntegrationTool } from './integration'
export type { IntegrationToolExecutePayload, IntegrationToolExecuteResult } from './integration'

export {
  geocoding,
  reverseGeocoding,
  planRoute,
  searchPlaces,
  getNavigationUrl,
  getProviderStatus,
  clearMapCache,
} from './map'
export type {
  GeocodingResult,
  ReverseGeocodingResult,
  RouteStep,
  RouteResult,
  PlaceResult,
  RouteRequest,
  PlaceSearchRequest,
} from './map'

export default api
