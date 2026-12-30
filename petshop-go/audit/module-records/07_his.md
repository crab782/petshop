# 模块 07：HIS 宠物医疗——逐方法源码对照审计

审计对象：Java 源码 `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`；已逐文件打开源码补正清单遗漏的 4 条端点。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（按类列完整清单）

#### `controller/api/HisDrugController.java`（base=`/api/merchant/his`，22 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/his/drug-categories` | `getDrugCategories` | @Parameter(description = "父分类 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/drug-categories` | `createDrugCategory` | @RequestBody HisDrugCategory category, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| PUT | `/api/merchant/his/drug-categories/{id}` | `updateDrugCategory` | @PathVariable Long id, @RequestBody HisDrugCategory category | ApiResponse<?> |
| DELETE | `/api/merchant/his/drug-categories/{id}` | `deleteDrugCategory` | @Parameter(description = "药品分类 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/drugs` | `createDrug` | @RequestBody HisDrug drug, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| PUT | `/api/merchant/his/drugs/{id}` | `updateDrug` | @PathVariable Long id, @RequestBody HisDrug drug | ApiResponse<?> |
| GET | `/api/merchant/his/drugs` | `getDrugs` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/drugs/{id}` | `getDrug` | @Parameter(description = "药品 ID" | ApiResponse<?> |
| DELETE | `/api/merchant/his/drugs/{id}` | `deleteDrug` | @Parameter(description = "药品 ID" | ApiResponse<?> |
| GET | `/api/merchant/his/drug-inventory` | `getDrugInventory` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/drug-inventory/{id}` | `getDrugInventoryById` | @Parameter(description = "库存 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/drug-inbound` | `createDrugInbound` | @RequestBody HisDrugInbound inbound, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| GET | `/api/merchant/his/drug-inbound` | `getDrugInbounds` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| POST | `/api/merchant/his/drug-inbound/{id}/confirm` | `confirmDrugInbound` | @PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| POST | `/api/merchant/his/drug-outbound` | `createDrugOutbound` | @RequestBody HisDrugOutbound outbound, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| GET | `/api/merchant/his/drug-outbound` | `getDrugOutbounds` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| POST | `/api/merchant/his/drug-outbound/{id}/confirm` | `confirmDrugOutbound` | @PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| GET | `/api/merchant/his/drug-stock-warnings` | `getDrugStockWarnings` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/drug-expiry-warnings` | `getDrugExpiryWarnings` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| POST | `/api/merchant/his/drug-stock-warnings/{id}/handle` | `handleStockWarning` | @PathVariable Long id, @Parameter(description = "处理状态" | ApiResponse<?> |
| POST | `/api/merchant/his/prescription-audit` | `auditPrescription` | @Parameter(description = "处方 ID" | ApiResponse<?> |
| GET | `/api/merchant/his/drug-stats` | `getDrugStats` | @Parameter(description = "开始日期" | ApiResponse<?> |

#### `controller/api/HisMedicalRecordController.java`（base=`/api/merchant/medical-records`，21 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/merchant/medical-records` | `createMedicalRecord` | @RequestBody HisMedicalRecordCreateRequest request, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| PUT | `/api/merchant/medical-records/{id}` | `updateMedicalRecord` | @PathVariable Long id, @RequestBody HisMedicalRecordUpdateRequest request, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/medical-records/{id}` | `getMedicalRecord` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/medical-records/number/{recordNumber}` | `getMedicalRecordByNumber` | @PathVariable String recordNumber, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/medical-records/search` | `searchMedicalRecords` | @ModelAttribute HisMedicalRecordSearchRequest request, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/medical-records/pet/{petId}` | `getMedicalRecordsByPetId` | @PathVariable Long petId, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| DELETE | `/api/merchant/medical-records/{id}` | `deleteMedicalRecord` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/archive` | `archiveMedicalRecord` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/batch-archive` | `batchArchiveMedicalRecords` | @RequestBody List<Long> ids, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/unarchive` | `unarchiveMedicalRecord` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/complete` | `completeMedicalRecord` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/medical-records/pending-archive` | `getPendingArchiveRecords` | @RequestParam(defaultValue = "30" | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/attachments` | `uploadAttachment` | @PathVariable Long id, @RequestParam("attachmentType" | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/medical-records/{id}/attachments` | `getAttachments` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| DELETE | `/api/merchant/medical-records/attachments/{attachmentId}` | `deleteAttachment` | @PathVariable Long attachmentId, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| DELETE | `/api/merchant/medical-records/{id}/permissions/{userId}` | `revokePermission` | @PathVariable Long id, @PathVariable Long userId, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/medical-records/{id}/permissions` | `getPermissions` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/sync` | `syncMedicalRecord` | @PathVariable Long id, @RequestParam Long targetMerchantId, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/print` | `printMedicalRecord` | @PathVariable Long id, @RequestBody HisMedicalRecordPrintRequest request, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/permissions` | `addPermission` | @PathVariable Long id, @RequestBody HisMedicalRecordPermissionRequest request, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/medical-records/{id}/sync-to-user` | `syncMedicalRecordToUser` | @PathVariable Long id, @RequestBody HisMedicalRecordSyncRequest request, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |

#### `controller/api/HisSurgeryController.java`（base=`/api/merchant/his`，24 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/his/surgery-rooms` | `getSurgeryRooms` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-rooms/{id}` | `getSurgeryRoom` | @Parameter(description = "手术室 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/surgery-rooms` | `createSurgeryRoom` | @RequestBody HisSurgeryRoom surgeryRoom, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| PUT | `/api/merchant/his/surgery-rooms/{id}` | `updateSurgeryRoom` | @PathVariable Long id, @RequestBody HisSurgeryRoom surgeryRoom | ApiResponse<?> |
| DELETE | `/api/merchant/his/surgery-rooms/{id}` | `deleteSurgeryRoom` | @Parameter(description = "手术室 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/surgery-appointments` | `createSurgeryAppointment` | @RequestBody HisSurgeryAppointment appointment, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| PUT | `/api/merchant/his/surgery-appointments/{id}` | `updateSurgeryAppointment` | @PathVariable Long id, @RequestBody HisSurgeryAppointment appointment | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-appointments` | `getSurgeryAppointments` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-appointments/{id}` | `getSurgeryAppointment` | @Parameter(description = "手术预约 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/surgery-appointments/{id}/confirm` | `confirmSurgeryAppointment` | @PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| POST | `/api/merchant/his/surgery-appointments/{id}/cancel` | `cancelSurgeryAppointment` | @PathVariable Long id, @Parameter(description = "取消原因" | ApiResponse<?> |
| POST | `/api/merchant/his/surgery-records` | `createSurgeryRecord` | @RequestBody HisSurgeryRecord record, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| PUT | `/api/merchant/his/surgery-records/{id}` | `updateSurgeryRecord` | @PathVariable Long id, @RequestBody HisSurgeryRecord record | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-records` | `getSurgeryRecords` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-records/{id}` | `getSurgeryRecord` | @Parameter(description = "手术记录 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/surgery-records/{id}/review` | `reviewSurgeryRecord` | @PathVariable Long id, @Parameter(description = "审核状态" | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-instruments` | `getSurgeryInstruments` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-instruments/{id}` | `getSurgeryInstrument` | @Parameter(description = "手术器械 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/surgery-instruments` | `createSurgeryInstrument` | @RequestBody HisSurgeryInstrument instrument, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| PUT | `/api/merchant/his/surgery-instruments/{id}` | `updateSurgeryInstrument` | @PathVariable Long id, @RequestBody HisSurgeryInstrument instrument | ApiResponse<?> |
| DELETE | `/api/merchant/his/surgery-instruments/{id}` | `deleteSurgeryInstrument` | @Parameter(description = "手术器械 ID" | ApiResponse<?> |
| POST | `/api/merchant/his/disinfection-records` | `createDisinfectionRecord` | @RequestBody HisDisinfectionRecord record, @AuthenticationPrincipal UserDetails userDetails | ApiResponse<?> |
| GET | `/api/merchant/his/disinfection-records` | `getDisinfectionRecords` | @Parameter(description = "页码", example = "1" | ApiResponse<?> |
| GET | `/api/merchant/his/surgery-stats` | `getSurgeryStats` | @Parameter(description = "开始日期" | ApiResponse<?> |

#### `controller/api/HisTreatmentController.java`（base=`/api/merchant/treatments`，29 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/merchant/treatments/consultations` | `createConsultation` | @RequestBody HisConsultationRecord record, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/consultations/medical-record/{medicalRecordId}` | `getConsultations` | @PathVariable Long medicalRecordId | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/consultations/{id}/complete` | `completeConsultation` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/diagnoses` | `createDiagnosis` | @RequestBody HisDiagnosisResult result, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/diagnoses/medical-record/{medicalRecordId}` | `getDiagnoses` | @PathVariable Long medicalRecordId | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/diagnoses/{id}/review` | `reviewDiagnosis` | @PathVariable Long id, @RequestParam String status, @RequestParam(required = false | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/treatment-plans` | `createTreatmentPlan` | @RequestBody HisTreatmentPlan plan, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/treatment-plans/medical-record/{medicalRecordId}` | `getTreatmentPlans` | @PathVariable Long medicalRecordId | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/treatment-plans/{id}/execute` | `executeTreatmentPlan` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/treatment-plans/{id}/complete` | `completeTreatmentPlan` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/prescriptions` | `createPrescription` | @RequestBody HisPrescription prescription, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/prescriptions/medical-record/{medicalRecordId}` | `getPrescriptions` | @PathVariable Long medicalRecordId | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/prescriptions/{id}/items` | `getPrescriptionItems` | @PathVariable Long id | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/prescriptions/{id}/review` | `reviewPrescription` | @PathVariable Long id, @RequestParam String status, @RequestParam(required = false | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/prescriptions/{id}/dispense` | `dispensePrescription` | @PathVariable Long id, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/prescriptions/pending-review` | `getPendingReviewPrescriptions` | @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/fees` | `addTreatmentFee` | @RequestBody HisTreatmentFee fee, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/fees/medical-record/{medicalRecordId}` | `getTreatmentFees` | @PathVariable Long medicalRecordId | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/fees/{id}/pay` | `payFee` | @PathVariable Long id, @RequestParam String paymentMethod, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/fees/statistics/total` | `sumTotalAmount` | @RequestParam LocalDateTime startTime, @RequestParam LocalDateTime endTime, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/fees/statistics/by-type` | `groupFeesByType` | @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/his/treatment-plans` | `createTreatmentPlanWithRecords` | @RequestBody HisTreatmentPlanRequest request, @AuthenticationPrincipal MerchantUserDetails userDetails | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/his/treatment-plans/{id}` | `getTreatmentPlanDetail` | @PathVariable Long id | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/his/treatment-plans` | `searchTreatmentPlans` | @RequestParam(required = false | ResponseEntity<Map<String, Object>> |
| POST | `/api/merchant/treatments/his/medical-fees/calculate` | `calculateTreatmentFees` | @RequestBody HisTreatmentFeeCalculateRequest request | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/his/treatment-records/plan/{planId}` | `getTreatmentRecordsByPlanId` | @PathVariable Long planId | ResponseEntity<Map<String, Object>> |
| GET | `/api/merchant/treatments/his/fee-summary/{medicalRecordId}` | `getFeeSummary` | @PathVariable Long medicalRecordId | ResponseEntity<Map<String, Object>> |
| PUT | `/api/merchant/treatments/his/treatment-plans/{id}` | `updateTreatmentPlan` | @PathVariable Long id, @RequestBody HisTreatmentPlanRequest request | ResponseEntity<Map<String, Object>> |
| PUT | `/api/merchant/treatments/his/treatment-records/{id}/status` | `updateTreatmentRecordStatus` | @PathVariable Long id, @RequestParam String status | ResponseEntity<Map<String, Object>> |

#### `controller/api/PrescriptionController.java`（base=`/api/prescriptions`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/prescriptions/{prescriptionId}/upload` | `uploadPrescriptionImages` | @PathVariable Integer prescriptionId, @RequestParam("images" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/prescriptions/{prescriptionId}/submit` | `submitForAudit` | @PathVariable Integer prescriptionId | ResponseEntity<ApiResponse<String>> |
| POST | `/api/prescriptions/{prescriptionId}/audit` | `auditPrescription` | @PathVariable Integer prescriptionId, @RequestParam boolean approved, @RequestParam(required = false | ResponseEntity<ApiResponse<String>> |
| GET | `/api/prescriptions/{prescriptionId}/status` | `getPrescriptionStatus` | @PathVariable Integer prescriptionId | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/prescriptions/user/{userId}` | `getUserPrescriptions` | @PathVariable Integer userId | ResponseEntity<ApiResponse<List<Prescription>>> |
| GET | `/api/prescriptions/pending` | `getPendingPrescriptions` |  | ResponseEntity<ApiResponse<List<Prescription>>> |
| GET | `/api/prescriptions/{prescriptionId}/validate` | `validatePrescription` | @PathVariable Integer prescriptionId | ResponseEntity<ApiResponse<Map<String, Object>>> |

小计：**103 个对外端点**（清单 99 + 源码补正 4 = 103；`HisDrugController` 22、`HisMedicalRecordController` 21、`HisSurgeryController` 24、`HisTreatmentController` 29、`PrescriptionController` 7）。

### 1.2 内部业务方法（按类列完整清单）

- `service/his/HisDrugService.java`（接口，方法由对应 impl 实现）
- `service/his/HisExaminationService.java`（接口，方法由对应 impl 实现）
- `service/his/HisMedicalRecordService.java`（接口，方法由对应 impl 实现）
- `service/his/HisSurgeryService.java`（接口，方法由对应 impl 实现）
- `service/his/HisTreatmentService.java`（接口，方法由对应 impl 实现）
#### `service/his/impl/HisDrugServiceImpl.java`（22 个 public 方法，全部为空壳）
`getDrugCategories(Long merchantId, Long parentId, String status)->ApiResponse<List<HisDrugCategory>>`；`createDrugCategory(HisDrugCategory category)->ApiResponse<Void>`；`updateDrugCategory(HisDrugCategory category)->ApiResponse<Void>`；`deleteDrugCategory(Long id)->ApiResponse<Void>`；`createDrug(HisDrug drug)->ApiResponse<HisDrug>`；`updateDrug(HisDrug drug)->ApiResponse<HisDrug>`；`getDrugs(Long merchantId, Long categoryId, String keyword, String status, Integer page, Integer size)->ApiResponse<Page<HisDrug>>`；`getDrugById(Long id)->ApiResponse<HisDrug>`；`deleteDrug(Long id)->ApiResponse<Void>`；`getDrugInventory(Long merchantId, Long drugId, Integer page, Integer size)->ApiResponse<Page<HisDrugInventory>>`；`getDrugInventoryById(Long id)->ApiResponse<HisDrugInventory>`；`createDrugInbound(HisDrugInbound inbound)->ApiResponse<HisDrugInbound>`；`getDrugInbounds(Long merchantId, Long drugId, String status, Integer page, Integer size)->ApiResponse<Page<HisDrugInbound>>`；`confirmDrugInbound(Long id, Long inspectorId)->ApiResponse<Void>`；`createDrugOutbound(HisDrugOutbound outbound)->ApiResponse<HisDrugOutbound>`；`getDrugOutbounds(Long merchantId, Long drugId, String status, Integer page, Integer size)->ApiResponse<Page<HisDrugOutbound>>`；`confirmDrugOutbound(Long id, Long senderId)->ApiResponse<Void>`；`getDrugStockWarnings(Long merchantId, String warningType, String handleStatus, Integer page, Integer size)->ApiResponse<Page<HisDrugStockWarning>>`；`getDrugExpiryWarnings(Long merchantId, Integer days, Integer page, Integer size)->ApiResponse<Page<HisDrugInventory>>`；`handleStockWarning(Long id, String handleStatus, String description, Long handlerId)->ApiResponse<Void>`；`auditPrescription(Long prescriptionId, String status, String reason, Long auditorId)->ApiResponse<Void>`；`getDrugStats(Long merchantId, String startDate, String endDate)->ApiResponse<Map<String, Object>>`

#### `service/his/impl/HisExaminationServiceImpl.java`（22 个 public 方法，全部为空壳）
`getExaminationItems(String itemType, String category, String keyword, Integer pageNum, Integer pageSize)->Page<HisExaminationItem>`；`getItemsByType(String itemType)->List<HisExaminationItem>`；`getItemDetail(Long itemId)->HisExaminationItem`；`createApplication(HisExaminationApplicationDTO applicationDTO, Long merchantId, Long doctorId, String doctorName, Long departmentId, String departmentName)->HisExaminationApplication`；`getApplicationDetail(Long applicationId)->HisExaminationApplication`；`getApplicationByNo(String applicationNo)->HisExaminationApplication`；`getApplicationItems(Long applicationId)->List<HisExaminationApplicationItem>`；`cancelApplication(Long applicationId, String cancelReason)->boolean`；`getPendingApplications(Long merchantId)->List<HisExaminationApplication>`；`submitResult(Long applicationId, HisExaminationResultDTO resultDTO, Long examinerId, String examinerName)->Long`；`getResults(Long applicationId)->List<HisExaminationResult>`；`reviewResult(Long resultId, Long reviewerId, String reviewerName, boolean approved, String opinion)->boolean`；`getPendingReviewResults(Long merchantId)->List<HisExaminationResult>`；`generateReport(Long applicationId, HisExaminationReportGenerateDTO generateDTO)->Long`；`getReport(Long reportId)->HisExaminationReport`；`getReportByNo(String reportNo)->HisExaminationReport`；`getReportByApplicationId(Long applicationId)->HisExaminationReport`；`getReportsByPetId(Long petId, Long merchantId)->List<HisExaminationReport>`；`markReportAsPrinted(Long reportId)->boolean`；`markReportAsSent(Long reportId)->boolean`；`countApplications(Long merchantId, String status, String startDate, String endDate)->Integer`；`countCriticalValues(String startDate, String endDate)->Integer`

#### `service/his/impl/HisMedicalRecordServiceImpl.java`（27 个 public 方法，全部为空壳）
`createMedicalRecord(HisMedicalRecordCreateRequest request, Long merchantId, Long currentUserId)->HisMedicalRecord`；`updateMedicalRecord(Long id, HisMedicalRecordUpdateRequest request, Long currentUserId)->HisMedicalRecord`；`getMedicalRecordById(Long id, Long currentUserId)->HisMedicalRecord`；`getMedicalRecordByNumber(String recordNumber, Long currentUserId)->HisMedicalRecord`；`searchMedicalRecords(HisMedicalRecordSearchRequest request, Long merchantId, Long currentUserId)->Page<HisMedicalRecord>`；`getMedicalRecordsByPetId(Long petId, Long currentUserId)->List<HisMedicalRecord>`；`deleteMedicalRecord(Long id, Long currentUserId)->void`；`archiveMedicalRecord(Long id, Long currentUserId)->void`；`batchArchiveMedicalRecords(List<Long> ids, Long currentUserId)->void`；`unarchiveMedicalRecord(Long id, Long currentUserId)->void`；`completeMedicalRecord(Long id, Long currentUserId)->void`；`getPendingArchiveRecords(Long merchantId, Integer daysThreshold)->List<HisMedicalRecord>`；`uploadAttachment(Long medicalRecordId, HisMedicalRecordAttachmentRequest request, Long currentUserId)->HisMedicalRecordAttachment`；`getAttachments(Long medicalRecordId, Long currentUserId)->List<HisMedicalRecordAttachment>`；`deleteAttachment(Long attachmentId, Long currentUserId)->void`；`grantPermission(Long medicalRecordId, HisMedicalRecordPermissionRequest request, Long currentUserId)->HisMedicalRecordPermission`；`revokePermission(Long medicalRecordId, Long userId, Long currentUserId)->void`；`getPermissions(Long medicalRecordId, Long currentUserId)->List<HisMedicalRecordPermission>`；`hasPermission(Long medicalRecordId, Long userId, String permissionType)->boolean`；`syncMedicalRecord(HisMedicalRecord record, Long targetMerchantId)->void`；`preparePrintData(Long medicalRecordId, HisMedicalRecordPrintRequest request, Long currentUserId)->HisMedicalRecordPrintData`；`getMedicalRecordDetails(Long medicalRecordId, Long currentUserId)->List<HisMedicalRecordDetail>`；`addMedicalRecordDetail(Long medicalRecordId, HisMedicalRecordDetail detail, Long currentUserId)->HisMedicalRecordDetail`；`batchAddMedicalRecordDetails(Long medicalRecordId, List<HisMedicalRecordDetail> details, Long currentUserId)->void`；`updateMedicalRecordDetail(Long detailId, HisMedicalRecordDetail detail, Long currentUserId)->HisMedicalRecordDetail`；`deleteMedicalRecordDetail(Long detailId, Long currentUserId)->void`；`syncMedicalRecordToUser(Long medicalRecordId, HisMedicalRecordSyncRequest request, Long currentUserId)->void`

#### `service/his/impl/HisSurgeryServiceImpl.java`（24 个 public 方法，全部为空壳）
`getSurgeryRooms(Long merchantId, String status, String roomType, Integer page, Integer size)->ApiResponse<Page<HisSurgeryRoom>>`；`getSurgeryRoomById(Long id)->ApiResponse<HisSurgeryRoom>`；`createSurgeryRoom(HisSurgeryRoom surgeryRoom)->ApiResponse<Void>`；`updateSurgeryRoom(HisSurgeryRoom surgeryRoom)->ApiResponse<Void>`；`deleteSurgeryRoom(Long id)->ApiResponse<Void>`；`createSurgeryAppointment(HisSurgeryAppointment appointment)->ApiResponse<HisSurgeryAppointment>`；`updateSurgeryAppointment(HisSurgeryAppointment appointment)->ApiResponse<HisSurgeryAppointment>`；`getSurgeryAppointments(Long merchantId, String status, Integer page, Integer size)->ApiResponse<Page<HisSurgeryAppointment>>`；`getSurgeryAppointmentById(Long id)->ApiResponse<HisSurgeryAppointment>`；`confirmSurgeryAppointment(Long id, Long userId)->ApiResponse<Void>`；`cancelSurgeryAppointment(Long id, String reason, Long userId)->ApiResponse<Void>`；`createSurgeryRecord(HisSurgeryRecord record)->ApiResponse<HisSurgeryRecord>`；`updateSurgeryRecord(HisSurgeryRecord record)->ApiResponse<HisSurgeryRecord>`；`getSurgeryRecords(Long merchantId, Integer page, Integer size)->ApiResponse<Page<HisSurgeryRecord>>`；`getSurgeryRecordById(Long id)->ApiResponse<HisSurgeryRecord>`；`reviewSurgeryRecord(Long id, String status, Long reviewerId)->ApiResponse<Void>`；`getSurgeryInstruments(Long merchantId, String category, String status, Integer page, Integer size)->ApiResponse<Page<HisSurgeryInstrument>>`；`getSurgeryInstrumentById(Long id)->ApiResponse<HisSurgeryInstrument>`；`createSurgeryInstrument(HisSurgeryInstrument instrument)->ApiResponse<Void>`；`updateSurgeryInstrument(HisSurgeryInstrument instrument)->ApiResponse<Void>`；`deleteSurgeryInstrument(Long id)->ApiResponse<Void>`；`createDisinfectionRecord(HisDisinfectionRecord record)->ApiResponse<Void>`；`getDisinfectionRecords(Long merchantId, String objectType, Integer page, Integer size)->ApiResponse<Page<HisDisinfectionRecord>>`；`getSurgeryStats(Long merchantId, String startDate, String endDate)->ApiResponse<Map<String, Object>>`

#### `service/his/impl/HisTreatmentServiceImpl.java`（34 个 public 方法，全部为空壳）
`createConsultationRecord(HisConsultationRecord record, Long currentUserId)->HisConsultationRecord`；`updateConsultationRecord(Long id, HisConsultationRecord record, Long currentUserId)->HisConsultationRecord`；`getConsultationRecords(Long medicalRecordId)->List<HisConsultationRecord>`；`completeConsultation(Long id, Long currentUserId)->void`；`createDiagnosisResult(HisDiagnosisResult result, Long currentUserId)->HisDiagnosisResult`；`updateDiagnosisResult(Long id, HisDiagnosisResult result, Long currentUserId)->HisDiagnosisResult`；`reviewDiagnosisResult(Long id, String status, String comment, Long reviewerId)->void`；`getDiagnosisResults(Long medicalRecordId)->List<HisDiagnosisResult>`；`createTreatmentPlan(HisTreatmentPlan plan, Long currentUserId)->HisTreatmentPlan`；`updateTreatmentPlan(Long id, HisTreatmentPlan plan, Long currentUserId)->HisTreatmentPlan`；`executeTreatmentPlan(Long id, Long currentUserId)->void`；`completeTreatmentPlan(Long id, Long currentUserId)->void`；`getTreatmentPlans(Long medicalRecordId)->List<HisTreatmentPlan>`；`createPrescription(HisPrescription prescription, List<HisPrescriptionItem> items, Long currentUserId)->HisPrescription`；`updatePrescription(Long id, HisPrescription prescription, Long currentUserId)->HisPrescription`；`reviewPrescription(Long id, String status, String comment, Long pharmacistId)->void`；`dispensePrescription(Long id, Long dispenserId)->void`；`getPrescriptions(Long medicalRecordId)->List<HisPrescription>`；`getPrescriptionItems(Long prescriptionId)->List<HisPrescriptionItem>`；`getPendingReviewPrescriptions(Long merchantId)->List<HisPrescription>`；`addTreatmentFee(HisTreatmentFee fee, Long currentUserId)->HisTreatmentFee`；`updateTreatmentFee(Long id, HisTreatmentFee fee, Long currentUserId)->HisTreatmentFee`；`payFee(Long id, String paymentMethod, Long currentUserId)->void`；`getTreatmentFees(Long medicalRecordId)->List<HisTreatmentFee>`；`sumTotalAmount(Long merchantId, java.time.LocalDateTime startTime, java.time.LocalDateTime endTime)->java.math.BigDecimal`；`groupFeesByType(Long merchantId)->List<HisTreatmentFee>`；`createTreatmentPlanWithRecords(HisTreatmentPlanRequest request, Long currentUserId)->HisTreatmentPlanResponse`；`updateTreatmentPlanWithRecords(Long id, HisTreatmentPlanRequest request, Long currentUserId)->HisTreatmentPlanResponse`；`getTreatmentPlanDetail(Long id)->HisTreatmentPlanResponse`；`searchTreatmentPlans(Long medicalRecordId, String executionStatus, Long merchantId)->List<HisTreatmentPlanResponse>`；`calculateTreatmentFees(HisTreatmentFeeCalculateRequest request)->HisTreatmentFeeCalculateResponse`；`updateTreatmentRecordStatus(Long id, HisTreatmentRecordStatusUpdateRequest request, Long currentUserId)->HisTreatmentRecord`；`getTreatmentRecordsByPlanId(Long treatmentPlanId)->List<HisTreatmentRecord>`；`getFeeSummary(Long medicalRecordId)->Map<String, Object>`

#### 关联服务、Mapper、XML、实体与 DTO
- `service/PrescriptionAuditService.java` + `service/impl/PrescriptionAuditServiceImpl.java`（7 个方法：`uploadPrescriptionImages`、`submitForAudit`、`auditPrescription`、`getPrescriptionStatus`、`getUserPrescriptions`、`getPendingPrescriptions`、`isValidPrescription`）——**全部为空壳**（`List.of()`/`false`/`""`）。
- `mapper/his/**`：13 个 XML（`HisDiagnosisResultMapper.xml`、`HisMedicalRecordMapper.xml`、`HisExaminationApplicationItemMapper.xml`、`HisMedicalRecordPermissionMapper.xml`、`HisExaminationApplicationMapper.xml`、`HisPrescriptionItemMapper.xml`、`HisExaminationItemMapper.xml`、`HisTreatmentFeeMapper.xml`、`HisExaminationReportMapper.xml`、`HisTreatmentPlanMapper.xml`、`HisExaminationResultMapper.xml`、`HisTreatmentRecordMapper.xml`、`HisMedicalRecordDetailMapper.xml`），含 **61 条自定义 SQL**（如 `selectByMedicalRecordId`、`batchInsert`、`updateExecutionStatus`、`markAsPrinted`、`markAsSent`）；`entity/his/**` + `dto/his/**` 共 39 个文件。
---

## 2. 对应 Go 实现

### 2.1 `internal/api/handler/his_handler.go`（70 行，仅 1 个业务入口 `Handle`）

- `type HISHandler struct{}`（`:11`）、`NewHISHandler()`（`:13`）：**无 service/repository/db 依赖**。
- `func (h *HISHandler) Handle(c *gin.Context)`（`:15-70`）实际分支：
  1. **POST/PUT 请求体检查**（`:20-26`）：`c.ShouldBindJSON(&body)` 失败或 `len(body)==0` → HTTP 400 `{"code":400,"message":"参数验证失败","data":null,"success":false}`。
  2. **GET 必填 `merchantId` 模拟检查**（`:29-48`）：对后缀 `/drugs/low-stock`、`/drugs/expiring`、`/drugs/expired`、`/drugs/stats`、`/medical-records/list`、`/medical-records/statistics` 以及包含 `/treatments/fees/statistics/total` 的路径，若 `c.Query("merchantId")==""` → HTTP 500 `{"code":500,"message":"Required request parameter 'merchantId' for method parameter type Long is not present","data":nil,"success":false}`（`:32,38,44`）。
  3. **`/api/prescriptions*` 分支**（`:51-62`）：后缀 `/pending` → 200 `data=[]any{}`；后缀 `/status` → 200 `data=map[string]any{}`；其余 → 200 `data=map[string]any{}`。
  4. **默认分支**（`:64-69`）：GET 及所有其他方法均返回 `response.Success(c, "success", nil)` → HTTP 200 `{"code":200,"message":"success","data":null,"success":true}`。

### 2.2 `internal/api/router.go` HIS 段（`:1847-1978`）

- `his := router.Group("/api")`，挂 `middleware.JWTAuth(jwtManager, repo)` + `middleware.RoleByPath()`（`:1848-1849`）。
- 共 **125 条路由全部指向 `hisHandler.Handle`**（`:1852-1976`）：其中 **103 条**对应本模块 Java 端点（100% 路径覆盖），另 **22 条**对应 `MerchantHisExaminationController.java`（归属模块 05，同样落 `hisHandler.Handle`，`router.go:1948-1969`）。
- 全项目 `grep` 未见 `his_service.go`、`his_repository.go`、`model.His*`；`models.go:1-79` 中无 HIS 任何实体。

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 `HisDrugController.java`（22 个端点）→ `HisDrugServiceImpl.java`（22 个方法）

| Java 方法（文件:行号） | Java 输入/输出/逻辑/副作用 | Go 对应（`his_handler.go` 行号 / 返回） | 判定 |
|---|---|---|---|
| `getDrugCategories/createDrugCategory/updateDrugCategory/deleteDrugCategory`（`:30-55`） | `@AuthenticationPrincipal UserDetails`；`getMerchantId(userDetails)` 硬编码 `1L`（`:267-269`）；`drugService.*` 全部 `ApiResponse.success(null)`（`HisDrugServiceImpl.java:15-33`） | `his_handler.go` GET 默认 `data=null`（`:65-67`）；POST/PUT 空 body 400 `"参数验证失败"`，非空 body 200 `data=null`（`:20-26,69`） | **偏差（Java 自身亦空壳；Go 额外注入 body 校验）** |
| `createDrug/updateDrug/getDrugs/getDrug/deleteDrug`（`:57-105`） | 分页默认 `page=1,size=10`（`:87-88`）；`HisDrugServiceImpl.java:36-59` 全 `ApiResponse.success(null)` | GET → `data=null`；POST/PUT/DELETE → 同上 | **偏差（无真实逻辑）** |
| `getDrugInventory/getDrugInventoryById/createDrugInbound/getDrugInbounds/confirmDrugInbound/createDrugOutbound/getDrugOutbounds/confirmDrugOutbound`（`:107-188`） | `HisDrugServiceImpl.java:61-99` 全 `ApiResponse.success(null)`；入库/出库确认 `inspectorId/senderId` 来自 `getUserId(userDetails)` 硬编码 `1L`（`:273-275`） | GET → `data=null`；POST → body 校验后 `data=null` | **偏差（无真实逻辑）** |
| `getDrugStockWarnings/getDrugExpiryWarnings/handleStockWarning/auditPrescription/getDrugStats`（`:190-265`） | `days=30` 默认（`:217`）；`HisDrugServiceImpl.java:101-122` 全 `ApiResponse.success(null)` | GET 默认（含 `/drugs/low-stock` 等路径的 `merchantId` 必填检查 `:30-34`）→ 200 `data=null` 或 500 `"Required request parameter 'merchantId'..."`；POST → body 校验后 `data=null` | **偏差（Go 的 500 检查条件与 Java 实际路径/参数不匹配）** |

### 3.2 `HisMedicalRecordController.java`（21 个端点）→ `HisMedicalRecordServiceImpl.java`（27 个方法）

| Java 方法（文件:行号） | Java 输入/输出/逻辑/副作用 | Go 对应 | 判定 |
|---|---|---|---|
| `createMedicalRecord/updateMedicalRecord/getMedicalRecord/getMedicalRecordByNumber/searchMedicalRecords/getMedicalRecordsByPetId/deleteMedicalRecord`（`:36-135`） | `@AuthenticationPrincipal MerchantUserDetails` 取 `merchantId`/`userId`（`longValue()`）；`HisMedicalRecordServiceImpl.java:18-48` 全 `return null`/`// TODO` | `his_handler.go` POST/PUT 空 body 400 `"参数验证失败"`；GET `data=null`；DELETE `data=null` | **偏差（无真实逻辑；Go 对 POST/PUT 增 body 校验）** |
| `archiveMedicalRecord/batchArchiveMedicalRecords/unarchiveMedicalRecord/completeMedicalRecord/getPendingArchiveRecords`（`:153-227`） | `daysThreshold=30` 默认（`:216`）；`HisMedicalRecordServiceImpl.java:53-76` 全 `// TODO`/`List.of()` | GET → `data=null`；POST 空 body 400、非空 200 `data=null` | **偏差（无真实逻辑）** |
| `uploadAttachment/getAttachments/deleteAttachment`（`:230-286`） | `@RequestParam("attachmentType")`、`@RequestParam("file")` MultipartFile；`HisMedicalRecordServiceImpl.java:78-...` 全 `return null` | `his_handler.go` 不解析 multipart；POST 空 body → 400 `"参数验证失败"`；GET/DELETE → `data=null` | **偏差（文件上传端点 Go 恒 400/空）** |
| `addPermission/getPermissions/revokePermission`（`:289-321`） | 病历访问权限：`HisMedicalRecordServiceImpl.java` 全空壳 | POST 空 body 400、非空 200 `data=null`；GET/DELETE `data=null` | **偏差（无真实逻辑）** |
| `syncMedicalRecord/printMedicalRecord/syncMedicalRecordToUser`（`:340-390`） | Controller 直接组装 `Map{code:200,message:"同步成功"/"生成成功",data:printData}`（`:350-355,376-383`）；service `preparePrintData`/`syncMedicalRecord`/`syncMedicalRecordToUser` 全空壳 | POST 空 body 400、非空 200 `data=null`（无 `"同步成功"`/`"生成成功"` 文案） | **偏差（文案与数据结构均不同）** |

### 3.3 `HisSurgeryController.java`（24 个端点）→ `HisSurgeryServiceImpl.java`（24 个方法）

| Java 方法组（文件:行号） | Java 输入/输出/逻辑/副作用 | Go 对应 | 判定 |
|---|---|---|---|
| `getSurgeryRooms/getSurgeryRoom/createSurgeryRoom/updateSurgeryRoom/deleteSurgeryRoom`（`:28-75`） | 分页 `page=1,size=10`；`getMerchantId` 硬编码 `1L`（`:266-269`）；`HisSurgeryServiceImpl.java:16-39` 全部 `ApiResponse.success(null)` | GET `data=null`；POST/PUT 空 body 400、非空 `data=null` | **偏差（无真实逻辑）** |
| `createSurgeryAppointment/updateSurgeryAppointment/getSurgeryAppointments/getSurgeryAppointment/confirmSurgeryAppointment/cancelSurgeryAppointment`（`:77-149`） | `HisSurgeryServiceImpl.java:41-69` 全 `ApiResponse.success(null)` | 同上 | **偏差（无真实逻辑）** |
| `createSurgeryRecord/updateSurgeryRecord/getSurgeryRecords/getSurgeryRecord/reviewSurgeryRecord`（`:151-202`） | `HisSurgeryServiceImpl.java:71-94` 全 `ApiResponse.success(null)` | 同上 | **偏差（无真实逻辑）** |
| `getSurgeryInstruments/getSurgeryInstrument/createSurgeryInstrument/updateSurgeryInstrument/deleteSurgeryInstrument/createDisinfectionRecord/getDisinfectionRecords/getSurgeryStats`（`:204-264`） | `HisSurgeryServiceImpl.java:96-132` 全 `ApiResponse.success(null)` | 同上 | **偏差（无真实逻辑）** |

### 3.4 `HisTreatmentController.java`（29 个端点）→ `HisTreatmentServiceImpl.java`（34 个方法）

| Java 方法组（文件:行号） | Java 输入/输出/逻辑/副作用 | Go 对应 | 判定 |
|---|---|---|---|
| `createConsultation/getConsultations/completeConsultation/createDiagnosis/getDiagnoses/reviewDiagnosis/createTreatmentPlan/getTreatmentPlans/executeTreatmentPlan/completeTreatmentPlan`（`:35-187`） | `HisTreatmentServiceImpl.java:16-28` 全 `return null`/`emptyList()`/空方法 | GET `data=null`；POST 空 body 400、非空 `data=null` | **偏差（无真实逻辑）** |
| `createPrescription/getPrescriptions/getPrescriptionItems/reviewPrescription/dispensePrescription/getPendingReviewPrescriptions`（`:190-280`） | `HisTreatmentServiceImpl.java:29-35` 全空壳；`getPendingReviewPrescriptions` 用 `userDetails.getMerchantId().longValue()` | GET `data=null`；POST 空 body 400、非空 `data=null` | **偏差（无真实逻辑）** |
| `addTreatmentFee/getTreatmentFees/payFee/sumTotalAmount/groupFeesByType`（`:283-360`） | `sumTotalAmount` 返回 `BigDecimal`（`:337`）；`groupFeesByType` 返回 `List<HisTreatmentFee>`（`:352`）；`HisTreatmentServiceImpl.java:36-...` 全空壳 | `GET /api/merchant/treatments/fees/statistics/total` 无 `merchantId` query → **500 `"Required request parameter 'merchantId' for method parameter type Long is not present"`**（`his_handler.go:42-47`），与 Java 必填 `startTime`/`endTime` 不符；其余 `data=null` | **偏差（500 触发条件错配）** |
| `createTreatmentPlanWithRecords/getTreatmentPlanDetail/updateTreatmentPlan/searchTreatmentPlans/calculateTreatmentFees/updateTreatmentRecordStatus/getTreatmentRecordsByPlanId/getFeeSummary`（`:364-504`） | `HisTreatmentServiceImpl.java` 剩余方法全空壳 | GET `data=null`；POST/PUT 空 body 400、非空 `data=null` | **偏差（无真实逻辑）** |

### 3.5 `PrescriptionController.java`（7 个端点）→ `PrescriptionAuditServiceImpl.java`（7 个方法）

| Java 方法（`PrescriptionController.java`） | Java 输入/输出/逻辑/副作用 | Go 对应（`his_handler.go:51-62`） | 判定 |
|---|---|---|---|
| `uploadPrescriptionImages`（`:22-32`） | `MultipartFile[] images` + `userId`，返回 `ApiResponse.success("提交失败", {imageUrls,count})`（**文案硬编码为「提交失败」**）；service 返回 `List.of()` | `/api/prescriptions/*/upload` POST 空 body → 400 `"参数验证失败"`；非空 → 200 `data=map[string]any{}`（无 `imageUrls`/`count`） | **偏差（无真实逻辑）** |
| `submitForAudit`（`:34-43`） | service 恒 `false` → **HTTP 400 `ApiResponse.error(400)`** | POST 空 body 400 `"参数验证失败"`；非空 body 200 `data={}`（**假成功**） | **偏差（语义相反）** |
| `auditPrescription`（`:45-57`） | `approved/reason/auditorId`；service 恒 `false` → **HTTP 400 `ApiResponse.error(400)`**；成功文案硬编码 `"审核失败"` | POST 空 body 400；非空 200 `data={}` | **偏差（语义相反）** |
| `getPrescriptionStatus`（`:59-67`） | 返回 `{prescriptionId, status:""}` | `/api/prescriptions/:id/status` → 200 `data={}`（缺 `prescriptionId`/`status` 字段） | **偏差（仅空壳）** |
| `getUserPrescriptions`（`:69-74`） | 返回 `List.of()` | `/api/prescriptions/user/:id` → 200 `data={}`（Java 为 list，Go 为 dict） | **偏差（返回形状不同）** |
| `getPendingPrescriptions`（`:76-80`） | 返回 `List.of()` | `/api/prescriptions/pending` → 200 `data=[]any{}`（`:52-55`） | **一致（双方均空列表；Java 无真实逻辑）** |
| `validatePrescription`（`:82-93`） | 返回 `{prescriptionId, isValid:false, message:"处方无效或已过期"}` | `/api/prescriptions/:id/validate` → 200 `data={}`（缺 3 字段） | **偏差（仅空壳）** |

---

## 4. Java 有、Go 无的功能

1. **全部 HIS 数据模型与表**：`entity/his/**` + `dto/his/**` 39 个文件（药品/库存/出入库/预警、检验项目/申请/结果/报告、病历/附件/权限/打印、诊断/治疗方案/处方/费用、手术室/预约/记录/器械/消毒等），Go `models.go` 无任何 HIS 实体。
2. **13 个 HIS Mapper XML 的 61 条自定义 SQL**（`selectByMedicalRecordId`、`batchInsert`、`updateExecutionStatus`、`markAsPrinted`、`markAsSent`、`countByStatus` 等），Go 无任何 SQL。
3. **5 个 His*ServiceImpl 共 129 个方法 + PrescriptionAuditServiceImpl 7 个方法**：Java 侧虽全为空壳，但 Go 连接口层/签名/返回结构也未迁移（Go 只有单一 `Handle`）。
4. **身份与商家 ID 传递链**：`@AuthenticationPrincipal UserDetails` / `MerchantUserDetails` → `merchantId`/`userId` → Service 分层参数；Go `his_handler.go` **完全不读 JWT 身份**（`router.go:1849` 虽挂 `JWTAuth`+`RoleByPath`）。
5. **分页/默认值与 Multipart 上传**：`page=1,size=10`、`daysThreshold=30`、`days=30`、`MultipartFile[] images`、`@RequestParam("file")` 附件上传。
6. **响应文案与错误契约**：`ApiResponse.success(null)`、`ApiResponse.error(400)`、`Map{code:200,message:"同步成功"/"生成成功",data:printData}`、`"处方无效或已过期"` 等。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 路由范围 | 文件:行号 | 返回内容 | 判定 |
|---|---|---|---|
| 全部 125 条 `hisHandler.Handle` 路由（含本模块 103 条） | `his_handler.go:15-70` | ① POST/PUT `ShouldBindJSON` 失败或空 body → 400 `{"code":400,"message":"参数验证失败","data":null,"success":false}`（`:20-26`）；② 6 组 GET 缺 `merchantId` → 500 `{"code":500,"message":"Required request parameter 'merchantId' for method parameter type Long is not present","data":nil,"success":false}`（`:29-48`）；③ `/api/prescriptions` → 200 `data=[]`（`/pending`）或 `data={}`（其余，`:51-62`）；④ 其余全部 → 200 `{"code":200,"message":"success","data":null,"success":true}`（`:64-69`） | **无真实业务逻辑**（125/125） |

**汇总：本模块 103/103 条路由为纯固定响应，真实业务实现数 = 0。**

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

### 6.1 Go 侧

- `his_handler.go:11` `HISHandler struct{}` 空结构体；`:15-70` 单一 `Handle` 无任何 service/repo/db 调用，无日志、无事务。
- `his_handler.go:22,41,45` 用 `ShouldBindJSON(&body)` 解析所有 POST/PUT，包括 Java 中 `@RequestParam` 标量参数、`MultipartFile` 上传端点，导致文件上传/纯 query 参数端点恒 400。
- `his_handler.go:30-47` 硬编码 6 组路径后缀与 `merchantId` 缺失 500 文案，复制粘贴 3 次（`:32,38,44`），且 **不解析 `merchantId` 值**（传任意非空字符串即通过）。
- `his_handler.go:51-62` `/api/prescriptions` 3 个固定分支；`:65-69` GET 与其他方法恒 `data=null`（`:64` 注释「most merchant his GET endpoints return data null」，实为全部）。
- 无 `TODO` 注释但整体为未完成桩；无硬编码业务数据（与 Java 的 OCR 模拟不同）。

### 6.2 Java 侧存量空壳/硬编码（基线）

- `HisDrugServiceImpl.java:15-122` 22 方法全 `ApiResponse.success(null)`；`HisSurgeryServiceImpl.java:16-132` 24 方法全 `ApiResponse.success(null)`。
- `HisExaminationServiceImpl.java:21-133` 22 方法全 `return null`/`false`/`0L`/`List.of()`。
- `HisMedicalRecordServiceImpl.java:18-151` 27 方法全 `return null`/`List.of()`/`// TODO`。
- `HisTreatmentServiceImpl.java:16-49` 34 方法全 `return null`/`emptyList()`/空方法。
- `PrescriptionAuditServiceImpl.java:16-48` 7 方法全 `List.of()`/`false`/`""`。
- `HisDrugController.java:267-275` 与 `HisSurgeryController.java:266-277` 的 `getMerchantId`/`getUserId` **硬编码 `return 1L; // TODO: 实现真实的商家 ID 获取逻辑`**，忽略 `UserDetails` 入参。
- `PrescriptionController.java:31` 上传成功文案硬编码 `"提交失败"`；`:53` 审核成功文案硬编码 `"审核失败"`。
- 13 个 `resources/mapper/his/*.xml` 中 61 条自定义 SQL 未被上述空壳 Service 调用。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| Java 条件/默认值/边界（源码位置） | Go 现状 | 迁移判定 |
|---|---|---|
| `@AuthenticationPrincipal UserDetails`/`MerchantUserDetails` 提取 `merchantId`/`userId` 并传入 Service（`HisDrugController.java:33,43`；`HisMedicalRecordController.java:43`；`HisTreatmentController.java:337,352`） | `his_handler.go` **完全不读身份**（无 `middleware.GetIdentity` 调用），`merchantId` 仅作为 query 非空字符串检查（`:30-47`） | **未迁移** |
| `HisDrugController.java:267-275`、`HisSurgeryController.java:266-277` 硬编码 `getMerchantId()/getUserId()=1L` | Go 无对应硬编码默认商家，亦无身份 | **未迁移（Java 存量缺陷，Go 改为不读身份）** |
| 分页默认 `page=1,size=10`（`HisDrugController.java:87-88,115-116,145-146,179-180,202-203,215-216`；`HisSurgeryController.java:29-30,96-97,156-157,185-186,243-244`）；`daysThreshold=30`（`HisMedicalRecordController.java:216`）；`days=30`（`HisDrugController.java:217`） | Go 不解析任何 query 参数（除 `merchantId` 非空判断） | **未迁移** |
| `PrescriptionController.submitForAudit`/`auditPrescription` 失败 → HTTP 400 `ApiResponse.error(400)`（`:41,55`） | POST 空 body → 400 `"参数验证失败"`；非空 body → 200 `data={}` | **偏差（非空请求从失败变假成功）** |
| `PrescriptionController.validatePrescription` 返回 `{prescriptionId, isValid:false, message:"处方无效或已过期"}`（`:85-92`） | `/api/prescriptions/:id/validate` → 200 `data={}`（`:60-61`） | **偏差（字段缺失）** |
| `HisTreatmentController.sumTotalAmount` 必填 `startTime`/`endTime`（`LocalDateTime`，`:337`）；HisDrug/MedicalRecord 部分查询必填 `merchantId` | Go 对 `/treatments/fees/statistics/total` 检查 `merchantId` 而非 `startTime`/`endTime`，缺则 500 `"Required request parameter 'merchantId' for method parameter type Long is not present"`（`his_handler.go:42-47`）；且 6 组路径检查中 `/drugs/low-stock`、`/drugs/expiring`、`/drugs/expired`、`/drugs/stats`、`/medical-records/list`、`/medical-records/statistics` **在 Java 本模块源码中并不存在**（对应的是 `@RequestParam(defaultValue="1") page` 等） | **偏差（必填参数名与路径均错配）** |
| POST/PUT 错误处理：Java 部分端点 `@RequestBody` DTO 校验、部分 `@RequestParam` 标量、部分 `MultipartFile` 上传 | Go **统一** `ShouldBindJSON(&body)` 且要求非空 JSON（`:20-26`），纯 query/Multipart 端点恒 400 `"参数验证失败"` | **偏差（破坏输入契约）** |
| Java 响应：`ApiResponse{code,message,data}`、`Map{code,message,data}` | Go `pkg/response.Envelope{code,message,data,success}` 多 `success` 字段；错误文案 `"success"` vs Java 具体业务文案 | **偏差** |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **103 个 HIS 端点被合并为 1 个 `HISHandler.Handle` 方法**：`router.go:1848-1978` 全部 125 条路由（`his_handler.go:15-70`）仅按 method + 少量路径后缀分流，不再有 5 个 Controller + 5 个 ServiceImpl + 7 个 PrescriptionAudit 方法的分层。
2. **输入契约被改变**：Java 混合 `@RequestBody`、`@RequestParam`、`@AuthenticationPrincipal`、`MultipartFile`；Go 对全部 POST/PUT 强制要求非空 JSON（`his_handler.go:20-26`），导致 `uploadPrescriptionImages`、`uploadAttachment`、`payFee`、`sumTotalAmount` 等纯 query/文件上传端点必然 400。
3. **必填参数与 500 文案错配**：Go 硬编码对 6 组 GET 路径检查 `merchantId` 并伪造 Java Spring 异常文案（`his_handler.go:30-47`），但这些路径与 Java HIS 实际必填参数（`merchantId` 来自身份而非 query、`startTime`/`endTime` 来自 query）不对应。
4. **`/api/prescriptions` 失败语义反转**：Java `submitForAudit`/`auditPrescription` 因 service 恒 false 返回 400，Go 对非空 JSON 返回 200 `data={}`，前端/第三方会把未执行的审核当作成功。
5. **模块边界重叠**：`router.go:1948-1969` 把 `MerchantHisExaminationController.java`（模块 05 范围）的 22 个检验端点也注册到 `hisHandler.Handle`，与 HIS 药品/病历/治疗端点共用同一个空壳 handler。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **调用链止于单一空壳 handler**：`router.go:1849` 挂 `JWTAuth`+`RoleByPath`，但 `HISHandler`（`his_handler.go:11`）无 service/repo/db，`Handle` 全程不调用任何业务层；103 条本模块路由与 22 条检验路由共用同一空壳。
- **路径后缀分流与路由表重复**：`his_handler.go:30-47,51-62` 用 `strings.HasSuffix`/`strings.HasPrefix` 重复匹配已在 `router.go:1852-1976` 精确注册的路径，两处维护易漂移；如 `/api/prescriptions` 的 3 个分支（`:51-62`）与 `router.go:1974-1976` 的 7 条路由并存。
- **错误文案伪造 Java 异常**：`his_handler.go:32,38,44` 返回 `"Required request parameter 'merchantId' for method parameter type Long is not present"`，并非 Go 侧真实校验，且与 Java 本模块实际方法签名不符，属于「模拟历史行为」而非业务逻辑。
- **Go 与 Java 双重空心化**：Java 129 + 7 个 Service 方法全部空壳、61 条 XML SQL 无调用方；Go 103 条路由全部固定响应；两侧均无持久化，任何跨模块（处方→药房库存扣减、治疗费用→支付、病历→归档/同步）链路均不存在。
- **中间件与 handler 身份断层**：`RoleByPath()` 仅按 `/api/admin`/`/api/merchant` 前缀判角色（`middleware/auth.go:187-215`），Go HIS handler 完全不读 `Identity.MerchantID`，无法做商家数据隔离。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| `entity/his/**` + `dto/his/**` 39 个文件与 13 个 XML 的字段/表映射是否和 Go 数据库迁移脚本兼容 | 待验证 | 已核对 XML 列表与 61 条 SQL 名称；Go 无 HIS 模型，未逐表比对 DDL |
| `HisMedicalRecordServiceImpl.java:78-151` 后半部分方法（附件、权限、同步、打印）是否同样全空壳 | 待验证 | 已读前 40 行及方法签名清单（`grep public/return/TODO`），未逐行展开 151 行全文 |
| `HisTreatmentServiceImpl.java:40-49` 后半部分方法（`his/treatment-plans` 相关）具体实现 | 待验证 | 已读 1-39 行，确认 16-39 全空壳；40-49 行仅通过清单方法名核对 |
| 125 条 Go HIS 路由在真实 HTTP 下 400/500 分支的实际触发条件（含 `multipart/form-data` 上传） | 待验证 | 静态已读 `his_handler.go:15-70` 全部分支；未启动服务实测 Multipart 与带 query 的 POST 请求 |
| 22 条 `MerchantHisExaminationController` 检验端点在 Go 与 Java 的路径参数名差异（`:id` vs `{applicationId}` 等） | 待验证 | 已确认 22 条均落 `hisHandler.Handle` 固定响应；参数名差异不影响当前空壳行为，但未来实现时需对齐 |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：Java 本模块共 **103 个对外端点**（清单 99 + 源码补正 4）+ `service/his/impl` **129 个业务方法**（`HisDrugServiceImpl` 22、`HisExaminationServiceImpl` 22、`HisMedicalRecordServiceImpl` 27、`HisSurgeryServiceImpl` 24、`HisTreatmentServiceImpl` 34）+ `PrescriptionAuditServiceImpl` **7 个方法** + 13 个 XML **61 条自定义 SQL** = **300 项**。Java 自身有真实业务逻辑的方法数 = **0**（129 + 7 个 Service 方法全部 `return null`/`ApiResponse.success(null)`/`List.of()`/`false`/空方法/`// TODO`；61 条 XML SQL 无调用方；仅 Controller 层有分页默认值、`getMerchantId()` 硬编码 `1L`、`Map{code:200,message}` 组装与 HTTP 400 分支）。Go 本模块 **真实实现方法数 = 0 / 103 端点**：`HISHandler` 为空结构体，`his_handler.go:15-70` 的 103 条可达路由全部返回固定 `{}`/`[]`/`null`/400 `"参数验证失败"`/500 `"Required request parameter 'merchantId'..."`。按双方真实业务逻辑计迁移率 **0/0**；按端点签名/协议对齐计仅 **1/103 行为一致**（`GET /api/prescriptions/pending` 双方均返回空列表，但 Java 无任何真实查询）。
- **迁移状态**：**完全未迁移（纯固定响应桩）**。本模块 103 条路由 100% 路径存在，但 0 条有真实业务逻辑；且 Java 基线本身亦为空壳（原始 HIS 业务从未实现/已退化），因此本模块属于「双方均无真实实现」的空壳对空壳迁移，Go 额外引入 POST/PUT 非空 JSON 强制校验与错配的 `merchantId` 500 检查，造成输入契约破坏与失败语义反转。
- **P0 缺陷清单**：
  1. `his_handler.go:11-15,64-69` 全部 103 条 HIS 路由恒返回 `data=null` 或 `{}`/`[]`，无 service/repository/model/SQL，**真实业务实现 0 项**。
  2. `his_handler.go:20-26` 对所有 POST/PUT 强制 `ShouldBindJSON(&body)` 非空 JSON，导致 Java 的 Multipart 上传（`uploadPrescriptionImages`、`uploadAttachment`）、`@RequestParam` 标量操作（`payFee`、`sumTotalAmount`、`reviewDiagnosis`）**必然返回 400 `"参数验证失败"`**。
  3. `his_handler.go:51-62` `/api/prescriptions` 对非空 JSON 恒返回 200 `data={}`，而 Java `PrescriptionController.java:41,55` 在 service 恒 false 时返回 HTTP 400 `ApiResponse.error(400)`，**失败语义反转为假成功**。
  4. `his_handler.go:29-48` 对 6 组路径硬编码 `merchantId` 缺失 500 及伪造 Spring 异常文案，但这些路径/参数与 Java 本模块实际签名不匹配（如 `/drugs/low-stock`、`/drugs/expiring` 在 Java HIS 中不存在；`/treatments/fees/statistics/total` 的 Java 必填参数是 `startTime`/`endTime`）。
  5. `his_handler.go` 全程不读 JWT 身份，`router.go:1849` 的 `JWTAuth`+`RoleByPath` 无法传递 `MerchantID` 到业务层；Java `HisMedicalRecordController` 等依赖 `@AuthenticationPrincipal MerchantUserDetails` 做商户隔离。
  6. Java 基线 P0：`HisDrugServiceImpl`/`HisSurgeryServiceImpl` 46 方法全 `ApiResponse.success(null)`，`HisExaminationServiceImpl`/`HisMedicalRecordServiceImpl`/`HisTreatmentServiceImpl`/`PrescriptionAuditServiceImpl` 83 方法全 `return null`/空方法/`TODO`；`HisDrugController.java:267-275`、`HisSurgeryController.java:266-277` 商家 ID/用户 ID 硬编码 `1L`；13 个 XML 的 61 条 SQL 无调用方。
- **P1 缺陷清单**：
  1. `his_handler.go:30-47` 同一 500 文案重复 3 次（`:32,38,44`），且只要 `merchantId` 非空字符串即放行，不校验数值类型与归属。
  2. `his_handler.go:51-62` `/api/prescriptions/status` 返回 `{}` 而 Java 返回 `{prescriptionId,status:""}`；`/validate` 返回 `{}` 而 Java 返回 `{prescriptionId,isValid:false,message:"处方无效或已过期"}`；`/user/{userId}` 返回 dict 而 Java 返回 list。
  3. `PrescriptionController.java:31,53` 成功文案硬编码错误（`"提交失败"`/`"审核失败"`），属于 Java 存量缺陷，Go 未继承也未修正。
  4. `router.go:1948-1969` 将 `MerchantHisExaminationController` 22 个检验端点并入 `hisHandler.Handle`，模块边界与 `05_merchant.md` 重叠且共用同一空壳。
  5. `pkg/response/response.go:10-15` Go 响应多出 `success` 字段；成功文案统一 `"success"`，丢失 Java `"同步成功"`、`"生成成功"`、`"感谢您的反馈"` 等业务文案。
  6. 分页默认值 `page=1,size=10`、`daysThreshold=30`、`days=30` 在 Go 全部未解析；`HisMedicalRecordController.java:340-390` 的附件/权限/同步/打印返回结构在 Go 退化为 `data=null`。
