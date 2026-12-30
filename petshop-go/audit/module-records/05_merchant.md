# 模块 05：商家与生命周期——逐方法源码对照审计

审计对象：Java 源码 `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`。所有结论均以实际打开源码为准，不采信 README/既有审计报告。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（HTTP 方法 + 完整路径 + 方法名 + 入参 + 返回）

#### `merchant/lifecycle/controller/MerchantApplicationController.java`（base=`/api/merchant/application`，10 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/merchant/application` | `submitApplication` | @Valid @RequestBody MerchantApplicationRequest request | ResponseEntity<ApiResponse<MerchantApplicationDTO>> |
| GET | `/api/merchant/application/{id}` | `getApplicationById` | @PathVariable @Parameter(description = "申请 ID" | ResponseEntity<ApiResponse<MerchantApplicationDTO>> |
| GET | `/api/merchant/application/no/{applicationNo}` | `getApplicationByNo` | @PathVariable @Parameter(description = "申请编号" | ResponseEntity<ApiResponse<MerchantApplicationDTO>> |
| PUT | `/api/merchant/application/{id}` | `updateApplication` | @PathVariable @Parameter(description = "申请 ID" | ResponseEntity<ApiResponse<MerchantApplicationDTO>> |
| DELETE | `/api/merchant/application/{id}` | `withdrawApplication` | @PathVariable @Parameter(description = "申请 ID" | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/merchant/application/list` | `getApplicationList` | @RequestParam Map<String, Object> params, @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/application/my` | `getMyApplications` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/application/{id}/review` | `reviewApplication` | @PathVariable @Parameter(description = "申请 ID" | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/merchant/application/batch-review` | `batchReviewApplications` | @RequestBody Map<String, Object> params | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/merchant/application/statistics` | `getApplicationStatistics` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `merchant/lifecycle/controller/MerchantCreditController.java`（base=`/api/merchant/credit`，6 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/credit/{merchantId}` | `getCreditByMerchantId` | @Parameter(description = "商户 ID" | Map<String, Object> |
| GET | `/api/merchant/credit/score` | `getCreditScoreDetail` | @Parameter(description = "商户 ID" | Map<String, Object> |
| PUT | `/api/merchant/credit/{id}/adjust` | `adjustCredit` | @Parameter(description = "商户 ID" | Map<String, Object> |
| GET | `/api/merchant/credit/list` | `getCreditList` | @Parameter(description = "商户名称" | Map<String, Object> |
| GET | `/api/merchant/credit/statistics` | `getCreditStatistics` |  | Map<String, Object> |
| GET | `/api/merchant/credit/{merchantId}/logs` | `getCreditLogs` | @Parameter(description = "商户 ID" | Map<String, Object> |

#### `merchant/lifecycle/controller/MerchantKYCController.java`（base=`/api/merchant/kyc`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/merchant/kyc/idcard-ocr` | `idCardOCR` | @Parameter(description = "OCR 识别请求", required = true | ResponseEntity<ApiResponse<Map<String, String>>> |
| POST | `/api/merchant/kyc/face-recognition` | `faceRecognition` | @Parameter(description = "人脸识别请求", required = true | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/kyc` | `submitKYC` | @Parameter(description = "KYC 认证提交请求", required = true | ResponseEntity<ApiResponse<MerchantKYC>> |
| GET | `/api/merchant/kyc/{id}` | `getKYCById` | @Parameter(description = "认证 ID", required = true | ResponseEntity<ApiResponse<MerchantKYCDTO>> |
| GET | `/api/merchant/kyc/merchant/{merchantId}` | `getKYCByMerchantId` | @Parameter(description = "商户 ID", required = true | ResponseEntity<ApiResponse<List<MerchantKYCDTO>>> |
| PUT | `/api/merchant/kyc/{id}/review` | `reviewKYC` | @Parameter(description = "认证 ID", required = true | ResponseEntity<ApiResponse<MerchantKYCDTO>> |
| GET | `/api/merchant/kyc/list` | `getKYCList` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<MerchantKYCDTO>>> |

#### `merchant/lifecycle/controller/MerchantQualificationController.java`（base=`/api/merchant/qualification`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/merchant/qualification/upload` | `uploadQualification` | @Parameter(description = "商户ID" | ApiResponse<MerchantQualificationDTO> |
| POST | `/api/merchant/qualification/ocr` | `ocrRecognition` | @Parameter(description = "资质ID" | ApiResponse<String> |
| POST | `/api/merchant/qualification` | `submitQualification` | @Validated @RequestBody MerchantQualificationRequest request | ApiResponse<MerchantQualificationDTO> |
| GET | `/api/merchant/qualification/{id}` | `getQualification` | @Parameter(description = "资质ID" | ApiResponse<MerchantQualificationDTO> |
| PUT | `/api/merchant/qualification/{id}/review` | `reviewQualification` | @Parameter(description = "资质ID" | ApiResponse<MerchantQualificationDTO> |
| GET | `/api/merchant/qualification/list` | `getQualificationList` | @Parameter(description = "商户ID" | ApiResponse<List<MerchantQualificationDTO>> |
| GET | `/api/merchant/qualification/expiring` | `getExpiringQualifications` | @Parameter(description = "天数" | ApiResponse<List<MerchantQualificationDTO>> |

#### `merchant/lifecycle/controller/MerchantTierController.java`（base=`/api/merchant/tier`，6 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/tier/{merchantId}` | `getTierByMerchantId` | @Parameter(description = "商户 ID" | Map<String, Object> |
| GET | `/api/merchant/tier/benefits` | `getTierBenefits` | @Parameter(description = "分层等级" | Map<String, Object> |
| PUT | `/api/merchant/tier/{id}/adjust` | `adjustTier` | @Parameter(description = "商户 ID" | Map<String, Object> |
| GET | `/api/merchant/tier/list` | `getTierList` | @Parameter(description = "分层等级" | Map<String, Object> |
| GET | `/api/merchant/tier/statistics` | `getTierStatistics` |  | Map<String, Object> |
| GET | `/api/merchant/tier/{merchantId}/logs` | `getTierChangeLogs` | @Parameter(description = "商户 ID" | Map<String, Object> |

#### `controller/api/MerchantApiController.java`（base=`/api/merchant`，69 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/profile` | `getProfile` |  | ResponseEntity<ApiResponse<Merchant>> |
| GET | `/api/merchant/info` | `getInfo` |  | ResponseEntity<ApiResponse<Merchant>> |
| PUT | `/api/merchant/profile` | `updateProfile` | @RequestBody Merchant merchant | ResponseEntity<ApiResponse<Merchant>> |
| PUT | `/api/merchant/info` | `updateInfo` | @RequestBody Merchant merchant | ResponseEntity<ApiResponse<Merchant>> |
| GET | `/api/merchant/services` | `getServices` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<PetService>>> |
| POST | `/api/merchant/services` | `addService` | @RequestBody PetService service | ResponseEntity<ApiResponse<PetService>> |
| PUT | `/api/merchant/services/{id}` | `updateService` | @PathVariable Integer id, @RequestBody PetService service | ResponseEntity<ApiResponse<PetService>> |
| DELETE | `/api/merchant/services/{id}` | `deleteService` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/merchant/services/{id}` | `getServiceById` | @PathVariable Integer id | ResponseEntity<ApiResponse<PetService>> |
| GET | `/api/merchant/services/available-types` | `getAvailableServiceTypes` |  | ResponseEntity<ApiResponse<List<Map<String, String>>>> |
| PUT | `/api/merchant/services/{id}/capacity` | `updateServiceCapacity` | @PathVariable Integer id, @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<PetService>> |
| GET | `/api/merchant/appointments` | `getAppointments` |  | ResponseEntity<ApiResponse<List<Appointment>>> |
| PUT | `/api/merchant/appointments/{id}/status` | `updateAppointmentStatus` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Appointment>> |
| GET | `/api/merchant/appointments/recent` | `getRecentAppointments` | @RequestParam(defaultValue = "5" | ResponseEntity<ApiResponse<List<Appointment>>> |
| GET | `/api/merchant/appointment-stats` | `getAppointmentStats` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/appointment-stats/export` | `exportAppointmentStats` | @RequestParam(required = false | ResponseEntity<byte[]> |
| GET | `/api/merchant/orders` | `getOrders` |  | ResponseEntity<ApiResponse<List<ProductOrder>>> |
| PUT | `/api/merchant/orders/{id}/status` | `updateOrderStatus` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<ProductOrder>> |
| GET | `/api/merchant/product-orders` | `getProductOrders` | @RequestParam(required = false | ResponseEntity<ApiResponse<PageResponse<OrderDTO>>> |
| GET | `/api/merchant/product-orders/{id}` | `getProductOrderDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<OrderDTO>> |
| PUT | `/api/merchant/product-orders/{id}/verify` | `verifyOrder` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<ProductOrder>> |
| PUT | `/api/merchant/product-orders/{id}/status` | `updateProductOrderStatus` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<ProductOrder>> |
| PUT | `/api/merchant/product-orders/{id}/logistics` | `updateLogisticsInfo` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<ProductOrder>> |
| GET | `/api/merchant/products` | `getProducts` |  | ResponseEntity<ApiResponse<List<Product>>> |
| POST | `/api/merchant/products` | `addProduct` | @RequestBody Product product | ResponseEntity<ApiResponse<Product>> |
| GET | `/api/merchant/products/{id}` | `getProductById` | @PathVariable Integer id | ResponseEntity<ApiResponse<Product>> |
| PUT | `/api/merchant/products/{id}` | `updateProduct` | @PathVariable Integer id, @RequestBody Product product | ResponseEntity<ApiResponse<Product>> |
| DELETE | `/api/merchant/products/{id}` | `deleteProduct` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/merchant/products/paged` | `getProductsPaged` | @RequestParam(defaultValue = "0" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/products/{id}/status` | `updateProductStatus` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Product>> |
| PUT | `/api/merchant/products/batch/status` | `batchUpdateProductStatus` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| DELETE | `/api/merchant/products/batch` | `batchDeleteProducts` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/categories` | `getCategories` |  | ResponseEntity<ApiResponse<List<Category>>> |
| POST | `/api/merchant/categories` | `addCategory` | @RequestBody Category category | ResponseEntity<ApiResponse<Category>> |
| PUT | `/api/merchant/categories/{id}` | `updateCategory` | @PathVariable Integer id, @RequestBody Category category | ResponseEntity<ApiResponse<Category>> |
| DELETE | `/api/merchant/categories/{id}` | `deleteCategory` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| PUT | `/api/merchant/categories/{id}/status` | `updateCategoryStatus` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Category>> |
| PUT | `/api/merchant/categories/batch/status` | `batchUpdateCategoryStatus` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| DELETE | `/api/merchant/categories/batch` | `batchDeleteCategories` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/reviews` | `getReviews` | @RequestParam(defaultValue = "0" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/reviews/statistics` | `getReviewsStatistics` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/reviews/{id}` | `getReviewById` | @PathVariable Integer id | ResponseEntity<ApiResponse<Review>> |
| PUT | `/api/merchant/reviews/{id}/reply` | `replyToReview` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Review>> |
| DELETE | `/api/merchant/reviews/{id}` | `deleteReview` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/merchant/reviews/recent` | `getRecentReviews` | @RequestParam(defaultValue = "5" | ResponseEntity<ApiResponse<List<Review>>> |
| POST | `/api/merchant/change-password` | `changePassword` | @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/merchant/bind-phone` | `bindPhone` | @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/merchant/bind-email` | `bindEmail` | @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/merchant/send-verify-code` | `sendVerifyCode` | @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/merchant/dashboard` | `getDashboardStats` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/revenue-stats` | `getRevenueStats` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/revenue-stats/export` | `exportRevenueStats` | @RequestParam(required = false | ResponseEntity<byte[]> |
| GET | `/api/merchant/settings` | `getSettings` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/settings` | `updateSettings` | @RequestBody MerchantSettings settings | ResponseEntity<ApiResponse<MerchantSettings>> |
| POST | `/api/merchant/settings/toggle-status` | `toggleShopStatus` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/schedules` | `createSchedule` | @RequestBody Schedule schedule | ResponseEntity<ApiResponse<Schedule>> |
| GET | `/api/merchant/schedules` | `getSchedules` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/schedules/{id}` | `getScheduleDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<Schedule>> |
| PUT | `/api/merchant/schedules/{id}` | `updateSchedule` | @PathVariable Integer id, @RequestBody Schedule schedule | ResponseEntity<ApiResponse<Schedule>> |
| DELETE | `/api/merchant/schedules/{id}` | `deleteSchedule` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/merchant/schedules/{id}/time-slots` | `createTimeSlots` | @PathVariable Integer id, @RequestBody List<TimeSlot> timeSlots | ResponseEntity<ApiResponse<List<TimeSlot>>> |
| POST | `/api/merchant/schedules/{id}/generate-slots` | `generateTimeSlots` | @PathVariable Integer id, @RequestParam @DateTimeFormat(pattern = "HH:mm" | ResponseEntity<ApiResponse<List<TimeSlot>>> |
| PUT | `/api/merchant/time-slots/{id}` | `updateTimeSlot` | @PathVariable Integer id, @RequestParam int totalSlots | ResponseEntity<ApiResponse<TimeSlot>> |
| DELETE | `/api/merchant/time-slots/{id}` | `deleteTimeSlot` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/merchant/schedules/batch` | `batchCreateSchedules` | @RequestParam Integer serviceId, @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd" | ResponseEntity<ApiResponse<List<Schedule>>> |
| GET | `/api/merchant/queue` | `getWaitingQueue` |  | ResponseEntity<ApiResponse<List<WaitingQueueItemDTO>>> |
| POST | `/api/merchant/queue/call-next` | `callNext` |  | ResponseEntity<ApiResponse<CallNextResultDTO>> |
| POST | `/api/merchant/queue/{id}/complete` | `completeService` | @PathVariable Integer id | ResponseEntity<ApiResponse<CompleteResultDTO>> |
| POST | `/api/merchant/queue/{id}/skip` | `skipCustomer` | @PathVariable Integer id, @RequestParam(required = false | ResponseEntity<ApiResponse<CallNextResultDTO>> |

#### `controller/api/MerchantAuthController.java`（base=`/api/auth/merchant`，4 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/auth/merchant/staff/login` | `staffLogin` | @RequestBody MerchantLoginRequest request | ResponseEntity<ApiResponse<MerchantLoginResponse>> |
| POST | `/api/auth/merchant/staff/register` | `staffRegister` | @RequestBody EmployeeRegisterRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/auth/merchant/userinfo` | `getMerchantUserInfo` |  | ResponseEntity<ApiResponse<MerchantLoginResponse.MerchantUserDTO>> |
| POST | `/api/auth/merchant/logout` | `logout` |  | ResponseEntity<ApiResponse<Map<String, Boolean>>> |

#### `controller/api/MerchantController.java`（base=`/api`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchants` | `getMerchants` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<Merchant>>> |
| GET | `/api/merchants/search` | `searchMerchants` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<Merchant>>> |
| GET | `/api/merchant/{id}` | `getMerchantById` | @PathVariable Integer id | ResponseEntity<ApiResponse<Merchant>> |
| GET | `/api/merchant/{id}/services` | `getMerchantServices` | @PathVariable Integer id, @RequestParam(required = false | ResponseEntity<ApiResponse<List<PetService>>> |
| GET | `/api/merchant/{id}/products` | `getMerchantProducts` | @PathVariable Integer id, @RequestParam(required = false | ResponseEntity<ApiResponse<List<Product>>> |
| GET | `/api/merchant/{id}/reviews` | `getMerchantReviews` | @PathVariable Integer id, @RequestParam(required = false | ResponseEntity<ApiResponse<List<Review>>> |
| GET | `/api/merchant/{id}/available-slots` | `getAvailableSlots` | @PathVariable Integer id, @RequestParam String date | ResponseEntity<ApiResponse<Map<String, List<String>>>> |

#### `controller/api/MerchantHisExaminationController.java`（base=`/api/merchant/his`，22 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/his/examination-items` | `getExaminationItems` | @Parameter(description = "项目类型" | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/his/examination-items/by-type` | `getItemsByType` | @Parameter(description = "项目类型", required = true | ResponseEntity<List<HisExaminationItem>> |
| GET | `/api/merchant/his/examination-items/{id}` | `getItemDetail` | @Parameter(description = "项目 ID", required = true | ResponseEntity<HisExaminationItem> |
| POST | `/api/merchant/his/examination-applications` | `createApplication` | @RequestBody HisExaminationApplicationDTO applicationDTO, @AuthenticationPrincipal UserDetails userDetails | ResponseEntity<HisExaminationApplication> |
| GET | `/api/merchant/his/examination-applications/{id}` | `getApplicationDetail` | @Parameter(description = "申请 ID", required = true | ResponseEntity<HisExaminationApplication> |
| GET | `/api/merchant/his/examination-applications/by-no/{applicationNo}` | `getApplicationByNo` | @Parameter(description = "申请单号", required = true | ResponseEntity<HisExaminationApplication> |
| GET | `/api/merchant/his/examination-applications/{id}/items` | `getApplicationItems` | @Parameter(description = "申请 ID", required = true | ResponseEntity<List<HisExaminationApplicationItem>> |
| POST | `/api/merchant/his/examination-applications/{id}/cancel` | `cancelApplication` | @Parameter(description = "申请 ID", required = true | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/his/examination-applications/pending` | `getPendingApplications` | @Parameter(description = "商家 ID" | ResponseEntity<List<HisExaminationApplication>> |
| PUT | `/api/merchant/his/examination-results/{applicationId}` | `submitResult` | @Parameter(description = "申请 ID", required = true | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/his/examination-results/{applicationId}` | `getResults` | @Parameter(description = "申请 ID", required = true | ResponseEntity<List<HisExaminationResult>> |
| POST | `/api/merchant/his/examination-results/{id}/review` | `reviewResult` | @Parameter(description = "结果 ID", required = true | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/his/examination-results/pending-review` | `getPendingReviewResults` | @Parameter(description = "商家 ID" | ResponseEntity<List<HisExaminationResult>> |
| POST | `/api/merchant/his/examination-reports/{applicationId}/generate` | `generateReport` | @Parameter(description = "申请 ID", required = true | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/his/examination-reports/{id}` | `getReport` | @Parameter(description = "报告 ID", required = true | ResponseEntity<HisExaminationReport> |
| GET | `/api/merchant/his/examination-reports/by-no/{reportNo}` | `getReportByNo` | @Parameter(description = "报告编号", required = true | ResponseEntity<HisExaminationReport> |
| GET | `/api/merchant/his/examination-applications/{id}/report` | `getReportByApplicationId` | @Parameter(description = "申请 ID", required = true | ResponseEntity<HisExaminationReport> |
| GET | `/api/merchant/his/examination-reports/by-pet` | `getReportsByPetId` | @Parameter(description = "宠物 ID", required = true | ResponseEntity<List<HisExaminationReport>> |
| POST | `/api/merchant/his/examination-reports/{id}/print` | `markReportAsPrinted` | @Parameter(description = "报告 ID", required = true | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/his/examination-reports/{id}/send` | `markReportAsSent` | @Parameter(description = "报告 ID", required = true | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/his/statistics/applications` | `countApplications` | @Parameter(description = "商家 ID", required = true | ResponseEntity<Integer> |
| GET | `/api/merchant/his/statistics/critical-values` | `countCriticalValues` | @Parameter(description = "开始日期 (yyyy-MM-dd | ResponseEntity<Integer> |

#### `controller/api/MerchantMedicalApiController.java`（base=`/api/merchant`，42 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/medical-records` | `listMedicalRecords` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/medical-records/{id}/soap-notes` | `updateSoapNotes` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<MedicalRecord>> |
| PUT | `/api/merchant/medical-records/{id}/complete` | `completeMedicalRecord` | @PathVariable Integer id | ResponseEntity<ApiResponse<MedicalRecord>> |
| PUT | `/api/merchant/medical-records/{id}/archive` | `archiveMedicalRecord` | @PathVariable Integer id | ResponseEntity<ApiResponse<MedicalRecord>> |
| GET | `/api/merchant/medical-records/by-pet/{petId}` | `getMedicalRecordsByPet` | @PathVariable Integer petId, @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/medical-records/from-template` | `createMedicalRecordFromTemplate` | @RequestBody Map<String, Integer> request | ResponseEntity<ApiResponse<MedicalRecord>> |
| DELETE | `/api/merchant/medical-records/{id}/attachments/{attachmentId}` | `deleteAttachment` | @PathVariable Integer id, @PathVariable Integer attachmentId | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/merchant/prescriptions` | `listPrescriptions` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/prescriptions/{id}` | `getPrescriptionDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/prescriptions` | `createPrescription` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Prescription>> |
| PUT | `/api/merchant/prescriptions/{id}` | `updatePrescription` | @PathVariable Integer id, @RequestBody Prescription prescription | ResponseEntity<ApiResponse<Prescription>> |
| PUT | `/api/merchant/prescriptions/{id}/approve` | `approvePrescription` | @PathVariable Integer id | ResponseEntity<ApiResponse<Prescription>> |
| PUT | `/api/merchant/prescriptions/{id}/complete` | `completePrescription` | @PathVariable Integer id | ResponseEntity<ApiResponse<Prescription>> |
| GET | `/api/merchant/prescriptions/by-record/{recordId}` | `getPrescriptionsByRecord` | @PathVariable Integer recordId, @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/examinations` | `listExaminations` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/examinations/{id}` | `getExaminationDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/examinations` | `createExamination` | @RequestBody Examination examination | ResponseEntity<ApiResponse<Examination>> |
| PUT | `/api/merchant/examinations/{id}` | `updateExamination` | @PathVariable Integer id, @RequestBody Examination examination | ResponseEntity<ApiResponse<Examination>> |
| PUT | `/api/merchant/examinations/{id}/complete` | `completeExamination` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Examination>> |
| PUT | `/api/merchant/examinations/{id}/report` | `uploadExaminationReport` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Examination>> |
| GET | `/api/merchant/examinations/by-record/{recordId}` | `getExaminationsByRecord` | @PathVariable Integer recordId, @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/referrals` | `listReferrals` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/referrals` | `createReferral` | @RequestBody Referral referral | ResponseEntity<ApiResponse<Referral>> |
| PUT | `/api/merchant/referrals/{id}/accept` | `acceptReferral` | @PathVariable Integer id | ResponseEntity<ApiResponse<Referral>> |
| PUT | `/api/merchant/referrals/{id}/reject` | `rejectReferral` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Referral>> |
| PUT | `/api/merchant/referrals/{id}/complete` | `completeReferral` | @PathVariable Integer id | ResponseEntity<ApiResponse<Referral>> |
| GET | `/api/merchant/treatment-orders` | `listTreatmentOrders` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/treatment-orders` | `createTreatmentOrder` | @RequestBody TreatmentOrder treatmentOrder | ResponseEntity<ApiResponse<TreatmentOrder>> |
| PUT | `/api/merchant/treatment-orders/{id}/status` | `updateTreatmentOrderStatus` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<TreatmentOrder>> |
| GET | `/api/merchant/treatment-orders/by-record/{recordId}` | `getTreatmentOrdersByRecord` | @PathVariable Integer recordId | ResponseEntity<ApiResponse<List<TreatmentOrder>>> |
| GET | `/api/merchant/treatment-orders/estimate` | `estimateCost` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/hospitalizations` | `listHospitalizations` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/hospitalizations` | `admitPet` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Hospitalization>> |
| PUT | `/api/merchant/hospitalizations/{id}/discharge` | `dischargePet` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Hospitalization>> |
| PUT | `/api/merchant/hospitalizations/{id}/cancel` | `cancelHospitalization` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Hospitalization>> |
| GET | `/api/merchant/hospitalizations/beds` | `checkBedAvailability` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/hospitalizations/{id}/fees` | `calculateHospitalizationFees` | @PathVariable Integer id | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/operating-room` | `listOperatingRoomSchedules` | @RequestParam(defaultValue = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/operating-room` | `scheduleSurgery` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<OperatingRoomSchedule>> |
| PUT | `/api/merchant/operating-room/{id}/cancel` | `cancelSurgery` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<OperatingRoomSchedule>> |
| PUT | `/api/merchant/operating-room/{id}/complete` | `completeSurgery` | @PathVariable Integer id | ResponseEntity<ApiResponse<OperatingRoomSchedule>> |
| GET | `/api/merchant/operating-room/availability` | `checkRoomAvailability` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/MerchantOaController.java`（base=`/api/merchant/oa`，52 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/oa/stats/overview` | `getDashboardStats` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/oa/stats/approvals` | `getApprovalStats` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/oa/stats/tasks` | `getTaskStats` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/oa/stats/meetings` | `getMeetingStats` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/oa/stats/export/approvals` | `exportApprovalReport` | @RequestParam(required = false | ResponseEntity<byte[]> |
| GET | `/api/merchant/oa/stats/export/tasks` | `exportTaskReport` | @RequestParam(required = false | ResponseEntity<byte[]> |
| GET | `/api/merchant/oa/stats/export/meetings` | `exportMeetingReport` | @RequestParam(required = false | ResponseEntity<byte[]> |
| GET | `/api/merchant/oa/stats/export/comprehensive` | `exportComprehensiveReport` | @RequestParam(required = false | ResponseEntity<byte[]> |
| GET | `/api/merchant/oa/stats/dashboard` | `getDashboard` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/oa/approvals` | `createApproval` | @RequestBody @Parameter(description = "审批创建请求" | ResponseEntity<ApiResponse<Integer>> |
| GET | `/api/merchant/oa/approvals` | `getApprovals` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<ApprovalDTO>>> |
| GET | `/api/merchant/oa/approvals/{id}` | `getApprovalDetail` | @PathVariable @Parameter(description = "审批 ID" | ResponseEntity<ApiResponse<ApprovalDTO>> |
| POST | `/api/merchant/oa/approvals/{id}/approve` | `approve` | @PathVariable @Parameter(description = "审批 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/approvals/{id}/reject` | `reject` | @PathVariable @Parameter(description = "审批 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/approvals/{id}/withdraw` | `withdraw` | @PathVariable @Parameter(description = "审批 ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/merchant/oa/approvals/my` | `getMyApprovals` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<ApprovalDTO>>> |
| GET | `/api/merchant/oa/approvals/pending` | `getPendingApprovals` |  | ResponseEntity<ApiResponse<List<ApprovalDTO>>> |
| POST | `/api/merchant/oa/documents` | `createDocument` | @RequestBody @Parameter(description = "公文创建请求" | ResponseEntity<ApiResponse<Long>> |
| GET | `/api/merchant/oa/documents` | `getDocuments` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaDocumentDTO>>> |
| GET | `/api/merchant/oa/documents/{id}` | `getDocumentDetail` | @PathVariable @Parameter(description = "公文 ID" | ResponseEntity<ApiResponse<OaDocumentDTO>> |
| PUT | `/api/merchant/oa/documents/{id}` | `updateDocument` | @PathVariable @Parameter(description = "公文 ID" | ResponseEntity<ApiResponse<Boolean>> |
| DELETE | `/api/merchant/oa/documents/{id}` | `deleteDocument` | @PathVariable @Parameter(description = "公文 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/documents/{id}/publish` | `publishDocument` | @PathVariable @Parameter(description = "公文 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/documents/{id}/read` | `readDocument` | @PathVariable @Parameter(description = "公文 ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/merchant/oa/documents/my` | `getMyDocuments` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaDocumentDTO>>> |
| POST | `/api/merchant/oa/meetings` | `createMeeting` | @RequestBody @Parameter(description = "会议创建请求" | ResponseEntity<ApiResponse<Long>> |
| GET | `/api/merchant/oa/meetings` | `getMeetings` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaMeetingDTO>>> |
| GET | `/api/merchant/oa/meetings/{id}` | `getMeetingDetail` | @PathVariable @Parameter(description = "会议 ID" | ResponseEntity<ApiResponse<OaMeetingDTO>> |
| PUT | `/api/merchant/oa/meetings/{id}` | `updateMeeting` | @PathVariable @Parameter(description = "会议 ID" | ResponseEntity<ApiResponse<Boolean>> |
| DELETE | `/api/merchant/oa/meetings/{id}` | `cancelMeeting` | @PathVariable @Parameter(description = "会议 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/meetings/{id}/minutes` | `addMinutes` | @PathVariable @Parameter(description = "会议 ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/merchant/oa/meetings/my` | `getMyMeetings` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaMeetingDTO>>> |
| POST | `/api/merchant/oa/tasks` | `createTask` | @RequestBody @Parameter(description = "任务创建请求" | ResponseEntity<ApiResponse<Long>> |
| GET | `/api/merchant/oa/tasks` | `getTasks` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaTaskDTO>>> |
| GET | `/api/merchant/oa/tasks/{id}` | `getTaskDetail` | @PathVariable @Parameter(description = "任务 ID" | ResponseEntity<ApiResponse<OaTaskDTO>> |
| PUT | `/api/merchant/oa/tasks/{id}` | `updateTask` | @PathVariable @Parameter(description = "任务 ID" | ResponseEntity<ApiResponse<Boolean>> |
| DELETE | `/api/merchant/oa/tasks/{id}` | `cancelTask` | @PathVariable @Parameter(description = "任务 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/tasks/{id}/progress` | `updateProgress` | @PathVariable @Parameter(description = "任务 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/tasks/{id}/complete` | `completeTask` | @PathVariable @Parameter(description = "任务 ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/merchant/oa/tasks/my` | `getMyTasks` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaTaskDTO>>> |
| POST | `/api/merchant/oa/materials/upload` | `uploadMaterial` | @RequestParam @Parameter(description = "文件" | ResponseEntity<ApiResponse<Long>> |
| GET | `/api/merchant/oa/materials` | `getMaterials` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaMaterialDTO>>> |
| GET | `/api/merchant/oa/materials/{id}` | `getMaterialDetail` | @PathVariable @Parameter(description = "资料 ID" | ResponseEntity<ApiResponse<OaMaterialDTO>> |
| DELETE | `/api/merchant/oa/materials/{id}` | `deleteMaterial` | @PathVariable @Parameter(description = "资料 ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/materials/{id}/download` | `downloadMaterial` | @PathVariable @Parameter(description = "资料 ID" | ResponseEntity<ApiResponse<Boolean>> |
| PUT | `/api/merchant/oa/materials/{id}/permission` | `updatePermission` | @PathVariable @Parameter(description = "资料 ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/merchant/oa/materials/my` | `getMyMaterials` |  | ResponseEntity<ApiResponse<List<OaMaterialDTO>>> |
| GET | `/api/merchant/oa/reminders` | `getReminders` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<OaReminder>>> |
| GET | `/api/merchant/oa/reminders/unread-count` | `getUnreadCount` |  | ResponseEntity<ApiResponse<Map<String, Integer>>> |
| POST | `/api/merchant/oa/reminders/{id}/read` | `markAsRead` | @PathVariable @Parameter(description = "提醒 ID" | ResponseEntity<ApiResponse<Boolean>> |
| DELETE | `/api/merchant/oa/reminders/read` | `clearReadReminders` |  | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/merchant/oa/reminders/test` | `generateTestReminders` |  | ResponseEntity<ApiResponse<String>> |

#### `controller/api/MerchantPermissionController.java`（base=`/api/merchant/permissions`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/permissions` | `getAllPermissions` |  | ResponseEntity<ApiResponse<List<PermissionDTO>>> |
| GET | `/api/merchant/permissions/system` | `getSystemPermissions` |  | ResponseEntity<ApiResponse<List<PermissionDTO>>> |
| GET | `/api/merchant/permissions/module` | `getPermissionsByModule` | @RequestParam String module | ResponseEntity<ApiResponse<List<PermissionDTO>>> |

#### `controller/api/MerchantRoleController.java`（base=`/api/merchant/roles`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/roles` | `getRoleList` |  | ResponseEntity<ApiResponse<List<RoleDTO>>> |
| GET | `/api/merchant/roles/{id}` | `getRoleDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<RoleDTO>> |
| POST | `/api/merchant/roles` | `createRole` | @RequestBody @Validated RoleCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/roles/{id}` | `updateRole` | @PathVariable Integer id, @RequestBody @Validated RoleUpdateRequest request | ResponseEntity<ApiResponse<RoleDTO>> |
| DELETE | `/api/merchant/roles/{id}` | `deleteRole` | @PathVariable Integer id | ResponseEntity<ApiResponse<Map<String, Boolean>>> |
| POST | `/api/merchant/roles/{id}/permissions` | `assignPermissions` | @PathVariable Integer id, @RequestBody @Validated RolePermissionsRequest request | ResponseEntity<ApiResponse<RoleDTO>> |
| DELETE | `/api/merchant/roles/{id}/permissions/{permissionCode}` | `removePermission` | @PathVariable Integer id, @PathVariable String permissionCode | ResponseEntity<ApiResponse<RoleDTO>> |

#### `controller/api/MerchantServiceController.java`（base=`/api/merchant/services`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| REQUEST(类级) | `/api/merchant/services/api/merchant/services` | `batchUpdateStatus` | @RequestBody Map<String, Object> request, Authentication authentication | ApiResponse<?> |
| PUT | `/api/merchant/services/batch/status` | `batchUpdateStatus` | @RequestBody Map<String, Object> request, Authentication authentication | ApiResponse<?> |
| PUT | `/api/merchant/services/batch/on-shelf` | `batchOnShelf` | @RequestBody Map<String, Object> request, Authentication authentication | ApiResponse<?> |
| PUT | `/api/merchant/services/batch/off-shelf` | `batchOffShelf` | @RequestBody Map<String, Object> request, Authentication authentication | ApiResponse<?> |
| DELETE | `/api/merchant/services/batch` | `batchDelete` | @RequestBody Map<String, Object> request, Authentication authentication | ApiResponse<?> |
| PUT | `/api/merchant/services/{id}/pricing` | `updatePricing` | @PathVariable Integer id, @RequestBody Map<String, Object> pricing, Authentication authentication | ApiResponse<?> |
| PUT | `/api/merchant/services/{id}/booking-rules` | `updateBookingRules` | @PathVariable Integer id, @RequestBody Map<String, Object> rules, Authentication authentication | ApiResponse<?> |

#### `controller/api/MerchantSettlementController.java`（base=`/api/v1/settlements`，8 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/settlements/generate` | `generateSettlement` | @Valid @RequestBody @Parameter(description = "结算单生成请求" | ResponseEntity<ApiResponse<MerchantSettlement>> |
| POST | `/api/v1/settlements/{id}/confirm` | `confirmSettlement` | @PathVariable @Parameter(description = "结算单 ID" | ResponseEntity<ApiResponse<MerchantSettlement>> |
| POST | `/api/v1/settlements/{id}/objection` | `raiseObjection` | @PathVariable @Parameter(description = "结算单ID" | ResponseEntity<ApiResponse<MerchantSettlement>> |
| GET | `/api/v1/settlements/{id}` | `getSettlementById` | @PathVariable @Parameter(description = "结算单ID" | ResponseEntity<ApiResponse<MerchantSettlement>> |
| GET | `/api/v1/settlements/merchant/{merchantId}` | `getSettlementsByMerchant` | @PathVariable @Parameter(description = "商家ID" | ResponseEntity<ApiResponse<List<MerchantSettlement>>> |
| GET | `/api/v1/settlements/merchant/{merchantId}/status/{status}` | `getSettlementsByMerchantAndStatus` | @PathVariable @Parameter(description = "商家ID" | ResponseEntity<ApiResponse<List<MerchantSettlement>>> |
| POST | `/api/v1/settlements/{id}/objection/handle` | `handleObjection` | @PathVariable @Parameter(description = "结算单ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/v1/settlements/stats` | `getSettlementStats` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/MerchantShopController.java`（base=`/api/merchant/shop`，8 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/shop/info` | `getShopInfo` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/shop/info` | `updateShopInfo` | @RequestBody Merchant merchant | ResponseEntity<ApiResponse<Merchant>> |
| GET | `/api/merchant/shop/qualifications` | `getQualifications` |  | ResponseEntity<ApiResponse<List<ShopQualification>>> |
| POST | `/api/merchant/shop/qualifications` | `uploadQualification` | @Parameter(description = "资质类型（1-营业执照，2-食品经营许可证，3-动物防疫合格证，4-其他）" | ResponseEntity<ApiResponse<ShopQualification>> |
| PUT | `/api/merchant/shop/qualifications/{id}` | `updateQualification` | @Parameter(description = "资质 ID" | ResponseEntity<ApiResponse<ShopQualification>> |
| DELETE | `/api/merchant/shop/qualifications/{id}` | `deleteQualification` | @Parameter(description = "资质 ID" | ResponseEntity<ApiResponse<Void>> |
| PUT | `/api/merchant/shop/status` | `updateShopStatus` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/shop/status` | `getShopStatus` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/MerchantStaffController.java`（base=`/api/merchant/staff`，8 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/staff` | `getStaffList` |  | ResponseEntity<ApiResponse<List<StaffDTO>>> |
| GET | `/api/merchant/staff/{id}` | `getStaffDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<StaffDTO>> |
| POST | `/api/merchant/staff` | `createStaff` | @RequestBody @Validated StaffCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/staff/{id}` | `updateStaff` | @PathVariable Integer id, @RequestBody @Validated StaffUpdateRequest request | ResponseEntity<ApiResponse<StaffDTO>> |
| DELETE | `/api/merchant/staff/{id}` | `deleteStaff` | @PathVariable Integer id | ResponseEntity<ApiResponse<Map<String, Boolean>>> |
| PUT | `/api/merchant/staff/{id}/role` | `updateStaffRole` | @PathVariable Integer id, @RequestBody @Validated StaffRoleUpdateRequest request | ResponseEntity<ApiResponse<StaffDTO>> |
| PUT | `/api/merchant/staff/{id}/status` | `updateStaffStatus` | @PathVariable Integer id, @RequestBody @Validated StaffStatusUpdateRequest request | ResponseEntity<ApiResponse<StaffDTO>> |
| PUT | `/api/merchant/staff/{id}/password` | `updateStaffPassword` | @PathVariable Integer id, @RequestBody @Validated StaffPasswordChangeRequest request | ResponseEntity<ApiResponse<Map<String, Boolean>>> |

#### `controller/api/MerchantWeightController.java`（base=`/api/admin/bi/merchants`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/bi/merchants/{id}/weight` | `getMerchantWeight` | @Parameter(description = "商家 ID", required = true | ApiResponse<MerchantWeightDTO> |
| PUT | `/api/admin/bi/merchants/{id}/weight` | `updateMerchantWeight` | @Parameter(description = "商家 ID", required = true | ApiResponse<MerchantWeightDTO> |
| GET | `/api/admin/bi/merchants/weights` | `getMerchantWeights` | @Parameter(description = "是否激活" | ApiResponse<List<MerchantWeightDTO>> |
| POST | `/api/admin/bi/merchants/{id}/demote` | `demoteMerchant` | @Parameter(description = "商家 ID", required = true | ApiResponse<Void> |
| POST | `/api/admin/bi/merchants/{id}/restore` | `restoreMerchant` | @Parameter(description = "商家 ID", required = true | ApiResponse<Void> |
| GET | `/api/admin/bi/merchants/stats` | `getWeightStats` |  | ApiResponse<Map<String, Object>> |
| POST | `/api/admin/bi/merchants/weights/batch-update` | `batchUpdateWeights` | @Parameter(description = "商家 ID 列表", required = true | ApiResponse<Void> |

#### `controller/api/merchant/MerchantCategoryAccessRuleController.java`（base=`/api/merchant/category-access-rules`，4 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/category-access-rules/my-qualifications` | `getMyQualifications` | @RequestParam Integer merchantId | ResponseEntity<ApiResponse<List<MerchantQualificationStatusDTO>>> |
| GET | `/api/merchant/category-access-rules/qualifications/{categoryId}` | `getQualificationByCategory` | @RequestParam Integer merchantId, @PathVariable Integer categoryId, @RequestParam String categoryType | ResponseEntity<ApiResponse<MerchantQualificationStatusDTO>> |
| POST | `/api/merchant/category-access-rules/validate` | `validateQualification` | @RequestBody @Valid QualificationValidationRequest request | ResponseEntity<ApiResponse<QualificationValidationResult>> |
| GET | `/api/merchant/category-access-rules/requirements/{categoryId}` | `getCategoryRequirements` | @PathVariable Integer categoryId, @RequestParam String categoryType | ResponseEntity<ApiResponse<List<com.petshop.dto.category.CategoryAccessRuleDTO>>> |

小计：**284 个端点**（`MerchantServiceController.java` 首条为类级 `@RequestMapping` 同名方法，实际 HTTP 端点 283 个）。

### 1.2 内部业务方法（按类列完整清单）

- `merchant/lifecycle/service/CreditScoreRuleService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/MerchantApplicationService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/MerchantCreditService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/MerchantExitService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/MerchantKYCService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/MerchantQualificationService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/MerchantTierService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/QualificationTemplateService.java`（接口，方法签名由 impl 实现，见下）
- `merchant/lifecycle/service/TierBenefitsService.java`（接口，方法签名由 impl 实现，见下）
#### `merchant/lifecycle/service/impl/CreditScoreRuleServiceImpl.java`（7 个 public 方法）
`getActiveRules()->List<CreditScoreRuleDTO>`；`getRuleList(String ruleType, Boolean isActive)->List<CreditScoreRuleDTO>`；`getRuleByIndicator(String indicator)->CreditScoreRuleDTO`；`createRule(CreditScoreRule rule)->CreditScoreRuleDTO`；`updateRule(CreditScoreRule rule)->CreditScoreRuleDTO`；`deleteRule(Long id)->void`；`toggleRuleStatus(Long id, Boolean isActive)->void`

#### `merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java`（13 个 public 方法）
`submitApplication(MerchantApplicationRequest request)->MerchantApplication`；`getApplicationById(Long id)->MerchantApplication`；`getApplicationByUserId(Long userId)->List<MerchantApplication>`；`updateApplication(MerchantApplicationRequest request)->MerchantApplication`；`withdrawApplication(Long id, String reason)->MerchantApplication`；`reviewApplication(Long id, String status, String rejectionReason, Long reviewerId)->MerchantApplication`；`searchApplications(Map<String, Object> params, int page, int size)->Page<MerchantApplication>`；`getApplicationByNo(String applicationNo)->MerchantApplication`；`getPendingApplications(int page, int size)->Page<MerchantApplication>`；`getApprovedApplications(int page, int size)->Page<MerchantApplication>`；`getRejectedApplications(int page, int size)->Page<MerchantApplication>`；`countApplicationsByStatus()->Map<String, Long>`；`batchReviewApplications(List<Long> ids, String status, String rejectionReason, Long reviewerId)->int`

#### `merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java`（9 个 public 方法）
`calculateCreditScore(Long merchantId)->MerchantCreditDTO`；`getCreditLevel(Integer score)->String`；`getCreditByMerchantId(Long merchantId)->MerchantCreditDTO`；`getCreditScoreDetail(Long merchantId)->MerchantCreditDTO`；`adjustCredit(CreditAdjustRequest request)->MerchantCreditDTO`；`getCreditList(String merchantName, String creditLevel, int pageNum, int pageSize)->List<MerchantCreditDTO>`；`getCreditStatistics()->Map<String, Object>`；`calculateAllCredits()->void`；`getCreditLogs(Long merchantId)->List<CreditScoreLogDTO>`

#### `merchant/lifecycle/service/impl/MerchantExitServiceImpl.java`（10 个 public 方法）
`applyExit(MerchantExitRequest request)->MerchantExit`；`getExitById(Long id)->MerchantExit`；`reviewExit(ExitReviewRequest request)->MerchantExit`；`freezeMerchant(ExitFreezeRequest request)->MerchantExit`；`unfreezeMerchant(Integer merchantId, Integer operatorId)->MerchantExit`；`getExitList(Map<String, Object> params, int page, int size)->Page<MerchantExit>`；`checkExitEligibility(Integer merchantId)->Map<String, Object>`；`cancelQualifications(Integer merchantId, Integer operatorId)->boolean`；`closeAccount(Integer merchantId, Integer operatorId, String closureReason)->boolean`；`autoCancelInactiveMerchants()->int`

#### `merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java`（7 个 public 方法）
`idCardOCR(IDCardOCRRequest request)->Map<String, String>`；`faceRecognition(FaceRecognitionRequest request)->Map<String, Object>`；`submitKYC(MerchantKYCRequest request)->MerchantKYC`；`getKYCById(Integer id)->MerchantKYCDTO`；`getKYCByMerchantId(Integer merchantId)->List<MerchantKYCDTO>`；`reviewKYC(Integer id, KYCReviewRequest request)->MerchantKYCDTO`；`getKYCList(int pageNum, int pageSize, String status, String kycType)->Page<MerchantKYCDTO>`

#### `merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java`（8 个 public 方法）
`uploadQualification(Long merchantId, String fileUrl, String qualificationType)->MerchantQualificationDTO`；`ocrRecognition(Long qualificationId)->String`；`submitQualification(MerchantQualificationRequest request)->MerchantQualificationDTO`；`reviewQualification(QualificationReviewRequest request)->MerchantQualificationDTO`；`getQualificationList(Long merchantId, String status)->List<MerchantQualificationDTO>`；`getExpiringQualifications(Integer days)->List<MerchantQualificationDTO>`；`getQualificationById(Long id)->MerchantQualificationDTO`；`getApprovedQualification(Long merchantId, String qualificationType)->MerchantQualificationDTO`

#### `merchant/lifecycle/service/impl/MerchantTierServiceImpl.java`（9 个 public 方法）
`getTierByMerchantId(Long merchantId)->MerchantTierDTO`；`calculateTier(Long merchantId, Integer creditScore, BigDecimal monthlyGmv)->String`；`adjustTier(TierAdjustRequest request)->MerchantTierDTO`；`updateTierBenefits(String tierLevel, List<TierBenefitsDTO> benefits)->void`；`getTierBenefits(String tierLevel)->List<TierBenefitsDTO>`；`getTierList(String tierLevel, int pageNum, int pageSize)->Map<String, Object>`；`getTierStatistics()->TierStatisticsDTO`；`autoAdjustTiers()->void`；`getTierChangeLogs(Long merchantId)->List<TierChangeLogDTO>`

#### `merchant/lifecycle/service/impl/QualificationTemplateServiceImpl.java`（4 个 public 方法）
`getTemplatesByMerchantType(String merchantType)->List<QualificationTemplateDTO>`；`getTemplateByType(String merchantType, String qualificationType)->QualificationTemplateDTO`；`getRequiredTemplates(String merchantType)->List<QualificationTemplateDTO>`；`getAllTemplates()->List<QualificationTemplateDTO>`

#### `merchant/lifecycle/service/impl/TierBenefitsServiceImpl.java`（2 个 public 方法）
`getBenefitsByTierLevel(String tierLevel)->List<TierBenefitsDTO>`；`saveOrUpdateBenefits(List<TierBenefitsDTO> benefits)->void`

#### `merchant/lifecycle/task/`（3 个定时任务方法）
`AutoCancelTask.executeAutoCancel()`（`@Scheduled(cron="0 0 2 * * ?")`）；`CreditCalculationTask.executeCreditCalculation()`（`0 0 2 * * ?`）；`TierCalculationTask.executeTierCalculation()`（`0 0 3 * * ?`）。

#### `merchant/lifecycle/config/MerchantLifecycleConfig.java`（配置对象，非业务方法）
`@ConfigurationProperties(prefix="merchant.lifecycle")`：OcrConfig(enabled=false, timeout=5000)、FaceRecognitionConfig(enabled=false, timeout=5000, similarityThreshold=0.8)、ReviewConfig(autoReviewEnabled=false, autoReviewPassScore=80, reviewTimeoutHours=48, manualReviewQualificationTypes={"ANIMAL_TREATMENT_LICENSE"})、CreditConfig(initialScore=100, minimumScore=60, positiveEventMaxScore=10, negativeEventMaxScore=20, recoveryPeriodDays=30)。

#### 关联实体 / DTO / 枚举 / Mapper（无业务方法，列出核对范围）
- `entity/Merchant*.java`（15 个）：`Merchant.java`（11 字段，`status` 默认 `"pending"`）、`MerchantApplication`、`MerchantCredit`、`MerchantExit`、`MerchantKYC`、`MerchantPermission`、`MerchantQualification`、`MerchantRole`、`MerchantSettings`、`MerchantSettlement`、`MerchantShop`、`MerchantTier`、`MerchantUser`、`bi/MerchantWeight`、`risk/MerchantQualification`；`merchant/lifecycle/entity/` 另 10 个实体（`CreditScoreLog`、`CreditScoreRule`、`MerchantApplication`、`MerchantCredit`、`MerchantKYC`、`MerchantQualification`、`MerchantTier`、`QualificationTemplate`、`TierBenefits`、`TierChangeLog`）。
- `dto/merchant/` 20 个 DTO + `merchant/lifecycle/dto/` 23 个 DTO；`merchant/lifecycle/enums/` 11 个枚举（`ApplicationStatus`、`CreditEventType`、`CreditLevel`、`ExitStatus`、`ExitType`、`KYCStatus`、`KYCType`、`MerchantType`、`QualificationType`、`ReviewStatus`、`TierLevel`）；`merchant/lifecycle/mapper/` 9 个 Mapper（继承 MyBatis-Plus BaseMapper + 自定义 `@Select`，如 `MerchantTierMapper.selectByMerchantId/countByTierLevel/selectAllTiers`、`TierChangeLogMapper.countUpgradeThisMonth/countDowngradeThisMonth`）。
- 关联依赖：`service/MerchantService.java`（209 行具体类，18 个方法：`register`、`login`、`findByEmail`、`findById`、`findAll`、`update`、`delete`、`auditMerchant`、`batchUpdateStatus`、`batchDelete`、`getMerchantDetail`、`searchMerchants`×2、`changePassword`、`updatePhone`、`updateEmail`、`findByStatus`、`getPendingMerchants`）；`service/impl/MerchantServiceImpl.java` 为 **0 字节空文件**。
---

## 2. 对应 Go 实现

### 2.1 `internal/api/handler/merchant_handler.go`（107 行，6 个方法）

| Go 方法 | 文件:行号 | 实际行为 |
|---|---|---|
| `NewMerchantHandler(svc ...*service.MerchantService)` | `merchant_handler.go:17-23` | 可变参构造；`cmd/server/main.go:86` 传入 `merchantService`（非 nil） |
| `Generic` | `merchant_handler.go:25-27` | **无真实业务逻辑**：不读请求、不读身份、不查库，恒 `response.Success(c, "success", map[string]any{})` → HTTP 200 `{"code":200,"message":"success","data":{},"success":true}` |
| `ListMerchants` | `:29-40` | `svc==nil` 时返回 `[]any{}`；否则 `svc.List` → `repo.List`（`ORDER BY id desc`），成功 200 `{"data":[]model.Merchant}` |
| `GetMerchant` | `:42-58` | 忽略 `ParseUint` 错误；`svc.Get` → `repo.Get` GORM `First(&out,id)`；`nil` 返回 404 `"merchant not found"` |
| `CreateMerchant` | `:60-75` | `svc==nil` 返回 501 `"not implemented"`；否则 `ShouldBindJSON(&model.Merchant)` + `svc.Create`（事务包裹 `repo.Create`）→ 200 `"merchant created"` |
| `UpdateMerchant` | `:77-94` | `svc==nil` 返回 200 `true`；否则绑定 JSON、覆盖 `m.ID=uint(id)`、`svc.Update` → GORM `Save`（UPSERT）→ 200 `"merchant updated"` |
| `DeleteMerchant` | `:96-107` | `svc==nil` 返回 200 `true`；否则 `svc.Delete` → GORM `Delete(&model.Merchant{}, id)`，失败返回 **400** `err.Error()` |

### 2.2 `internal/service/merchant_service.go`（55 行）、`internal/repository/merchant_repository.go`（55 行）、`internal/model/models.go`

- `MerchantService.Get/List/Create/Update/Delete`（`merchant_service.go:22-55`）：仅透传 repository，`Create/Update/Delete` 在 `s.db != nil` 时用 `db.WithTransaction` 包事务；**无任何业务校验**（无密码加密、无状态机、无资质/信用/分层/退出逻辑）。
- `MerchantRepository.Get/List/Create/Update/Delete`（`merchant_repository.go:30-55`）：`Get` 为 `First(&out,id)` 且 `ErrRecordNotFound` 返回 `nil,nil`；`List` 硬编码 `Order("id desc")`、无分页；`Update` 用 `Save(m)` 可整行覆盖/ UPSERT；`Delete` 硬删除。
- `model.Merchant`（`models.go:22-36`）：11 字段，与 Java `entity/Merchant.java:18-36` 基本一致，但 `ID uint` vs Java `Integer`、`Status string` 无默认值（Java `= "pending"`）。`model.MerchantUser`（`models.go:50-66`）仅供认证模块使用。
- **Go 不存在任何生命周期模型**：无 `MerchantApplication`、`MerchantKYC`、`MerchantQualification`、`MerchantTier`、`MerchantCredit`、`MerchantExit`、`CreditScoreRule`、`TierBenefits`、`TierChangeLog`、`QualificationTemplate` 及对应表/仓储/服务。

### 2.3 `internal/api/router.go` 中本模块 Java 端点的实际落点（283 个端点逐条核对）

| Go 路由/Handler | 对应 Java 端点数 | 证据与真实行为 |
|---|---|---|
| `merchantHandler.Generic`（`router.go:931-966`） | 36 | 全部 36 个 `merchant/lifecycle/controller/*` 端点 → 200 空 `{}` |
| `coreHandler.Handle`（`router.go:2640+` 等） | 138 | 501 `"接口尚未迁移（MIG-0060）"`（`core_handler.go:256,348-350`），少数有 `hasRequiredGet`/`hasRequiredBody` 前置 500 `"Required request parameter"`（`:242-254`） |
| `oaHandler.Handle`（`router.go:1701+`） | 52 | `oa_handler.go:67-156` 的 `handleMerchant` 按路径返回固定 `{}`/`[]`/`false`/`0`/空二进制，`c.Data(200,"application/octet-stream",[]byte{})`（`:88-90`） |
| `hisHandler.Handle`（`router.go:1848+`） | 22 | `his_handler.go:15-70` GET 恒 `data=null`，POST/PUT 缺/空 body 返回 400 `"参数验证失败"` |
| `biHandler.Handle`（`router.go:2023+`） | 7 | `bi_handler.go:15-41` 恒 200 `data={}`；`demote` 等路径缺 body 返回 500 `"Required request parameter"` |
| `coreHandler.TreatmentOrder` | 5 | `core_handler.go:361-363` 恒 501 `"治疗订单接口尚未迁移（MIG-0060）"` |
| `coreHandler.AppointmentAction` | 2 | `core_handler.go:373-375` 恒 501 `"预约状态操作接口尚未迁移（MIG-0060）"` |
| `coreHandler.{ListProducts,GetProduct,CreateProduct,UpdateProduct,DeleteProduct,ListOrders,UpdateOrder,ListAppointments}` | 13 | `core_handler.go:300-341,459-704` 通用 `product`/`order`/`appointment` 表 CRUD，见§3 |
| `authHandler.{StaffLogin,StaffRegister,MerchantUserInfo,MerchantLogout}`（`router.go:93,105` 等） | 4 | `auth_handler.go:271-345` + `auth_service.go:445-603`，**真实实现**（商品/员工认证逻辑，另见 01_auth.md） |
| `categoryHandler.MerchantQualificationsForbidden` / `MerchantRequirements` | 3 + 1 | `category_handler.go:153-160` 恒 403 `"forbidden"` / 200 `[]any{}` |

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 生命周期控制器（36 个端点）与 9 个 ServiceImpl（69 个方法）

| Java 方法（文件:行号） | Java 输入/输出/逻辑/副作用 | Go 对应 | 判定 |
|---|---|---|---|
| `MerchantApplicationController.submitApplication` (`:52-61`) → `MerchantApplicationServiceImpl.submitApplication` (`:61-77`) | 入参 `@Valid MerchantApplicationRequest`（7 个 `@NotBlank` + 手机号 `^1[3-9]\d{9}$` + `@Email`，`merchant/lifecycle/dto/MerchantApplicationRequest.java:16-48`）；校验 6 项必填（`:289-317`），`getCurrentUserId()` 硬编码 `1L`（`:413-415`），生成 `APPLY-yyyyMMdd-0001` 原子自增序号（`:325-335`），`status="pending"`、三时间戳，写 `merchant_application` 表；`@Transactional(rollbackFor=Exception.class)` | `router.go:931` → `merchant_handler.go:25-27` 200 `{}`；无 `MerchantApplication` 模型/表/服务 | **偏差（无真实业务逻辑）** |
| `getApplicationById` / `getApplicationByNo`（`:71-105`）→ `MerchantApplicationServiceImpl.getApplicationById` (`:80-85`), `getApplicationByNo` (`:201-206`) | 按 ID 或 `applicationNo` 查 `merchant_application`，不存在返回 `ApiResponse.error("申请不存在")`（Controller `:79,101`） | `router.go:932-933` → `Generic` 200 `{}` | **偏差（无真实业务逻辑）** |
| `updateApplication` (`:116-135`) → `MerchantApplicationServiceImpl.updateApplication` (`:100-120`) | 按当前用户最新申请更新；非 pending 抛 `"已审核的申请不允许修改"`；无申请抛 `"申请不存在"` | `router.go:934` → `Generic` | **偏差（无真实业务逻辑）** |
| `withdrawApplication` (`:146-157`) → `withdrawApplication` (`:124-149`) | 校验 `getCurrentUserId().equals(application.getUserId())`（否则 `"只能撤回自己的申请"`）、仅 pending、写 `status="withdrawn"`、`withdrawnReason/At` | `router.go:935` → `Generic` | **偏差（无真实业务逻辑）** |
| `reviewApplication` (`:237-251`, `@PreAuthorize("hasRole('ADMIN')")`) → `reviewApplication` (`:153-191`) | 状态仅 `approved`/`rejected`；拒绝必填 `rejectionReason`；仅 pending 可审；**approved 时 `createMerchantForApplication` 插入 `merchant` 表，状态 `"approved"`、随机 8 位明文密码**（`:342-365`，未 use `passwordEncoder`） | `router.go:938` → `Generic`；Go CRUD `CreateMerchant` 未注册且不做审批建户 | **偏差（无真实业务逻辑）** |
| `batchReviewApplications` (`:262-292`, `@PreAuthorize("hasRole('ADMIN')")`) → `batchReviewApplications` (`:257-281`) | 逐条调用 `reviewApplication`，捕获 `BusinessException` 跳过，返回成功数；空列表/非法状态/拒绝无原因返回明确错误文案 | `router.go:939` → `Generic` | **偏差（无真实业务逻辑）** |
| `getApplicationList` / `getMyApplications` / `getApplicationStatistics`（`:170-226,302-311`）→ `searchApplications` (`:194-198`), `countApplicationsByStatus` (`:236-253`) | 默认 `page=1,size=10`；`buildQueryWrapper` 支持 status/merchantType/keyword(名称或编号 LIKE)/startDate/endDate，按 `created_at DESC`；统计返回 pending/approved/rejected/total | `router.go:936-937,940` → `Generic` | **偏差（无真实业务逻辑）** |
| `MerchantCreditController` 6 端点（`MerchantCreditController.java:34-105`）→ `MerchantCreditServiceImpl` 9 方法（`MerchantCreditServiceImpl.java:20-63`） | Java Service **全空壳**：`calculateCreditScore`/`getCreditLevel`/`getCreditByMerchantId`/`getCreditScoreDetail`/`adjustCredit` 均 `return null`；`getCreditList` `List.of()`、`getCreditStatistics` `Map.of()`、`calculateAllCredits` 空 `// TODO`、`getCreditLogs` `List.of()` | `router.go:941-946` → `Generic` 200 `{}` | **缺失（Java 自身亦无实现）** |
| `MerchantKYCController.idCardOCR` / `faceRecognition`（`:39-62`）→ `MerchantKYCServiceImpl` (`:37-69`) | **Java 硬编码模拟数据**：OCR 返回 `"张三"`/`"110101199001011234"` 等 9 字段；人脸识别返回 `similarity=95.8, passed=true, confidence="high", message="人脸识别比对成功"`，忽略 request；配置 `MerchantLifecycleConfig.OcrConfig.enabled=false`、`FaceRecognitionConfig.enabled=false` 未检查 | `router.go:947-948` → `Generic` 200 `{}` | **偏差（Go 未迁移模拟逻辑，亦无开关）** |
| `submitKYC` / `getKYCById` / `getKYCByMerchantId` / `reviewKYC` / `getKYCList`（`:69-145`）→ `MerchantKYCServiceImpl` (`:73-166`) | 真实 MyBatis-Plus 读写 `merchant_kyc`：submit 置 `status="pending"`+`submissionTime`；getById 不存在抛 `"KYC 认证记录不存在"`；review 置 `reviewerId=1` 硬编码、rejected 时才写 `rejectionReason`；list 默认 `pageNum=1,pageSize=10` 按 `created_time DESC`；`convertToDTO`（`:174-191`）脱敏身份证 `前4+********+后4`（长度≥10）、银行卡 `****+后4`（长度≥8）、`statusText` 待审核/已通过/已拒绝/未知 | `router.go:949-953` → `Generic` | **偏差（无真实业务逻辑）** |
| `MerchantQualificationController` 7 端点 → `MerchantQualificationServiceImpl` 8 方法（`MerchantQualificationServiceImpl.java:20-57`） | Java service **全空壳**（`return null`/`List.of()`）；`getExpiringQualifications` 默认 `days=30`（Controller `:123`） | `router.go:954-960` → `Generic` | **缺失（Java 自身亦无实现）** |
| `MerchantTierController` 6 端点 → `MerchantTierServiceImpl` 9 方法（`MerchantTierServiceImpl.java:46-305`） | 真实 DB 逻辑：`getTierByMerchantId` 查分层+权益；`calculateTier` 按 `CreditLevel.getByScore` + `monthlyGmv`（DIAMOND: EXCELLENT 且 >100000；PLATINUM: EXCELLENT 且 >50000；GOLD: GOOD 且 >50000；SILVER: GOOD；否则 BRONZE）写 `traffic_boost`(50/40/30/20/0)、`commission_rate`(3/4/5/6/8)、`autoUpgrade/autoDowngrade=true`、`INITIAL/UPGRADE/DOWNGRADE` 变更日志；`adjustTier` 手动调整写 `MANUAL_ADJUST` 日志；`updateTierBenefits` 先删后插且 `isActive` 默认 true；`getTierStatistics` 百分比 2 位 `ROUND_HALF_UP`、平均佣金 `divide(...,0)` 无零元素保护；`autoAdjustTiers` 按 GMV 阈值 100000/50000/30000/10000 自动升降，逐条 try/catch 吞异常 | `router.go:961-966` → `Generic`；`TierCalculationTask` 无对应定时任务 | **偏差（无真实业务逻辑）** |
| `CreditScoreRuleServiceImpl` 7 方法（`:29-95`） | 真实 DB；`createRule` 默认 `isActive=true`；`convertToDTO` 将 `ruleType=="positive"` 译为 `"正面规则"` 否则 `"负面规则"` | 无 | **缺失** |
| `QualificationTemplateServiceImpl` 4 方法（`:30-75`） | 真实 DB；`getMerchantTypeDescription` 映射 `pet_food/pet_supplies/pet_service/pet_medical/pet_grooming` 为中文 | 无 | **缺失** |
| `TierBenefitsServiceImpl` 2 方法（`:32-63`） | 真实 DB；`saveOrUpdateBenefits` 按 `id` 决定 update/insert，insert 时 `isActive` 默认 true；权益类型中文映射 6 种 | 无 | **缺失** |
| `MerchantExitServiceImpl` 10 方法（`MerchantExitServiceImpl.java:20-68`） | Java **全空壳**（`return null`/`Map.of()`/`false`/`0`） | 无；`AutoCancelTask` 无对应 | **缺失（Java 自身亦无实现）** |
| 3 个 `@Scheduled` 任务（`AutoCancelTask.java:29-39`, `CreditCalculationTask.java:28-37`, `TierCalculationTask.java:28-37`） | 每日 2 点自动注销/信用计算、3 点分层调整；均 try/catch 记日志 | Go 无 cron 调度实现 | **缺失** |

### 3.2 `controller/api/Merchant*` 其余控制器

| Java 类（端点数） | Java 关键输入/输出/逻辑/副作用 | Go 落点与判定 |
|---|---|---|
| `MerchantApiController.java`（69） | `getCurrentMerchant()`（`:85-101`）从 `SecurityContextHolder` 取 `UserDetails.username` 按 `merchant.phone` 查商家，未登录抛 `"未授权访问，请先登录"`、查不到抛 `"商家不存在"`；服务类型白名单 `grooming/medical/boarding/training/transportation/funeral/other`（`:219,264,327`）；预约状态仅 `pending/confirmed/completed/cancelled` 且校验状态流转（`:544-572`）；订单核销需验证码（`:860`）、物流需三字段（`:950`）；分页默认 `page=1,size=10`、最近列表 `limit=5`、导出 `format=excel` | **138 端点落 `coreHandler.Handle`（501 `"接口尚未迁移（MIG-0060）"`）**；13 端点落 `coreHandler` 通用 CRUD（见§3.3）；`AppointmentAction` 2 端点 501；**判定：偏差/缺失** |
| `MerchantOaController.java`（52） | 审批/公文/会议/任务/资料/提醒/报表导出，全部 `@RequestParam`/`@RequestBody` | `oaHandler.handleMerchant`（`oa_handler.go:84-156`）返回固定 `{}`/`[]`/`false`/`0`/空二进制（`:88-90`），审批创建恒 `0`（`:96-98`）、统计导出空文件；**判定：偏差（无真实业务逻辑）** |
| `MerchantHisExaminationController.java`（22） | 检验项目、申请、结果、报告、统计；Service `HisExaminationServiceImpl.java:21-133` 全空壳（`return null`/`false`/`0L`） | `hisHandler.Handle`（`his_handler.go:15-70`）POST/PUT 空 body 400，其余 `data=null`；**判定：缺失（Java 自身亦无实现）** |
| `MerchantMedicalApiController.java`（42） | 病历 SOAP notes、处方、检查、转诊、治疗单、住院、手术室；底层 `His*ServiceImpl` 全空壳 | 33 落 `coreHandler.Handle` 501；5 落 `coreHandler.TreatmentOrder` 501；4 无匹配（SOAP/complete/archive/deleteAttachment）；**判定：缺失** |
| `MerchantShopController.java`（8）| 店铺信息/资质（类型 1-营业执照、2-食品经营许可证、3-动物防疫合格证、4-其他）/营业状态 | `coreHandler.Handle` 501（如 `router.go:2774-2775`）；**判定：缺失** |
| `MerchantStaffController.java`（8）、`MerchantRoleController.java`（7）、`MerchantPermissionController.java`（3） | 员工 CRUD/角色权限；对应 `service/impl/MerchantUserServiceImpl.java`、`MerchantRoleServiceImpl.java`、`MerchantPermissionServiceImpl.java` 大量 `return null`/`false` 空壳 | `router.go:2782-2789` 等 → `coreHandler.Handle` 501；**判定：缺失** |
| `MerchantServiceController.java`（7） | 批量上下架/删除、定价、预约规则，均需 `Authentication` | `coreHandler.Handle` 501；**判定：缺失** |
| `MerchantSettlementController.java`（8） | `/api/v1/settlements/*` 结算单生成/确认/异议/处理/统计 | `router.go:3112-3119` → `coreHandler.Handle` 501；**判定：缺失** |
| `MerchantWeightController.java`（7） | `/api/admin/bi/merchants/*` 商家权重/降级/恢复/统计 | `biHandler.Handle` 恒 200 `{}`，缺 body 500；**判定：偏差（无真实业务逻辑）** |
| `MerchantCategoryAccessRuleController.java`（4） | 类目准入资质/校验/要求 | `category_handler.go:153-160`：3 条 403 `"forbidden"`、1 条 200 `[]any{}`；**判定：偏差（固定拒绝/空列表）** |
| `MerchantAuthController.java`（4） | `staffLogin/staffRegister/getMerchantUserInfo/logout` → `AuthService` 真实逻辑 | `auth_handler.go:271-345` + `auth_service.go:445-603`；**判定：部分实现（见 01_auth.md）**；差异：Java `logout()` 清空当前会话，Go `MerchantLogout()` 返回 `map[string]bool` |

### 3.3 Go `merchant_handler.go` 5 个 CRUD 方法与 Java 的对照

| Go 方法 | Java 对应端点 | 对照结论 |
|---|---|---|
| `ListMerchants`（`:29-40`） | `MerchantController.getMerchants`（Java 按 `status` 等过滤、只返回 `approved` 搜索结果）；`MerchantApiController` 无此全量列表 | **仅签名**：Go `repo.List` 返回全表 `ORDER BY id desc`、无分页、无状态过滤、不读认证身份；且 `router.go` **未注册该 handler** |
| `GetMerchant`（`:42-58`） | `MerchantController.getMerchantById` / `MerchantApiController.getProfile` | **仅签名**：Go 按 `:id` 查且忽略 `ParseUint` 错误（非法 id→0→`First(&out,0)`→404 `"merchant not found"`），Java `getProfile` 从 JWT/phone 解析商户并抛 `"未授权访问，请先登录"`/`"商家不存在"`；未注册路由 |
| `CreateMerchant`（`:60-75`） | `MerchantService.register` / `MerchantApplicationServiceImpl.createMerchantForApplication` | **仅签名**：Go 直接 `ShouldBindJSON(&model.Merchant)` 落库，无密码 `passwordEncoder.encode`、无 `status="pending"` 默认值、无邮箱唯一校验、无注册审核；未注册路由 |
| `UpdateMerchant`（`:77-94`） | `MerchantApiController.updateProfile/updateInfo` | **仅签名**：Go GORM `Save` 整行覆盖（可把 `password`/`status` 置空或提权为 `approved`），无归属校验；未注册路由 |
| `DeleteMerchant`（`:96-107`） | Java 无对应公开删除端点 | **仅签名（凭空造出）**：硬删除、失败返回 400，未注册路由 |

**真实实现方法数统计**：`merchant_handler.go`/`merchant_service.go`/`merchant_repository.go` 中仅 5 个 CRUD 具备真实 DB 读写（且全部未注册路由，运行期不可达）；36 条生命周期路由全部 `Generic` 空返回；`authHandler` 4 个商家认证方法属认证模块真实实现（不在本模块清单内）。
---

## 4. Java 有、Go 无的功能

1. **完整商户生命周期模型与表**：`merchant_application`、`merchant_kyc`、`merchant_qualification`、`merchant_tier`、`merchant_credit`、`merchant_exit`、`credit_score_rule`、`credit_score_log`、`qualification_template`、`tier_benefits`、`tier_log_change` 均无 Go model/repository/service。
2. **入驻申请全流程**：`APPLY-yyyyMMdd-0001` 编号生成、6 项必填校验、撤回归属与 pending 校验、审核 approved/rejected 状态机、拒绝原因必填、审核通过后自动创建 `merchant` 并生成 8 位随机密码、批量审核跳过失败项、按状态/类型/关键字/日期分页统计。
3. **KYC 认证**：OCR 9 字段模拟识别、人脸识别 `similarity=95.8` 模拟、提交/审核/分页查询、身份证/银行卡脱敏、状态中文映射。
4. **商户分层与权益**：`determineTierByCreditAndGmv` 5 级判定、`traffic_boost`/`commission_rate` 映射、升降级日志、`manual_adjust`、`autoAdjustTiers` GMV 阈值自动调整、权益先删后插、统计百分比与平均佣金。
5. **信用评分规则 / 资质模板 / 分层权益 CRUD**：`CreditScoreRuleServiceImpl` 7 方法、`QualificationTemplateServiceImpl` 4 方法、`TierBenefitsServiceImpl` 2 方法。
6. **定时任务**：`AutoCancelTask`（180 天无订单自动注销，cron `0 0 2 * * ?`）、`CreditCalculationTask`（`0 0 2 * * ?`）、`TierCalculationTask`（`0 0 3 * * ?`）。
7. **配置对象**：`MerchantLifecycleConfig`（OCR/人脸开关与超时、审核阈值 80/48h、人工审核资质 `ANIMAL_TREATMENT_LICENSE`、信用初始 100/最低 60/加扣分上限 10/20、恢复周期 30 天）全部无 Go 对应配置。
8. **商家端业务 API**：`MerchantApiController` 69 端点（资料/服务/预约/订单/商品/类目/评价/改密/绑手机/看板/营收导出/设置/排班/时段/排队叫号）、`MerchantOaController` 52 端点、`MerchantShopController` 8 端点、`MerchantStaffController` 8 端点、`MerchantRoleController` 7 端点、`MerchantSettlementController` 8 端点、`MerchantWeightController` 7 端点、`MerchantCategoryAccessRuleController` 4 端点、`MerchantHisExaminationController` 22 端点、`MerchantMedicalApiController` 42 端点。
9. **11 个枚举与 43 个 DTO 的字段/校验约束**：如 `MerchantApplicationRequest` 的 `@NotBlank/@Email/@Pattern`、`ApplicationStatus` 等枚举状态值。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 路由/Handler | 文件:行号 | 返回内容 | 判定 |
|---|---|---|---|
| 36 条生命周期路由（`router.go:931-966`） | `merchant_handler.go:25-27` | HTTP 200 `{"code":200,"message":"success","data":{},"success":true}` | **无真实业务逻辑** |
| 52 条 `/api/merchant/oa/*` 路由 | `oa_handler.go:67-156` | 统计 `{}`、dashboard `{"pendingApprovals":0,"myTasks":0,"unreadReminders":0,"myMaterials":0}`、导出 `c.Data(200,"application/octet-stream",[]byte{})`（`:88-90`）、审批创建 `0`（`:96-98`）、审批/公文/资料操作 `false`（`:105-134`） | **无真实业务逻辑** |
| 138 条落 `coreHandler.Handle` 的商家路由 | `core_handler.go:238-257,348-350` | HTTP 501 `{"code":501,"message":"接口尚未迁移（MIG-0060）","data":null,"success":false}`；部分缺参前置 HTTP 500 `{"code":500,"message":"Required request parameter"}` | **无真实业务逻辑** |
| 7 条 `biHandler.Handle` 权重路由 | `bi_handler.go:15-41` | 200 `data={}`；`demote` 缺 body → 500 `"Required request parameter"` | **无真实业务逻辑** |
| 4 条类目准入路由 | `category_handler.go:153-160` | 3 条 403 `"forbidden"`、1 条 200 `[]any{}` | **无真实业务逻辑** |
| 22 条检验路由 | `his_handler.go:50-69` | POST/PUT 空 body → 400 `"参数验证失败"`；其余 200 `data=null` / `{}` / `[]` | **无真实业务逻辑** |
| 5 条 `coreHandler.TreatmentOrder` + 2 条 `AppointmentAction` | `core_handler.go:361-363,373-375` | 501 `"治疗订单接口尚未迁移（MIG-0060）"` / `"预约状态操作接口尚未迁移（MIG-0060）"` | **无真实业务逻辑** |
| `MerchantHandler.Generic` 自身 | `merchant_handler.go:25-27` | 200 `{}`，不读 `h.svc`、不读 `c.Param`、不读 query/body | **无真实业务逻辑** |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

### 6.1 Go 侧

- `merchant_handler.go:25-27` `Generic` 恒返回空 map；`:30-33,43-46,61-64,78-81,97-100` 5 处 `if h.svc == nil` 分支返回空数组/`nil`/501/`true`（`cmd/server/main.go:86` 实际已注入非 nil，属死分支但掩盖未注册问题）。
- `merchant_handler.go:47,82,101` 三处 `id, _ := strconv.ParseUint(...)` 忽略错误，非法 id 静默变 0。
- `merchant_repository.go:41` 硬编码 `Order("id desc")`、无 LIMIT/OFFSET；`:50` `Save(m)` 可 UPSERT 并覆盖 `password`/`status`。
- `merchant_service.go:31,40,49` `if s.db == nil` 绕过事务；业务校验全部缺失。
- `models.go:31` `Merchant.Status` 无默认 `"pending"`。
- `oa_handler.go:88-90` 返回空二进制；`:96-98` 创建审批恒 `0`；`:105-134` 恒 `false`。
- `bi_handler.go:20-33` 用 `strings.Contains(path, "demote")` 等子串硬编码模拟缺参 500。
- `category_handler.go:157-159` 恒 403 `"forbidden"`（与 Java `"用户类型不正确"`/`"权限不足"` 文案不同）。

### 6.2 Java 侧存量空壳/硬编码（用于判定基线）

- `service/impl/MerchantServiceImpl.java` **0 字节空文件**（实际服务类为 `service/MerchantService.java`）。
- `MerchantCreditServiceImpl.java:20-63` 9 方法全部 `return null`/`List.of()`/`Map.of()`/空 `// TODO`（`:57`）。
- `MerchantExitServiceImpl.java:20-68` 10 方法全部 `return null`/`Map.of()`/`false`/`0`。
- `MerchantQualificationServiceImpl.java:20-57` 8 方法全部 `return null`/`List.of()`。
- `MerchantKYCServiceImpl.java:42-50` OCR 硬编码 `"张三"`/`"110101199001011234"`/`"北京市公安局朝阳分局"`；`:62-65` 人脸硬编码 `95.8 / passed=true`；`:379` 审核人硬编码 `reviewerId=1`。
- `MerchantApplicationServiceImpl.java:413-415` `getCurrentUserId()` 硬编码 `1L`；`:358-365` 随机密码用 `Math.random()` 生成 **明文** 8 位且未调用 `passwordEncoder`。
- `MerchantApplicationServiceImpl.java:68` 使用小写 `"pending"`，但 `merchant/lifecycle/enums/ApplicationStatus.java` 枚举为大写 `"PENDING"`（Java 侧状态大小写不一致）。
- `MerchantLifecycleConfig.java:47,79,116` OCR/人脸/自动审核开关默认 `false`，但 `MerchantKYCServiceImpl` 未读取配置即返回模拟成功。
- `MerchantTierServiceImpl.java:255-259` `avgCommission` 在 `allTiers` 为空时 `BigDecimal.divide(0)` 会抛 `ArithmeticException`。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| Java 条件/默认值/边界（源码位置） | Go 现状 | 迁移判定 |
|---|---|---|
| `MerchantApplicationRequest` `@NotBlank` 7 项、`@Pattern("^1[3-9]\\d{9}$")`、`@Email`（`dto/MerchantApplicationRequest.java:16-48`）+ `validateApplicationRequest` 6 项必填（`:289-317`） | `router.go:931` → `Generic` 不解析 body，无任何校验 | **未迁移** |
| 申请编号 `APPLY-yyyyMMdd-%04d`，`AtomicInteger` 从 1 递增，>9999 回绕（`:52,57,325-335`） | 无 | **未迁移** |
| 申请状态机：仅 `pending` 可改/撤回/审核；审核仅 `approved`/`rejected`；拒绝必填原因；撤回须本人；审核通过自动建户（`:109,134-140,158-188`） | 无 | **未迁移** |
| `@PreAuthorize("hasRole('ADMIN')")` 3 处（`MerchantApplicationController.java:238,263,303`） | `router.go:927-929` 仅 `JWTAuth`+`RoleByPath()`，按 `/api/admin` 前缀粗判 `role=="admin"||UserType=="admin"`（`middleware/auth.go:187-215`），`Generic` 不读身份 | **未迁移（仅粗粒度前缀）** |
| `MerchantApiController.getCurrentMerchant()` 从 `SecurityContextHolder` 取 `username` 按 `merchant.phone` 查（`MerchantApiController.java:85-101`） | `coreHandler.Handle` 不读身份；`merchantHandler.GetMerchant` 按 `:id` 查、忽略 JWT；`merchantHandler` CRUD 未注册 | **未迁移 + 归属校验缺失** |
| 服务类型白名单 `grooming/medical/boarding/training/transportation/funeral/other`（`:219,264,327`）；预约状态 `pending/confirmed/completed/cancelled` 及流转（`:544-572`）；订单核销验证码（`:860`）；物流三字段（`:950`） | 无对应校验；`coreHandler.updateProduct` 直接把 `{"status":"..."}` 绑定到 `model.Product` 并整行更新（`core_handler.go:498-524`） | **未迁移 + 语义破坏** |
| `status="pending"` 默认（`entity/Merchant.java:32`）、`MerchantService.register` 密码 `passwordEncoder.encode`（`service/MerchantService.java:22-28`）、`login` 要求 `"approved"`（`:30-39`）、`changePassword` 旧密码校验+新密码≥6 位（`:146-163`）、`updateEmail` 邮箱唯一（`:174-187`） | `models.go:22-36` 无默认值；未注册的 `CreateMerchant`/`UpdateMerchant` 不加密密码、无状态校验、无唯一性校验 | **未迁移** |
| KYC 脱敏：身份证≥10 位 `前4+********+后4`、银行卡≥8 位 `****+后4`、`statusText` 映射（`MerchantKYCServiceImpl.java:174-209`） | 无 | **未迁移** |
| KYC 审核 `reviewerId=1`、仅 rejected 写 `rejectionReason`（`:118-139`）；列表 `pageNum=1,pageSize=10,created_time DESC`（`:142-166`） | 无 | **未迁移** |
| 分层判定阈值 `CreditLevel` 90/80/70/60 + GMV 100000/50000/30000/10000；`traffic_boost` 50/40/30/20/0；`commission_rate` 3/4/5/6/8；`autoAdjustTiers` 逐条吞异常（`MerchantTierServiceImpl.java:270-297,307-379`） | 无 | **未迁移** |
| 分页默认值：`MerchantApplicationController.java:174-175,205-206` `page=1,size=10`；`MerchantTierController.java:79-80` `pageNum=1,pageSize=10`；`MerchantKYCController.java:135-137` `pageNum=1,pageSize=10`；`MerchantQualificationController.java:123` `days=30` | 无分页；`merchant_repository.go:41` 全表 `ORDER BY id desc` | **未迁移** |
| `MerchantLifecycleConfig` 全部默认值（OCR enabled=false/timeout=5000、人脸阈值 0.8、autoReviewPassScore=80、reviewTimeoutHours=48、initialScore=100/minimumScore=60、positiveEventMaxScore=10/negativeEventMaxScore=20、recoveryPeriodDays=30） | 无 | **未迁移** |
| 3 个 `@Scheduled` cron 与 180 天无订单自动注销注释（`AutoCancelTask.java:12,29`） | 无 cron | **未迁移** |
| `MerchantApplicationController.java:79,101,125,157,251,292` 业务失败 HTTP 200 + body `ApiResponse.error(...)`（中文文案） | `Generic` 恒 200 `success`；`coreHandler.Handle` 501 `"接口尚未迁移（MIG-0060）"`；`CreateMerchant` 501 `"not implemented"`；`DeleteMerchant` 失败 400；错误契约完全不同 | **未迁移 + 契约分裂** |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **生命周期 36 端点被折叠为单一 `Generic` 空实现**：`router.go:931-966` 将 5 个独立 Controller 的 36 个业务端点全部路由到 `merchant_handler.go:25-27`，失去路径区分、参数解析、权限与副作用。
2. **商家主档 CRUD 被凭空拆出但未接入路由**：`MerchantHandler` 的 5 个 CRUD（`:29-107`）+ `MerchantService` + `MerchantRepository` 全链路存在，却在 `router.go` 中零注册；Java 的 `MerchantController.getMerchantById` 等反而落到 `coreHandler.Handle` 501。形成「有实现无路由、有路由无实现」的倒挂。
3. **商家资料/商品/预约/订单操作语义被通用 CRUD 替换**：`MerchantApiController` 的 `getCurrentMerchant()` 身份归属、状态流转、验证码核销被 `core_handler.go:459-704` 的裸表 CRUD 取代；例如 `PUT /api/merchant/products/{id}/status` 会把仅含 `status` 的 body 绑定为完整 `model.Product` 并 `Save`，其余字段被零值覆盖。
4. **商家 OA 52 端点被合并进 `oaHandler.handleMerchant` 的路径前缀分支**（`oa_handler.go:84-156`），与 admin OA 的内存 map 逻辑（`handleAdmin`）分离，商家侧完全无状态。
5. **类目准入 4 端点被拆到 `categoryHandler`**：3 条恒 403 `"forbidden"`、1 条恒 200 `[]`，Java 中对应 `MerchantCategoryAccessRuleController` 的 4 个不同查询/校验语义被抹平。
6. **商家认证 4 端点被归到 `authHandler`**：属于认证模块真实实现，相对 Java `AuthService` 是功能拆分而非合并；`logout` 语义从 Java `authService.logout()` 变为 Go `MerchantLogout()`。
7. **响应协议变化**：Java `ApiResponse{code,message,data}`（无 `success` 字段，`dto/ApiResponse.java`）→ Go `pkg/response.Envelope{code,message,data,success}`；Go 业务失败混用 501/403/500/400，与 Java HTTP 200 + body code 不一致。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **36 条生命周期路由全部指向同一个空 `Generic`，且 `Generic` 不使用已注入的 `h.svc`**（`merchant_handler.go:25-27` vs `cmd/server/main.go:86`）：注入链完整但调用链在 handler 处断裂。
- **`MerchantHandler` 5 个真实 CRUD 全链路（handler→service→repository→db）从未被 `router.go` 引用**：全项目 `grep` 仅见定义与测试构造（`auth_handler_test.go:58` 用无参 `NewMerchantHandler()`），属于悬空实现。
- **同一 `/api/merchant/*` 域被 7 个不同 handler 瓜分**：`merchantHandler.Generic`、`coreHandler.Handle`/通用 CRUD、`oaHandler.Handle`、`hisHandler.Handle`、`biHandler.Handle`、`categoryHandler.*`、`authHandler.*`，错误文案/状态码各成体系（501 `"接口尚未迁移（MIG-0060）"`、501 `"not implemented"`、403 `"forbidden"`、200 `{}`、200 `data=null`）。
- **`MerchantApplicationServiceImpl.reviewApplication` 审核通过会插入 `merchant` 表（`MerchantApplicationServiceImpl.java:186-188,342-351`），而 Go 的 `CreateMerchant` 与审核路由互不连通**：即使将来实现两者，仍缺少审核→建户→初始密码下发链路。
- **重复中间件**：`router.go:927-929` 与全局中间件（若已挂）可能重复执行 `JWTAuth`+`RoleByPath`；且 `RoleByPath` 只按 `/api/admin`、`/api/merchant` 前缀粗判，无法替代 Java 的 `@PreAuthorize("hasRole('ADMIN')")` 与 `@RequirePermission`。
- **Java 侧自身断裂**：`MerchantApplicationServiceImpl.createMerchantForApplication` 生成明文随机密码且从不使用 `passwordEncoder`（`:345,358-365`），商户审核通过后无法用该密码通过 `MerchantService.login` 的 `passwordEncoder.matches` 校验；`service/impl/MerchantServiceImpl.java` 为 0 字节空文件。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| `merchant/lifecycle/entity/*` 10 个实体与 `entity/Merchant*.java` 15 个实体（含两个同名不同包的 `MerchantApplication`/`MerchantCredit`/`MerchantKYC`/`MerchantQualification`/`MerchantTier`）实际对应哪几张数据库表 | 待验证 | 已逐文件确认存在重复类名与不同字段定义，未逐行核对 Flyway 迁移脚本与 `@TableName` 确定权威表结构 |
| `MerchantApiController` 69 端点中落 `coreHandler` 通用 CRUD 的 13 条路径在真实 HTTP 下的行为 | 待验证 | 已读 `core_handler.go:459-704` 的 `parseID`/`handleProduct`/`handleOrder`/`handleAppointment`；未启动服务实测 `PUT /api/merchant/products/{id}/status` 等路径对整行的覆盖效果 |
| `MerchantOaController` 52 端点与 `oa_handler.go:84-156` 返回形状的逐条一致性 | 待验证 | 已核对 `handleMerchant` 全部分支与默认 `{}`/`nil`/`false`；未逐条发起 52 次 HTTP 请求比对文案 |
| `merchant/lifecycle/mapper/*.java` 自定义 `@Select` 方法总数与 XML 绑定情况 | 待验证 | 已确认 9 个 Mapper 与 `MerchantTierMapper.selectByMerchantId` 等主要方法；未展开全部 `@Select` 注解逐条比对 SQL |
| `MerchantApplicationServiceImpl` 中 `status="pending"`（小写）与 `ApplicationStatus.PENDING`（大写）在数据库运行期的实际匹配情况 | 待验证 | 静态已确认大小写不一致；未实测数据库排序规则是否大小写不敏感 |
| `ListMerchants`/`GetMerchant`/`CreateMerchant`/`UpdateMerchant`/`DeleteMerchant` 是否通过非 `router.go` 文件动态注册 | 待验证 | 已全项目 `grep` 未发现路由注册，仅靠静态分析判定为不可达；需启动服务枚举 Gin 路由表确认 |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：Java 本模块共 **284 个对外端点**（含 1 条类级 `@RequestMapping` 重复计数，实际 283 个 HTTP 端点）+ `merchant/lifecycle/service/impl` **69 个业务方法** + `task` **3 个定时任务** + 关联 `service/MerchantService.java` **18 个方法** = **373 项**（其中 Java 自身有真实 DB/业务实现的约 **162 项**：`MerchantApplicationServiceImpl` 13、`MerchantTierServiceImpl` 9、`MerchantKYCServiceImpl` 5（另 2 个为硬编码模拟）、`CreditScoreRuleServiceImpl` 7、`QualificationTemplateServiceImpl` 4、`TierBenefitsServiceImpl` 2、`MerchantService` 18、`MerchantAuthController` 4 及 `MerchantApiController` 等控制器中的校验/计算逻辑；`MerchantCreditServiceImpl` 9、`MerchantExitServiceImpl` 10、`MerchantQualificationServiceImpl` 8、`HisExaminationServiceImpl` 22 等均为 Java 空壳）。Go 侧针对本模块有**真实数据库读写的仅 5 个 CRUD 方法**（`merchant_handler.go:29-107`→`merchant_service.go:22-55`→`merchant_repository.go:30-55`），但**全部未注册路由、运行期不可达**；实际 HTTP 可达的 283 条路由中，`authHandler` 4 条属认证模块真实实现，其余 279 条中 **36 条 `Generic` 空 `{}`、138 条 `coreHandler.Handle` 501、52 条 `oaHandler` 固定返回、22 条 `hisHandler` 固定返回、7 条 `biHandler` 固定返回、4 条 `categoryHandler` 固定 403/空列表、19 条 `coreHandler` 通用 CRUD/501**。按「Java 真实业务方法」计迁移率 **0%**（生命周期 36 端点 + 9 个 ServiceImpl 69 方法 + 3 个定时任务全部无迁移）；按「Java 端点总数」计真实迁移仅 **4/283（1.4%，且属认证模块）**。
- **迁移状态**：**几乎完全未迁移**。Go 仅有 `merchant` 主档单表的 5 个悬空 CRUD 与 36 条指向 `Generic` 空返回的生命周期路由；入驻申请、审核建户、KYC、资质、信用分、分层权益、退出注销、定时任务、商家 OA、店铺/员工/角色/结算/权重/类目准入全部缺失或固定返回。Java 侧自身也存在credit/exit/qualification/examination 服务大面积空壳、OCR/人脸硬编码模拟、明文随机密码与枚举大小写不一致等存量缺陷。
- **P0 缺陷清单**：
  1. `router.go:931-966` 36 条生命周期端点全部指向 `merchant_handler.go:25-27 Generic`，恒返回 200 `{"message":"success","data":{}}`；入驻申请、审核、KYC、资质、信用、分层全部无业务实现。
  2. `merchant_handler.go:29-107` 5 个真实 CRUD 与 `merchant_service.go`/`merchant_repository.go` 全链路未注册任何路由，运行期不可达；注入 `merchantService`（`cmd/server/main.go:86`）在 `Generic` 中完全未使用。
  3. `router.go:2640+` 等 138 条商家端点经 `coreHandler.Handle` 返回 501 `"接口尚未迁移（MIG-0060）"`（`core_handler.go:256`）；`MerchantApiController` 69 端点中的资料/订单/商品/排班/叫号/统计导出全部不可用。
  4. `oa_handler.go:84-156` 52 条商家 OA 端点恒返回 `{}`/`[]`/`false`/`0`/空二进制，审批创建恒 `0`、审批/公文操作恒 `false`，无任何持久化与副作用。
  5. 审核通过自动建户链路（`MerchantApplicationServiceImpl.java:186-188,342-365`）与 3 个 `@Scheduled` 定时任务在 Go 完全缺失；且 Java 侧生成的 8 位明文随机密码未经过 `passwordEncoder`，与 `MerchantService.login` 不兼容。
  6. `core_handler.go:498-524` 等通用 CRUD 把 `PUT /api/merchant/products/{id}/status` 等仅含 `status` 的请求体绑定为完整 `model.Product` 并 `Save`，破坏商品/订单/预约整行数据；且无 `getCurrentMerchant()` 归属校验（Java `MerchantApiController.java:85-101`）。
- **P1 缺陷清单**：
  1. `merchant_handler.go:30-33,43-46,61-64,78-81,97-100` 5 处 `h.svc == nil` 死分支返回不一致（空数组/`nil`/501/`true`）；`:47,82,101` 忽略 `ParseUint` 错误，非法 id 静默变 0。
  2. `merchant_repository.go:41,50,54` 无分页全表查询、`Save` 可 UPSERT 覆写 `password`/`status`、硬删除；`models.go:31` 缺 `status="pending"` 默认值。
  3. 错误契约分裂：Java HTTP 200 + `ApiResponse.error(中文文案)` vs Go 501 `"接口尚未迁移（MIG-0060）"` / 501 `"not implemented"` / 403 `"forbidden"` / 500 `"Required request parameter"` / 200 空 `{}`；`pkg/response/response.go:10-15` 额外多出 `success` 字段。
  4. `category_handler.go:153-160` 3 条类目准入路由恒 403 `"forbidden"`、1 条恒 200 `[]`，与 Java `MerchantCategoryAccessRuleController` 4 个业务查询/校验无关。
  5. `MerchantApiController.java:219,264,327,544-572,860,950` 的白名单/状态流转/验证码/物流完整性校验，以及 `service/MerchantService.java:146-187` 的旧密码与邮箱唯一校验，在 Go 均未迁移。
  6. Java 存量空壳：`MerchantCreditServiceImpl`、`MerchantExitServiceImpl`、`MerchantQualificationServiceImpl` 共 27 个方法全空；`service/impl/MerchantServiceImpl.java` 0 字节；`MerchantLifecycleConfig` 的 OCR/人脸/自动审核开关未被 `MerchantKYCServiceImpl` 读取。
  7. `MerchantApplicationServiceImpl.java:255-259`（Tier 统计平均佣金）对空列表 `divide(0)` 存在 ArithmeticException；`MerchantApplicationServiceImpl.java:68` 小写 `"pending"` 与 `ApplicationStatus.PENDING` 大写不一致。
