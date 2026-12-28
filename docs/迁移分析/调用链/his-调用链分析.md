# his（医疗/健康(HIS)）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/his-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**125**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
- 追踪范围：Controller 方法 → 注入的 Service/Component（接口按全部实现展开）→ Mapper/Repository 数据访问；同步追踪辅助方法、跨模块 Service、事务注解、缓存注解/直接缓存调用、事件/消息、WebSocket 推送、第三方 HTTP/SDK 调用、数据修改与返回组装。
- 静态分析边界：未运行应用，不执行反射/动态代理；接口多实现按全部展开并在“尚未确认的问题”中注明运行时选择；`@Async`、事件监听器、`@TransactionalEventListener` 的后续执行不继续展开；XML 动态 SQL 静态展开摘要。
- 全局约定：
  - 事务：以 `@Transactional` 注解为准；项目未发现 `TransactionTemplate`；自调用/同类调用绕过 Spring 代理时不生效，文档按注解位置标注并提示。
  - 缓存：`CacheConfig` 的 Caffeine `CacheManager` 为 `@Primary`，`RedisConfig` 另有 Redis `CacheManager`；`@Cacheable/@CacheEvict/@CachePut` 默认落 Caffeine 本地缓存（待运行确认）。业务代码未发现直接 `RedisTemplate` 读写；`DataCacheManager` 为进程内 `ConcurrentHashMap` 缓存（未发现调用方）。
  - 消息/事件：未发现 Kafka/RabbitMQ/RocketMQ 等消息队列调用；事件发布仅见 `ApplicationEventPublisher`（`WebhookEventPublisher`）；站内推送见 `BiMessageBroker`/WebSocket `session.sendMessage`。
  - 第三方调用：HTTP 主要使用 `RestTemplate`（地图/物流/支付/Webhook/数据适配器）；支付宝使用阿里 SDK `AlipayClient`；未发现 `WebClient`、Feign、OkHttp、`HttpUtil`。
  - 逻辑删除与乐观锁：实体字段 `@TableLogic` 由 MyBatis-Plus 生效（BaseMapper delete/deleteById 变为逻辑删除）；`@Version` 字段存在（如 BiMerchantWeight、BiAlertAction），但 `MybatisPlusConfig` 仅注册分页插件、未注册 `OptimisticLockerInnerInterceptor`，乐观锁是否生效标为待确认。
  - 唯一约束：合并解析仓库根目录/`migrations/`/`数据库备份/` 的 SQL 建表与 ALTER 唯一约束，仅作静态参考，实际数据库约束需以运行库为准。

## 2. 模块统计

| 指标 | 数值 |
|---|---:|
| Controller 数 | 6 |
| 接口数 | 125 |
| 有数据库读取的接口 | 0 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/merchant/his/drug-categories` | `HisDrugController.getDrugCategories` | HisDrugController.getDrugCategories → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugCategories | — | — | — | 1 |
| 2 | `POST /api/merchant/his/drug-categories` | `HisDrugController.createDrugCategory` | HisDrugController.createDrugCategory → HisDrugController.getMerchantId → HisDrugServiceImpl.createDrugCategory | — | — | — | 1 |
| 3 | `PUT /api/merchant/his/drug-categories/{id}` | `HisDrugController.updateDrugCategory` | HisDrugController.updateDrugCategory → HisDrugServiceImpl.updateDrugCategory | — | — | — | 1 |
| 4 | `DELETE /api/merchant/his/drug-categories/{id}` | `HisDrugController.deleteDrugCategory` | HisDrugController.deleteDrugCategory → HisDrugServiceImpl.deleteDrugCategory | — | — | — | 1 |
| 5 | `POST /api/merchant/his/drugs` | `HisDrugController.createDrug` | HisDrugController.createDrug → HisDrugController.getMerchantId → HisDrugServiceImpl.createDrug | — | — | — | 1 |
| 6 | `PUT /api/merchant/his/drugs/{id}` | `HisDrugController.updateDrug` | HisDrugController.updateDrug → HisDrugServiceImpl.updateDrug | — | — | — | 1 |
| 7 | `GET /api/merchant/his/drugs` | `HisDrugController.getDrugs` | HisDrugController.getDrugs → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugs | — | — | — | 1 |
| 8 | `GET /api/merchant/his/drugs/{id}` | `HisDrugController.getDrug` | HisDrugController.getDrug → HisDrugServiceImpl.getDrugById | — | — | — | 1 |
| 9 | `DELETE /api/merchant/his/drugs/{id}` | `HisDrugController.deleteDrug` | HisDrugController.deleteDrug → HisDrugServiceImpl.deleteDrug | — | — | — | 1 |
| 10 | `GET /api/merchant/his/drug-inventory` | `HisDrugController.getDrugInventory` | HisDrugController.getDrugInventory → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugInventory | — | — | — | 1 |
| 11 | `GET /api/merchant/his/drug-inventory/{id}` | `HisDrugController.getDrugInventoryById` | HisDrugController.getDrugInventoryById → HisDrugServiceImpl.getDrugInventoryById | — | — | — | 1 |
| 12 | `POST /api/merchant/his/drug-inbound` | `HisDrugController.createDrugInbound` | HisDrugController.createDrugInbound → HisDrugController.getMerchantId → HisDrugServiceImpl.createDrugInbound | — | — | — | 1 |
| 13 | `GET /api/merchant/his/drug-inbound` | `HisDrugController.getDrugInbounds` | HisDrugController.getDrugInbounds → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugInbounds | — | — | — | 1 |
| 14 | `POST /api/merchant/his/drug-inbound/{id}/confirm` | `HisDrugController.confirmDrugInbound` | HisDrugController.confirmDrugInbound → HisDrugController.getUserId → HisDrugServiceImpl.confirmDrugInbound | — | — | — | 1 |
| 15 | `POST /api/merchant/his/drug-outbound` | `HisDrugController.createDrugOutbound` | HisDrugController.createDrugOutbound → HisDrugController.getMerchantId → HisDrugServiceImpl.createDrugOutbound | — | — | — | 1 |
| 16 | `GET /api/merchant/his/drug-outbound` | `HisDrugController.getDrugOutbounds` | HisDrugController.getDrugOutbounds → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugOutbounds | — | — | — | 1 |
| 17 | `POST /api/merchant/his/drug-outbound/{id}/confirm` | `HisDrugController.confirmDrugOutbound` | HisDrugController.confirmDrugOutbound → HisDrugController.getUserId → HisDrugServiceImpl.confirmDrugOutbound | — | — | — | 1 |
| 18 | `GET /api/merchant/his/drug-stock-warnings` | `HisDrugController.getDrugStockWarnings` | HisDrugController.getDrugStockWarnings → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugStockWarnings | — | — | — | 1 |
| 19 | `GET /api/merchant/his/drug-expiry-warnings` | `HisDrugController.getDrugExpiryWarnings` | HisDrugController.getDrugExpiryWarnings → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugExpiryWarnings | — | — | — | 1 |
| 20 | `POST /api/merchant/his/drug-stock-warnings/{id}/handle` | `HisDrugController.handleStockWarning` | HisDrugController.handleStockWarning → HisDrugController.getUserId → HisDrugServiceImpl.handleStockWarning | — | — | — | 1 |
| 21 | `POST /api/merchant/his/prescription-audit` | `HisDrugController.auditPrescription` | HisDrugController.auditPrescription → HisDrugController.getUserId → HisDrugServiceImpl.auditPrescription | — | — | — | 1 |
| 22 | `GET /api/merchant/his/drug-stats` | `HisDrugController.getDrugStats` | HisDrugController.getDrugStats → HisDrugController.getMerchantId → HisDrugServiceImpl.getDrugStats | — | — | — | 1 |
| 23 | `POST /api/merchant/medical-records` | `HisMedicalRecordController.createMedicalRecord` | HisMedicalRecordController.createMedicalRecord → HisMedicalRecordServiceImpl.createMedicalRecord | — | — | — | 1 |
| 24 | `PUT /api/merchant/medical-records/{id}` | `HisMedicalRecordController.updateMedicalRecord` | HisMedicalRecordController.updateMedicalRecord → HisMedicalRecordServiceImpl.updateMedicalRecord | — | — | — | 1 |
| 25 | `GET /api/merchant/medical-records/{id}` | `HisMedicalRecordController.getMedicalRecord` | HisMedicalRecordController.getMedicalRecord → HisMedicalRecordServiceImpl.getMedicalRecordById | — | — | — | 1 |
| 26 | `GET /api/merchant/medical-records/number/{recordNumber}` | `HisMedicalRecordController.getMedicalRecordByNumber` | HisMedicalRecordController.getMedicalRecordByNumber → HisMedicalRecordServiceImpl.getMedicalRecordByNumber | — | — | — | 1 |
| 27 | `GET /api/merchant/medical-records/search` | `HisMedicalRecordController.searchMedicalRecords` | HisMedicalRecordController.searchMedicalRecords → HisMedicalRecordServiceImpl.searchMedicalRecords | — | — | — | 1 |
| 28 | `GET /api/merchant/medical-records/pet/{petId}` | `HisMedicalRecordController.getMedicalRecordsByPetId` | HisMedicalRecordController.getMedicalRecordsByPetId → HisMedicalRecordServiceImpl.getMedicalRecordsByPetId | — | — | — | 1 |
| 29 | `DELETE /api/merchant/medical-records/{id}` | `HisMedicalRecordController.deleteMedicalRecord` | HisMedicalRecordController.deleteMedicalRecord → HisMedicalRecordServiceImpl.deleteMedicalRecord | — | — | — | 1 |
| 30 | `POST /api/merchant/medical-records/{id}/archive` | `HisMedicalRecordController.archiveMedicalRecord` | HisMedicalRecordController.archiveMedicalRecord → HisMedicalRecordServiceImpl.archiveMedicalRecord | — | — | — | 1 |
| 31 | `POST /api/merchant/medical-records/batch-archive` | `HisMedicalRecordController.batchArchiveMedicalRecords` | HisMedicalRecordController.batchArchiveMedicalRecords → HisMedicalRecordServiceImpl.batchArchiveMedicalRecords | — | — | — | 1 |
| 32 | `POST /api/merchant/medical-records/{id}/unarchive` | `HisMedicalRecordController.unarchiveMedicalRecord` | HisMedicalRecordController.unarchiveMedicalRecord → HisMedicalRecordServiceImpl.unarchiveMedicalRecord | — | — | — | 1 |
| 33 | `POST /api/merchant/medical-records/{id}/complete` | `HisMedicalRecordController.completeMedicalRecord` | HisMedicalRecordController.completeMedicalRecord → HisMedicalRecordServiceImpl.completeMedicalRecord | — | — | — | 1 |
| 34 | `GET /api/merchant/medical-records/pending-archive` | `HisMedicalRecordController.getPendingArchiveRecords` | HisMedicalRecordController.getPendingArchiveRecords → HisMedicalRecordServiceImpl.getPendingArchiveRecords | — | — | — | 1 |
| 35 | `POST /api/merchant/medical-records/{id}/attachments` | `HisMedicalRecordController.uploadAttachment` | HisMedicalRecordController.uploadAttachment → HisMedicalRecordServiceImpl.uploadAttachment | — | — | — | 1 |
| 36 | `GET /api/merchant/medical-records/{id}/attachments` | `HisMedicalRecordController.getAttachments` | HisMedicalRecordController.getAttachments → HisMedicalRecordServiceImpl.getAttachments | — | — | — | 1 |
| 37 | `DELETE /api/merchant/medical-records/attachments/{attachmentId}` | `HisMedicalRecordController.deleteAttachment` | HisMedicalRecordController.deleteAttachment → HisMedicalRecordServiceImpl.deleteAttachment | — | — | — | 1 |
| 38 | `POST /api/merchant/medical-records/{id}/permissions` | `HisMedicalRecordController.grantPermission` | HisMedicalRecordController.grantPermission → HisMedicalRecordServiceImpl.grantPermission | — | — | — | 1 |
| 39 | `DELETE /api/merchant/medical-records/{id}/permissions/{userId}` | `HisMedicalRecordController.revokePermission` | HisMedicalRecordController.revokePermission → HisMedicalRecordServiceImpl.revokePermission | — | — | — | 1 |
| 40 | `GET /api/merchant/medical-records/{id}/permissions` | `HisMedicalRecordController.getPermissions` | HisMedicalRecordController.getPermissions → HisMedicalRecordServiceImpl.getPermissions | — | — | — | 1 |
| 41 | `POST /api/merchant/medical-records/{id}/sync` | `HisMedicalRecordController.syncMedicalRecord` | HisMedicalRecordController.syncMedicalRecord → HisMedicalRecordServiceImpl.getMedicalRecordById → HisMedicalRecordServiceImpl.syncMedicalRecord | — | — | — | 1 |
| 42 | `POST /api/merchant/medical-records/{id}/print` | `HisMedicalRecordController.printMedicalRecord` | HisMedicalRecordController.printMedicalRecord → HisMedicalRecordServiceImpl.preparePrintData | — | — | — | 1 |
| 43 | `POST /api/merchant/medical-records/{id}/sync-to-user` | `HisMedicalRecordController.syncMedicalRecordToUser` | HisMedicalRecordController.syncMedicalRecordToUser → HisMedicalRecordServiceImpl.syncMedicalRecordToUser | — | — | — | 1 |
| 44 | `GET /api/merchant/his/surgery-rooms` | `HisSurgeryController.getSurgeryRooms` | HisSurgeryController.getSurgeryRooms → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.getSurgeryRooms | — | — | — | 1 |
| 45 | `GET /api/merchant/his/surgery-rooms/{id}` | `HisSurgeryController.getSurgeryRoom` | HisSurgeryController.getSurgeryRoom → HisSurgeryServiceImpl.getSurgeryRoomById | — | — | — | 1 |
| 46 | `POST /api/merchant/his/surgery-rooms` | `HisSurgeryController.createSurgeryRoom` | HisSurgeryController.createSurgeryRoom → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.createSurgeryRoom | — | — | — | 1 |
| 47 | `PUT /api/merchant/his/surgery-rooms/{id}` | `HisSurgeryController.updateSurgeryRoom` | HisSurgeryController.updateSurgeryRoom → HisSurgeryServiceImpl.updateSurgeryRoom | — | — | — | 1 |
| 48 | `DELETE /api/merchant/his/surgery-rooms/{id}` | `HisSurgeryController.deleteSurgeryRoom` | HisSurgeryController.deleteSurgeryRoom → HisSurgeryServiceImpl.deleteSurgeryRoom | — | — | — | 1 |
| 49 | `POST /api/merchant/his/surgery-appointments` | `HisSurgeryController.createSurgeryAppointment` | HisSurgeryController.createSurgeryAppointment → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.createSurgeryAppointment | — | — | — | 1 |
| 50 | `PUT /api/merchant/his/surgery-appointments/{id}` | `HisSurgeryController.updateSurgeryAppointment` | HisSurgeryController.updateSurgeryAppointment → HisSurgeryServiceImpl.updateSurgeryAppointment | — | — | — | 1 |
| 51 | `GET /api/merchant/his/surgery-appointments` | `HisSurgeryController.getSurgeryAppointments` | HisSurgeryController.getSurgeryAppointments → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.getSurgeryAppointments | — | — | — | 1 |
| 52 | `GET /api/merchant/his/surgery-appointments/{id}` | `HisSurgeryController.getSurgeryAppointment` | HisSurgeryController.getSurgeryAppointment → HisSurgeryServiceImpl.getSurgeryAppointmentById | — | — | — | 1 |
| 53 | `POST /api/merchant/his/surgery-appointments/{id}/confirm` | `HisSurgeryController.confirmSurgeryAppointment` | HisSurgeryController.confirmSurgeryAppointment → HisSurgeryController.getUserId → HisSurgeryServiceImpl.confirmSurgeryAppointment | — | — | — | 1 |
| 54 | `POST /api/merchant/his/surgery-appointments/{id}/cancel` | `HisSurgeryController.cancelSurgeryAppointment` | HisSurgeryController.cancelSurgeryAppointment → HisSurgeryController.getUserId → HisSurgeryServiceImpl.cancelSurgeryAppointment | — | — | — | 1 |
| 55 | `POST /api/merchant/his/surgery-records` | `HisSurgeryController.createSurgeryRecord` | HisSurgeryController.createSurgeryRecord → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.createSurgeryRecord | — | — | — | 1 |
| 56 | `PUT /api/merchant/his/surgery-records/{id}` | `HisSurgeryController.updateSurgeryRecord` | HisSurgeryController.updateSurgeryRecord → HisSurgeryServiceImpl.updateSurgeryRecord | — | — | — | 1 |
| 57 | `GET /api/merchant/his/surgery-records` | `HisSurgeryController.getSurgeryRecords` | HisSurgeryController.getSurgeryRecords → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.getSurgeryRecords | — | — | — | 1 |
| 58 | `GET /api/merchant/his/surgery-records/{id}` | `HisSurgeryController.getSurgeryRecord` | HisSurgeryController.getSurgeryRecord → HisSurgeryServiceImpl.getSurgeryRecordById | — | — | — | 1 |
| 59 | `POST /api/merchant/his/surgery-records/{id}/review` | `HisSurgeryController.reviewSurgeryRecord` | HisSurgeryController.reviewSurgeryRecord → HisSurgeryController.getUserId → HisSurgeryServiceImpl.reviewSurgeryRecord | — | — | — | 1 |
| 60 | `GET /api/merchant/his/surgery-instruments` | `HisSurgeryController.getSurgeryInstruments` | HisSurgeryController.getSurgeryInstruments → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.getSurgeryInstruments | — | — | — | 1 |
| 61 | `GET /api/merchant/his/surgery-instruments/{id}` | `HisSurgeryController.getSurgeryInstrument` | HisSurgeryController.getSurgeryInstrument → HisSurgeryServiceImpl.getSurgeryInstrumentById | — | — | — | 1 |
| 62 | `POST /api/merchant/his/surgery-instruments` | `HisSurgeryController.createSurgeryInstrument` | HisSurgeryController.createSurgeryInstrument → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.createSurgeryInstrument | — | — | — | 1 |
| 63 | `PUT /api/merchant/his/surgery-instruments/{id}` | `HisSurgeryController.updateSurgeryInstrument` | HisSurgeryController.updateSurgeryInstrument → HisSurgeryServiceImpl.updateSurgeryInstrument | — | — | — | 1 |
| 64 | `DELETE /api/merchant/his/surgery-instruments/{id}` | `HisSurgeryController.deleteSurgeryInstrument` | HisSurgeryController.deleteSurgeryInstrument → HisSurgeryServiceImpl.deleteSurgeryInstrument | — | — | — | 1 |
| 65 | `POST /api/merchant/his/disinfection-records` | `HisSurgeryController.createDisinfectionRecord` | HisSurgeryController.createDisinfectionRecord → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.createDisinfectionRecord | — | — | — | 1 |
| 66 | `GET /api/merchant/his/disinfection-records` | `HisSurgeryController.getDisinfectionRecords` | HisSurgeryController.getDisinfectionRecords → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.getDisinfectionRecords | — | — | — | 1 |
| 67 | `GET /api/merchant/his/surgery-stats` | `HisSurgeryController.getSurgeryStats` | HisSurgeryController.getSurgeryStats → HisSurgeryController.getMerchantId → HisSurgeryServiceImpl.getSurgeryStats | — | — | — | 1 |
| 68 | `POST /api/merchant/treatments/consultations` | `HisTreatmentController.createConsultation` | HisTreatmentController.createConsultation → HisTreatmentServiceImpl.createConsultationRecord | — | — | — | 1 |
| 69 | `GET /api/merchant/treatments/consultations/medical-record/{medicalRecordId}` | `HisTreatmentController.getConsultations` | HisTreatmentController.getConsultations → HisTreatmentServiceImpl.getConsultationRecords | — | — | — | 1 |
| 70 | `POST /api/merchant/treatments/consultations/{id}/complete` | `HisTreatmentController.completeConsultation` | HisTreatmentController.completeConsultation → HisTreatmentServiceImpl.completeConsultation | — | — | — | 1 |
| 71 | `POST /api/merchant/treatments/diagnoses` | `HisTreatmentController.createDiagnosis` | HisTreatmentController.createDiagnosis → HisTreatmentServiceImpl.createDiagnosisResult | — | — | — | 1 |
| 72 | `GET /api/merchant/treatments/diagnoses/medical-record/{medicalRecordId}` | `HisTreatmentController.getDiagnoses` | HisTreatmentController.getDiagnoses → HisTreatmentServiceImpl.getDiagnosisResults | — | — | — | 1 |
| 73 | `POST /api/merchant/treatments/diagnoses/{id}/review` | `HisTreatmentController.reviewDiagnosis` | HisTreatmentController.reviewDiagnosis → HisTreatmentServiceImpl.reviewDiagnosisResult | — | — | — | 1 |
| 74 | `POST /api/merchant/treatments/treatment-plans` | `HisTreatmentController.createTreatmentPlan` | HisTreatmentController.createTreatmentPlan → HisTreatmentServiceImpl.createTreatmentPlan | — | — | — | 1 |
| 75 | `GET /api/merchant/treatments/treatment-plans/medical-record/{medicalRecordId}` | `HisTreatmentController.getTreatmentPlans` | HisTreatmentController.getTreatmentPlans → HisTreatmentServiceImpl.getTreatmentPlans | — | — | — | 1 |
| 76 | `POST /api/merchant/treatments/treatment-plans/{id}/execute` | `HisTreatmentController.executeTreatmentPlan` | HisTreatmentController.executeTreatmentPlan → HisTreatmentServiceImpl.executeTreatmentPlan | — | — | — | 1 |
| 77 | `POST /api/merchant/treatments/treatment-plans/{id}/complete` | `HisTreatmentController.completeTreatmentPlan` | HisTreatmentController.completeTreatmentPlan → HisTreatmentServiceImpl.completeTreatmentPlan | — | — | — | 1 |
| 78 | `POST /api/merchant/treatments/prescriptions` | `HisTreatmentController.createPrescription` | HisTreatmentController.createPrescription → HisTreatmentServiceImpl.createPrescription | — | — | — | 1 |
| 79 | `GET /api/merchant/treatments/prescriptions/medical-record/{medicalRecordId}` | `HisTreatmentController.getPrescriptions` | HisTreatmentController.getPrescriptions → HisTreatmentServiceImpl.getPrescriptions | — | — | — | 1 |
| 80 | `GET /api/merchant/treatments/prescriptions/{id}/items` | `HisTreatmentController.getPrescriptionItems` | HisTreatmentController.getPrescriptionItems → HisTreatmentServiceImpl.getPrescriptionItems | — | — | — | 1 |
| 81 | `POST /api/merchant/treatments/prescriptions/{id}/review` | `HisTreatmentController.reviewPrescription` | HisTreatmentController.reviewPrescription → HisTreatmentServiceImpl.reviewPrescription | — | — | — | 1 |
| 82 | `POST /api/merchant/treatments/prescriptions/{id}/dispense` | `HisTreatmentController.dispensePrescription` | HisTreatmentController.dispensePrescription → HisTreatmentServiceImpl.dispensePrescription | — | — | — | 1 |
| 83 | `GET /api/merchant/treatments/prescriptions/pending-review` | `HisTreatmentController.getPendingReviewPrescriptions` | HisTreatmentController.getPendingReviewPrescriptions → HisTreatmentServiceImpl.getPendingReviewPrescriptions | — | — | — | 1 |
| 84 | `POST /api/merchant/treatments/fees` | `HisTreatmentController.addTreatmentFee` | HisTreatmentController.addTreatmentFee → HisTreatmentServiceImpl.addTreatmentFee | — | — | — | 1 |
| 85 | `GET /api/merchant/treatments/fees/medical-record/{medicalRecordId}` | `HisTreatmentController.getTreatmentFees` | HisTreatmentController.getTreatmentFees → HisTreatmentServiceImpl.getTreatmentFees | — | — | — | 1 |
| 86 | `POST /api/merchant/treatments/fees/{id}/pay` | `HisTreatmentController.payFee` | HisTreatmentController.payFee → HisTreatmentServiceImpl.payFee | — | — | — | 1 |
| 87 | `GET /api/merchant/treatments/fees/statistics/total` | `HisTreatmentController.sumTotalAmount` | HisTreatmentController.sumTotalAmount → HisTreatmentServiceImpl.sumTotalAmount | — | — | — | 1 |
| 88 | `GET /api/merchant/treatments/fees/statistics/by-type` | `HisTreatmentController.groupFeesByType` | HisTreatmentController.groupFeesByType → HisTreatmentServiceImpl.groupFeesByType | — | — | — | 1 |
| 89 | `POST /api/merchant/treatments/his/treatment-plans` | `HisTreatmentController.createTreatmentPlanWithRecords` | HisTreatmentController.createTreatmentPlanWithRecords → HisTreatmentServiceImpl.createTreatmentPlanWithRecords | — | — | — | 1 |
| 90 | `PUT /api/merchant/treatments/his/treatment-plans/{id}` | `HisTreatmentController.updateTreatmentPlanWithRecords` | HisTreatmentController.updateTreatmentPlanWithRecords → HisTreatmentServiceImpl.updateTreatmentPlanWithRecords | — | — | — | 1 |
| 91 | `GET /api/merchant/treatments/his/treatment-plans/{id}` | `HisTreatmentController.getTreatmentPlanDetail` | HisTreatmentController.getTreatmentPlanDetail → HisTreatmentServiceImpl.getTreatmentPlanDetail | — | — | — | 1 |
| 92 | `GET /api/merchant/treatments/his/treatment-plans` | `HisTreatmentController.searchTreatmentPlans` | HisTreatmentController.searchTreatmentPlans → HisTreatmentServiceImpl.searchTreatmentPlans | — | — | — | 1 |
| 93 | `POST /api/merchant/treatments/his/medical-fees/calculate` | `HisTreatmentController.calculateTreatmentFees` | HisTreatmentController.calculateTreatmentFees → HisTreatmentServiceImpl.calculateTreatmentFees | — | — | — | 1 |
| 94 | `PUT /api/merchant/treatments/his/treatment-records/{id}/status` | `HisTreatmentController.updateTreatmentRecordStatus` | HisTreatmentController.updateTreatmentRecordStatus → HisTreatmentServiceImpl.updateTreatmentRecordStatus | — | — | — | 1 |
| 95 | `GET /api/merchant/treatments/his/treatment-records/plan/{planId}` | `HisTreatmentController.getTreatmentRecordsByPlanId` | HisTreatmentController.getTreatmentRecordsByPlanId → HisTreatmentServiceImpl.getTreatmentRecordsByPlanId | — | — | — | 1 |
| 96 | `GET /api/merchant/treatments/his/fee-summary/{medicalRecordId}` | `HisTreatmentController.getFeeSummary` | HisTreatmentController.getFeeSummary → HisTreatmentServiceImpl.getFeeSummary | — | — | — | 1 |
| 97 | `GET /api/merchant/his/examination-items` | `MerchantHisExaminationController.getExaminationItems` | MerchantHisExaminationController.getExaminationItems → HisExaminationServiceImpl.getExaminationItems | — | — | — | 1 |
| 98 | `GET /api/merchant/his/examination-items/by-type` | `MerchantHisExaminationController.getItemsByType` | MerchantHisExaminationController.getItemsByType → HisExaminationServiceImpl.getItemsByType | — | — | — | 1 |
| 99 | `GET /api/merchant/his/examination-items/{id}` | `MerchantHisExaminationController.getItemDetail` | MerchantHisExaminationController.getItemDetail → HisExaminationServiceImpl.getItemDetail | — | — | — | 1 |
| 100 | `POST /api/merchant/his/examination-applications` | `MerchantHisExaminationController.createApplication` | MerchantHisExaminationController.createApplication → HisExaminationServiceImpl.createApplication | — | — | — | 1 |
| 101 | `GET /api/merchant/his/examination-applications/{id}` | `MerchantHisExaminationController.getApplicationDetail` | MerchantHisExaminationController.getApplicationDetail → HisExaminationServiceImpl.getApplicationDetail | — | — | — | 1 |
| 102 | `GET /api/merchant/his/examination-applications/by-no/{applicationNo}` | `MerchantHisExaminationController.getApplicationByNo` | MerchantHisExaminationController.getApplicationByNo → HisExaminationServiceImpl.getApplicationByNo | — | — | — | 1 |
| 103 | `GET /api/merchant/his/examination-applications/{id}/items` | `MerchantHisExaminationController.getApplicationItems` | MerchantHisExaminationController.getApplicationItems → HisExaminationServiceImpl.getApplicationItems | — | — | — | 1 |
| 104 | `POST /api/merchant/his/examination-applications/{id}/cancel` | `MerchantHisExaminationController.cancelApplication` | MerchantHisExaminationController.cancelApplication → HisExaminationServiceImpl.cancelApplication | — | — | — | 1 |
| 105 | `GET /api/merchant/his/examination-applications/pending` | `MerchantHisExaminationController.getPendingApplications` | MerchantHisExaminationController.getPendingApplications → HisExaminationServiceImpl.getPendingApplications | — | — | — | 1 |
| 106 | `PUT /api/merchant/his/examination-results/{applicationId}` | `MerchantHisExaminationController.submitResult` | MerchantHisExaminationController.submitResult → HisExaminationServiceImpl.submitResult | — | — | — | 1 |
| 107 | `GET /api/merchant/his/examination-results/{applicationId}` | `MerchantHisExaminationController.getResults` | MerchantHisExaminationController.getResults → HisExaminationServiceImpl.getResults | — | — | — | 1 |
| 108 | `POST /api/merchant/his/examination-results/{id}/review` | `MerchantHisExaminationController.reviewResult` | MerchantHisExaminationController.reviewResult → HisExaminationServiceImpl.reviewResult | — | — | — | 1 |
| 109 | `GET /api/merchant/his/examination-results/pending-review` | `MerchantHisExaminationController.getPendingReviewResults` | MerchantHisExaminationController.getPendingReviewResults → HisExaminationServiceImpl.getPendingReviewResults | — | — | — | 1 |
| 110 | `POST /api/merchant/his/examination-reports/{applicationId}/generate` | `MerchantHisExaminationController.generateReport` | MerchantHisExaminationController.generateReport → HisExaminationServiceImpl.generateReport | — | — | — | 1 |
| 111 | `GET /api/merchant/his/examination-reports/{id}` | `MerchantHisExaminationController.getReport` | MerchantHisExaminationController.getReport → HisExaminationServiceImpl.getReport | — | — | — | 1 |
| 112 | `GET /api/merchant/his/examination-reports/by-no/{reportNo}` | `MerchantHisExaminationController.getReportByNo` | MerchantHisExaminationController.getReportByNo → HisExaminationServiceImpl.getReportByNo | — | — | — | 1 |
| 113 | `GET /api/merchant/his/examination-applications/{id}/report` | `MerchantHisExaminationController.getReportByApplicationId` | MerchantHisExaminationController.getReportByApplicationId → HisExaminationServiceImpl.getReportByApplicationId | — | — | — | 1 |
| 114 | `GET /api/merchant/his/examination-reports/by-pet` | `MerchantHisExaminationController.getReportsByPetId` | MerchantHisExaminationController.getReportsByPetId → HisExaminationServiceImpl.getReportsByPetId | — | — | — | 1 |
| 115 | `POST /api/merchant/his/examination-reports/{id}/print` | `MerchantHisExaminationController.markReportAsPrinted` | MerchantHisExaminationController.markReportAsPrinted → HisExaminationServiceImpl.markReportAsPrinted | — | — | — | 1 |
| 116 | `POST /api/merchant/his/examination-reports/{id}/send` | `MerchantHisExaminationController.markReportAsSent` | MerchantHisExaminationController.markReportAsSent → HisExaminationServiceImpl.markReportAsSent | — | — | — | 1 |
| 117 | `GET /api/merchant/his/statistics/applications` | `MerchantHisExaminationController.countApplications` | MerchantHisExaminationController.countApplications → HisExaminationServiceImpl.countApplications | — | — | — | 1 |
| 118 | `GET /api/merchant/his/statistics/critical-values` | `MerchantHisExaminationController.countCriticalValues` | MerchantHisExaminationController.countCriticalValues → HisExaminationServiceImpl.countCriticalValues | — | — | — | 1 |
| 119 | `POST /api/prescriptions/{prescriptionId}/upload` | `PrescriptionController.uploadPrescriptionImages` | PrescriptionController.uploadPrescriptionImages → PrescriptionAuditServiceImpl.uploadPrescriptionImages | — | — | — | 1 |
| 120 | `POST /api/prescriptions/{prescriptionId}/submit` | `PrescriptionController.submitForAudit` | PrescriptionController.submitForAudit → PrescriptionAuditServiceImpl.submitForAudit | — | — | — | 1 |
| 121 | `POST /api/prescriptions/{prescriptionId}/audit` | `PrescriptionController.auditPrescription` | PrescriptionController.auditPrescription → PrescriptionAuditServiceImpl.auditPrescription | — | — | — | 1 |
| 122 | `GET /api/prescriptions/{prescriptionId}/status` | `PrescriptionController.getPrescriptionStatus` | PrescriptionController.getPrescriptionStatus → PrescriptionAuditServiceImpl.getPrescriptionStatus | — | — | — | 1 |
| 123 | `GET /api/prescriptions/user/{userId}` | `PrescriptionController.getUserPrescriptions` | PrescriptionController.getUserPrescriptions → PrescriptionAuditServiceImpl.getUserPrescriptions | — | — | — | 1 |
| 124 | `GET /api/prescriptions/pending` | `PrescriptionController.getPendingPrescriptions` | PrescriptionController.getPendingPrescriptions → PrescriptionAuditServiceImpl.getPendingPrescriptions | — | — | — | 1 |
| 125 | `GET /api/prescriptions/{prescriptionId}/validate` | `PrescriptionController.validatePrescription` | PrescriptionController.validatePrescription → PrescriptionAuditServiceImpl.isValidPrescription | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/merchant/his/drug-categories` — 获取药品分类列表：获取药品分类列表，支持父级分类筛选

- **接口标识**：`GET /api/merchant/his/drug-categories`（Controller：`HisDrugController.getDrugCategories`，`src/main/java/com/petshop/controller/api/HisDrugController.java:27`；方法头行 `28`）
- **模块/用途**：`his`；获取药品分类列表：获取药品分类列表，支持父级分类筛选
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugCategories`（`src/main/java/com/petshop/controller/api/HisDrugController.java:28`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugCategories`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugCategories` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:33）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugCategories`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 34 行）：`return drugService.getDrugCategories(merchantId, parentId, status);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugCategories(merchantId, parentId, status);
```

`HisDrugServiceImpl.getDrugCategories`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:16`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugCategories），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/merchant/his/drug-categories` — 创建药品分类：新增药品分类

- **接口标识**：`POST /api/merchant/his/drug-categories`（Controller：`HisDrugController.createDrugCategory`，`src/main/java/com/petshop/controller/api/HisDrugController.java:38`；方法头行 `39`）
- **模块/用途**：`his`；创建药品分类：新增药品分类
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.createDrugCategory`（`src/main/java/com/petshop/controller/api/HisDrugController.java:39`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.createDrugCategory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.createDrugCategory` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.createDrugCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return drugService.createDrugCategory(category);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        category.setMerchantId(merchantId);
        return drugService.createDrugCategory(category);
```

`HisDrugServiceImpl.createDrugCategory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.createDrugCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `PUT /api/merchant/his/drug-categories/{id}` — 更新药品分类：更新药品分类信息

- **接口标识**：`PUT /api/merchant/his/drug-categories/{id}`（Controller：`HisDrugController.updateDrugCategory`，`src/main/java/com/petshop/controller/api/HisDrugController.java:49`；方法头行 `50`）
- **模块/用途**：`his`；更新药品分类：更新药品分类信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.updateDrugCategory`（`src/main/java/com/petshop/controller/api/HisDrugController.java:50`）
  - `HisDrugServiceImpl.updateDrugCategory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.updateDrugCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 54 行）：`return drugService.updateDrugCategory(category);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        category.setId(id);
        return drugService.updateDrugCategory(category);
```

`HisDrugServiceImpl.updateDrugCategory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.updateDrugCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `DELETE /api/merchant/his/drug-categories/{id}` — 删除药品分类：删除药品分类

- **接口标识**：`DELETE /api/merchant/his/drug-categories/{id}`（Controller：`HisDrugController.deleteDrugCategory`，`src/main/java/com/petshop/controller/api/HisDrugController.java:58`；方法头行 `59`）
- **模块/用途**：`his`；删除药品分类：删除药品分类
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.deleteDrugCategory`（`src/main/java/com/petshop/controller/api/HisDrugController.java:59`）
  - `HisDrugServiceImpl.deleteDrugCategory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.deleteDrugCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return drugService.deleteDrugCategory(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return drugService.deleteDrugCategory(id);
```

`HisDrugServiceImpl.deleteDrugCategory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.deleteDrugCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `POST /api/merchant/his/drugs` — 创建药品：新增药品信息

- **接口标识**：`POST /api/merchant/his/drugs`（Controller：`HisDrugController.createDrug`，`src/main/java/com/petshop/controller/api/HisDrugController.java:65`；方法头行 `66`）
- **模块/用途**：`his`；创建药品：新增药品信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.createDrug`（`src/main/java/com/petshop/controller/api/HisDrugController.java:66`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.createDrug`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.createDrug` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:70）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.createDrug`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return drugService.createDrug(drug);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        drug.setMerchantId(merchantId);
        return drugService.createDrug(drug);
```

`HisDrugServiceImpl.createDrug`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.createDrug），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `PUT /api/merchant/his/drugs/{id}` — 更新药品：更新药品信息

- **接口标识**：`PUT /api/merchant/his/drugs/{id}`（Controller：`HisDrugController.updateDrug`，`src/main/java/com/petshop/controller/api/HisDrugController.java:76`；方法头行 `77`）
- **模块/用途**：`his`；更新药品：更新药品信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.updateDrug`（`src/main/java/com/petshop/controller/api/HisDrugController.java:77`）
  - `HisDrugServiceImpl.updateDrug`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.updateDrug`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return drugService.updateDrug(drug);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        drug.setId(id);
        return drugService.updateDrug(drug);
```

`HisDrugServiceImpl.updateDrug`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.updateDrug），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/merchant/his/drugs` — 获取药品列表：获取药品列表，支持分类、关键字筛选

- **接口标识**：`GET /api/merchant/his/drugs`（Controller：`HisDrugController.getDrugs`，`src/main/java/com/petshop/controller/api/HisDrugController.java:85`；方法头行 `86`）
- **模块/用途**：`his`；获取药品列表：获取药品列表，支持分类、关键字筛选
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugs`（`src/main/java/com/petshop/controller/api/HisDrugController.java:86`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugs`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugs` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:94）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 95 行）：`return drugService.getDrugs(merchantId, categoryId, keyword, status, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugs(merchantId, categoryId, keyword, status, page, size);
```

`HisDrugServiceImpl.getDrugs`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `GET /api/merchant/his/drugs/{id}` — 获取药品详情：根据 ID 获取药品详细信息

- **接口标识**：`GET /api/merchant/his/drugs/{id}`（Controller：`HisDrugController.getDrug`，`src/main/java/com/petshop/controller/api/HisDrugController.java:99`；方法头行 `100`）
- **模块/用途**：`his`；获取药品详情：根据 ID 获取药品详细信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrug`（`src/main/java/com/petshop/controller/api/HisDrugController.java:100`）
  - `HisDrugServiceImpl.getDrugById`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return drugService.getDrugById(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return drugService.getDrugById(id);
```

`HisDrugServiceImpl.getDrugById`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `DELETE /api/merchant/his/drugs/{id}` — 删除药品：删除药品

- **接口标识**：`DELETE /api/merchant/his/drugs/{id}`（Controller：`HisDrugController.deleteDrug`，`src/main/java/com/petshop/controller/api/HisDrugController.java:106`；方法头行 `107`）
- **模块/用途**：`his`；删除药品：删除药品
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.deleteDrug`（`src/main/java/com/petshop/controller/api/HisDrugController.java:107`）
  - `HisDrugServiceImpl.deleteDrug`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.deleteDrug`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return drugService.deleteDrug(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return drugService.deleteDrug(id);
```

`HisDrugServiceImpl.deleteDrug`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.deleteDrug），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/merchant/his/drug-inventory` — 获取药品库存列表：获取药品库存列表

- **接口标识**：`GET /api/merchant/his/drug-inventory`（Controller：`HisDrugController.getDrugInventory`，`src/main/java/com/petshop/controller/api/HisDrugController.java:113`；方法头行 `114`）
- **模块/用途**：`his`；获取药品库存列表：获取药品库存列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugInventory`（`src/main/java/com/petshop/controller/api/HisDrugController.java:114`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugInventory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugInventory` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:120）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return drugService.getDrugInventory(merchantId, drugId, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugInventory(merchantId, drugId, page, size);
```

`HisDrugServiceImpl.getDrugInventory`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:61`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/merchant/his/drug-inventory/{id}` — 获取药品库存详情：根据 ID 获取药品库存详细信息

- **接口标识**：`GET /api/merchant/his/drug-inventory/{id}`（Controller：`HisDrugController.getDrugInventoryById`，`src/main/java/com/petshop/controller/api/HisDrugController.java:125`；方法头行 `126`）
- **模块/用途**：`his`；获取药品库存详情：根据 ID 获取药品库存详细信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugInventoryById`（`src/main/java/com/petshop/controller/api/HisDrugController.java:126`）
  - `HisDrugServiceImpl.getDrugInventoryById`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugInventoryById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 128 行）：`return drugService.getDrugInventoryById(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return drugService.getDrugInventoryById(id);
```

`HisDrugServiceImpl.getDrugInventoryById`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:66`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugInventoryById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/merchant/his/drug-inbound` — 创建药品入库：创建药品入库单

- **接口标识**：`POST /api/merchant/his/drug-inbound`（Controller：`HisDrugController.createDrugInbound`，`src/main/java/com/petshop/controller/api/HisDrugController.java:132`；方法头行 `133`）
- **模块/用途**：`his`；创建药品入库：创建药品入库单
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.createDrugInbound`（`src/main/java/com/petshop/controller/api/HisDrugController.java:133`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.createDrugInbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.createDrugInbound` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:137）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.createDrugInbound`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 139 行）：`return drugService.createDrugInbound(inbound);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        inbound.setMerchantId(merchantId);
        return drugService.createDrugInbound(inbound);
```

`HisDrugServiceImpl.createDrugInbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:71`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.createDrugInbound），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/merchant/his/drug-inbound` — 获取药品入库列表：获取药品入库记录列表

- **接口标识**：`GET /api/merchant/his/drug-inbound`（Controller：`HisDrugController.getDrugInbounds`，`src/main/java/com/petshop/controller/api/HisDrugController.java:143`；方法头行 `144`）
- **模块/用途**：`his`；获取药品入库列表：获取药品入库记录列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugInbounds`（`src/main/java/com/petshop/controller/api/HisDrugController.java:144`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugInbounds`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugInbounds` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:151）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugInbounds`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 152 行）：`return drugService.getDrugInbounds(merchantId, drugId, status, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugInbounds(merchantId, drugId, status, page, size);
```

`HisDrugServiceImpl.getDrugInbounds`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:76`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugInbounds），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `POST /api/merchant/his/drug-inbound/{id}/confirm` — 确认药品入库：确认药品入库

- **接口标识**：`POST /api/merchant/his/drug-inbound/{id}/confirm`（Controller：`HisDrugController.confirmDrugInbound`，`src/main/java/com/petshop/controller/api/HisDrugController.java:156`；方法头行 `157`）
- **模块/用途**：`his`；确认药品入库：确认药品入库
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.confirmDrugInbound`（`src/main/java/com/petshop/controller/api/HisDrugController.java:157`）
  - `HisDrugController.getUserId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:271`）
  - `HisDrugServiceImpl.confirmDrugInbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.confirmDrugInbound` → `HisDrugController.getUserId` [遗留核心业务]（HisDrugController:161）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.confirmDrugInbound`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 162 行）：`return drugService.confirmDrugInbound(id, inspectorId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long inspectorId = getUserId(userDetails);
        return drugService.confirmDrugInbound(id, inspectorId);
```

`HisDrugServiceImpl.confirmDrugInbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:81`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.confirmDrugInbound），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `POST /api/merchant/his/drug-outbound` — 创建药品出库：创建药品出库单

- **接口标识**：`POST /api/merchant/his/drug-outbound`（Controller：`HisDrugController.createDrugOutbound`，`src/main/java/com/petshop/controller/api/HisDrugController.java:166`；方法头行 `167`）
- **模块/用途**：`his`；创建药品出库：创建药品出库单
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.createDrugOutbound`（`src/main/java/com/petshop/controller/api/HisDrugController.java:167`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.createDrugOutbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.createDrugOutbound` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:171）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.createDrugOutbound`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 173 行）：`return drugService.createDrugOutbound(outbound);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        outbound.setMerchantId(merchantId);
        return drugService.createDrugOutbound(outbound);
```

`HisDrugServiceImpl.createDrugOutbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:86`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.createDrugOutbound），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/merchant/his/drug-outbound` — 获取药品出库列表：获取药品出库记录列表

- **接口标识**：`GET /api/merchant/his/drug-outbound`（Controller：`HisDrugController.getDrugOutbounds`，`src/main/java/com/petshop/controller/api/HisDrugController.java:177`；方法头行 `178`）
- **模块/用途**：`his`；获取药品出库列表：获取药品出库记录列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugOutbounds`（`src/main/java/com/petshop/controller/api/HisDrugController.java:178`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugOutbounds`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugOutbounds` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:185）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugOutbounds`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 186 行）：`return drugService.getDrugOutbounds(merchantId, drugId, status, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugOutbounds(merchantId, drugId, status, page, size);
```

`HisDrugServiceImpl.getDrugOutbounds`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:91`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugOutbounds），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `POST /api/merchant/his/drug-outbound/{id}/confirm` — 确认药品出库：确认药品出库

- **接口标识**：`POST /api/merchant/his/drug-outbound/{id}/confirm`（Controller：`HisDrugController.confirmDrugOutbound`，`src/main/java/com/petshop/controller/api/HisDrugController.java:190`；方法头行 `191`）
- **模块/用途**：`his`；确认药品出库：确认药品出库
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.confirmDrugOutbound`（`src/main/java/com/petshop/controller/api/HisDrugController.java:191`）
  - `HisDrugController.getUserId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:271`）
  - `HisDrugServiceImpl.confirmDrugOutbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.confirmDrugOutbound` → `HisDrugController.getUserId` [遗留核心业务]（HisDrugController:195）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.confirmDrugOutbound`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 196 行）：`return drugService.confirmDrugOutbound(id, senderId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long senderId = getUserId(userDetails);
        return drugService.confirmDrugOutbound(id, senderId);
```

`HisDrugServiceImpl.confirmDrugOutbound`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:96`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.confirmDrugOutbound），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/merchant/his/drug-stock-warnings` — 获取库存预警列表：获取药品库存预警列表

- **接口标识**：`GET /api/merchant/his/drug-stock-warnings`（Controller：`HisDrugController.getDrugStockWarnings`，`src/main/java/com/petshop/controller/api/HisDrugController.java:200`；方法头行 `201`）
- **模块/用途**：`his`；获取库存预警列表：获取药品库存预警列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugStockWarnings`（`src/main/java/com/petshop/controller/api/HisDrugController.java:201`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugStockWarnings`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugStockWarnings` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:208）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugStockWarnings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 209 行）：`return drugService.getDrugStockWarnings(merchantId, warningType, handleStatus, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugStockWarnings(merchantId, warningType, handleStatus, page, size);
```

`HisDrugServiceImpl.getDrugStockWarnings`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:101`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugStockWarnings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/merchant/his/drug-expiry-warnings` — 获取有效期预警列表：获取药品有效期预警列表

- **接口标识**：`GET /api/merchant/his/drug-expiry-warnings`（Controller：`HisDrugController.getDrugExpiryWarnings`，`src/main/java/com/petshop/controller/api/HisDrugController.java:213`；方法头行 `214`）
- **模块/用途**：`his`；获取有效期预警列表：获取药品有效期预警列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugExpiryWarnings`（`src/main/java/com/petshop/controller/api/HisDrugController.java:214`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugExpiryWarnings`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:106`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugExpiryWarnings` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:220）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugExpiryWarnings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 221 行）：`return drugService.getDrugExpiryWarnings(merchantId, days, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugExpiryWarnings(merchantId, days, page, size);
```

`HisDrugServiceImpl.getDrugExpiryWarnings`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:106`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugExpiryWarnings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `POST /api/merchant/his/drug-stock-warnings/{id}/handle` — 处理库存预警：处理药品库存预警

- **接口标识**：`POST /api/merchant/his/drug-stock-warnings/{id}/handle`（Controller：`HisDrugController.handleStockWarning`，`src/main/java/com/petshop/controller/api/HisDrugController.java:225`；方法头行 `226`）
- **模块/用途**：`his`；处理库存预警：处理药品库存预警
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.handleStockWarning`（`src/main/java/com/petshop/controller/api/HisDrugController.java:226`）
  - `HisDrugController.getUserId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:271`）
  - `HisDrugServiceImpl.handleStockWarning`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:111`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.handleStockWarning` → `HisDrugController.getUserId` [遗留核心业务]（HisDrugController:232）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.handleStockWarning`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 233 行）：`return drugService.handleStockWarning(id, handleStatus, description, handlerId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long handlerId = getUserId(userDetails);
        return drugService.handleStockWarning(id, handleStatus, description, handlerId);
```

`HisDrugServiceImpl.handleStockWarning`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:111`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.handleStockWarning），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `POST /api/merchant/his/prescription-audit` — 处方审核：审核处方

- **接口标识**：`POST /api/merchant/his/prescription-audit`（Controller：`HisDrugController.auditPrescription`，`src/main/java/com/petshop/controller/api/HisDrugController.java:237`；方法头行 `238`）
- **模块/用途**：`his`；处方审核：审核处方
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.auditPrescription`（`src/main/java/com/petshop/controller/api/HisDrugController.java:238`）
  - `HisDrugController.getUserId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:271`）
  - `HisDrugServiceImpl.auditPrescription`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:116`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.auditPrescription` → `HisDrugController.getUserId` [遗留核心业务]（HisDrugController:244）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.auditPrescription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 245 行）：`return drugService.auditPrescription(prescriptionId, status, reason, auditorId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long auditorId = getUserId(userDetails);
        return drugService.auditPrescription(prescriptionId, status, reason, auditorId);
```

`HisDrugServiceImpl.auditPrescription`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:116`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.auditPrescription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/merchant/his/drug-stats` — 获取药品统计信息：获取药品统计数据

- **接口标识**：`GET /api/merchant/his/drug-stats`（Controller：`HisDrugController.getDrugStats`，`src/main/java/com/petshop/controller/api/HisDrugController.java:249`；方法头行 `250`）
- **模块/用途**：`his`；获取药品统计信息：获取药品统计数据
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisDrugController.getDrugStats`（`src/main/java/com/petshop/controller/api/HisDrugController.java:250`）
  - `HisDrugController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisDrugController.java:262`）
  - `HisDrugServiceImpl.getDrugStats`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:121`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisDrugController.getDrugStats` → `HisDrugController.getMerchantId` [遗留核心业务]（HisDrugController:255）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisDrugServiceImpl.getDrugStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 256 行）：`return drugService.getDrugStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugStats(merchantId, startDate, endDate);
```

`HisDrugServiceImpl.getDrugStats`（`src/main/java/com/petshop/service/his/impl/HisDrugServiceImpl.java:121`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisDrugServiceImpl.getDrugStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `POST /api/merchant/medical-records` — 创建病历：创建新的电子病历

- **接口标识**：`POST /api/merchant/medical-records`（Controller：`HisMedicalRecordController.createMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:36`；方法头行 `38`）
- **模块/用途**：`his`；创建病历：创建新的电子病历
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.createMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:38`）
  - `HisMedicalRecordServiceImpl.createMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.createMedicalRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.createMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecord record = medicalRecordService.createMedicalRecord(
            request, userDetails.getMerchantId().longValue(), userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", record);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.createMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.createMedicalRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `PUT /api/merchant/medical-records/{id}` — 更新病历：更新病历信息

- **接口标识**：`PUT /api/merchant/medical-records/{id}`（Controller：`HisMedicalRecordController.updateMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:53`；方法头行 `55`）
- **模块/用途**：`his`；更新病历：更新病历信息
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.updateMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:55`）
  - `HisMedicalRecordServiceImpl.updateMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.updateMedicalRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.updateMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecord record = medicalRecordService.updateMedicalRecord(id, request, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "更新成功");
        response.put("data", record);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.updateMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:23`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.updateMedicalRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/merchant/medical-records/{id}` — 查询病历详情：根据 ID 查询病历详细信息

- **接口标识**：`GET /api/merchant/medical-records/{id}`（Controller：`HisMedicalRecordController.getMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:70`；方法头行 `72`）
- **模块/用途**：`his`；查询病历详情：根据 ID 查询病历详细信息
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.getMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:72`）
  - `HisMedicalRecordServiceImpl.getMedicalRecordById`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.getMedicalRecordById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.getMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecord record = medicalRecordService.getMedicalRecordById(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", record);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.getMedicalRecordById`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.getMedicalRecordById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/merchant/medical-records/number/{recordNumber}` — 根据病历编号查询：根据病历编号查询病历详细信息

- **接口标识**：`GET /api/merchant/medical-records/number/{recordNumber}`（Controller：`HisMedicalRecordController.getMedicalRecordByNumber`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:86`；方法头行 `88`）
- **模块/用途**：`his`；根据病历编号查询：根据病历编号查询病历详细信息
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.getMedicalRecordByNumber`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:88`）
  - `HisMedicalRecordServiceImpl.getMedicalRecordByNumber`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.getMedicalRecordByNumber`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.getMedicalRecordByNumber` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecord record = medicalRecordService.getMedicalRecordByNumber(recordNumber, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", record);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.getMedicalRecordByNumber`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:33`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.getMedicalRecordByNumber），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/merchant/medical-records/search` — 搜索病历：多条件搜索病历列表

- **接口标识**：`GET /api/merchant/medical-records/search`（Controller：`HisMedicalRecordController.searchMedicalRecords`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:102`；方法头行 `104`）
- **模块/用途**：`his`；搜索病历：多条件搜索病历列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.searchMedicalRecords`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:104`）
  - `HisMedicalRecordServiceImpl.searchMedicalRecords`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.searchMedicalRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.searchMedicalRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Page<HisMedicalRecord> page = medicalRecordService.searchMedicalRecords(
            request, userDetails.getMerchantId().longValue(), userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", page.getRecords());
        response.put("total", page.getTotal());
        response.put("pageNum", page.getCurrent());
        response.put("pageSize", page.getSize());

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.searchMedicalRecords`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:38`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.searchMedicalRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/merchant/medical-records/pet/{petId}` — 根据宠物 ID 查询病历：查询特定宠物的所有病历

- **接口标识**：`GET /api/merchant/medical-records/pet/{petId}`（Controller：`HisMedicalRecordController.getMedicalRecordsByPetId`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:122`；方法头行 `124`）
- **模块/用途**：`his`；根据宠物 ID 查询病历：查询特定宠物的所有病历
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.getMedicalRecordsByPetId`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:124`）
  - `HisMedicalRecordServiceImpl.getMedicalRecordsByPetId`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.getMedicalRecordsByPetId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.getMedicalRecordsByPetId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisMedicalRecord> records = medicalRecordService.getMedicalRecordsByPetId(petId, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", records);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.getMedicalRecordsByPetId`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:43`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.getMedicalRecordsByPetId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `DELETE /api/merchant/medical-records/{id}` — 删除病历：删除指定病历（只能删除未归档的病历）

- **接口标识**：`DELETE /api/merchant/medical-records/{id}`（Controller：`HisMedicalRecordController.deleteMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:138`；方法头行 `140`）
- **模块/用途**：`his`；删除病历：删除指定病历（只能删除未归档的病历）
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.deleteMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:140`）
  - `HisMedicalRecordServiceImpl.deleteMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.deleteMedicalRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 150 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.deleteMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.deleteMedicalRecord(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "删除成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.deleteMedicalRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `POST /api/merchant/medical-records/{id}/archive` — 归档病历：将已完成的病历归档

- **接口标识**：`POST /api/merchant/medical-records/{id}/archive`（Controller：`HisMedicalRecordController.archiveMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:153`；方法头行 `155`）
- **模块/用途**：`his`；归档病历：将已完成的病历归档
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.archiveMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:155`）
  - `HisMedicalRecordServiceImpl.archiveMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.archiveMedicalRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 165 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.archiveMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.archiveMedicalRecord(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "归档成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.archiveMedicalRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/merchant/medical-records/batch-archive` — 批量归档病历：批量归档多个病历

- **接口标识**：`POST /api/merchant/medical-records/batch-archive`（Controller：`HisMedicalRecordController.batchArchiveMedicalRecords`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:168`；方法头行 `170`）
- **模块/用途**：`his`；批量归档病历：批量归档多个病历
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.batchArchiveMedicalRecords`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:170`）
  - `HisMedicalRecordServiceImpl.batchArchiveMedicalRecords`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.batchArchiveMedicalRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 180 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.batchArchiveMedicalRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.batchArchiveMedicalRecords(ids, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "批量归档成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.batchArchiveMedicalRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `POST /api/merchant/medical-records/{id}/unarchive` — 取消归档病历：取消病历的归档状态

- **接口标识**：`POST /api/merchant/medical-records/{id}/unarchive`（Controller：`HisMedicalRecordController.unarchiveMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:183`；方法头行 `185`）
- **模块/用途**：`his`；取消归档病历：取消病历的归档状态
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.unarchiveMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:185`）
  - `HisMedicalRecordServiceImpl.unarchiveMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:63`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.unarchiveMedicalRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 195 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.unarchiveMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.unarchiveMedicalRecord(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "取消归档成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.unarchiveMedicalRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `POST /api/merchant/medical-records/{id}/complete` — 完成病历：将病历状态标记为已完成

- **接口标识**：`POST /api/merchant/medical-records/{id}/complete`（Controller：`HisMedicalRecordController.completeMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:198`；方法头行 `200`）
- **模块/用途**：`his`；完成病历：将病历状态标记为已完成
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.completeMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:200`）
  - `HisMedicalRecordServiceImpl.completeMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:68`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.completeMedicalRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 210 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.completeMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.completeMedicalRecord(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "完成成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.completeMedicalRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `GET /api/merchant/medical-records/pending-archive` — 获取待归档病历：获取超过指定天数的已完成病历列表

- **接口标识**：`GET /api/merchant/medical-records/pending-archive`（Controller：`HisMedicalRecordController.getPendingArchiveRecords`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:213`；方法头行 `215`）
- **模块/用途**：`his`；获取待归档病历：获取超过指定天数的已完成病历列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.getPendingArchiveRecords`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:215`）
  - `HisMedicalRecordServiceImpl.getPendingArchiveRecords`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:73`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.getPendingArchiveRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 227 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.getPendingArchiveRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisMedicalRecord> records = medicalRecordService.getPendingArchiveRecords(
            userDetails.getMerchantId().longValue(), daysThreshold);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", records);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.getPendingArchiveRecords`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:73`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.getPendingArchiveRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `POST /api/merchant/medical-records/{id}/attachments` — 上传病历附件：上传病历相关的图片、文档等附件

- **接口标识**：`POST /api/merchant/medical-records/{id}/attachments`（Controller：`HisMedicalRecordController.uploadAttachment`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:230`；方法头行 `232`）
- **模块/用途**：`his`；上传病历附件：上传病历相关的图片、文档等附件
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.uploadAttachment`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:232`）
  - `HisMedicalRecordServiceImpl.uploadAttachment`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.uploadAttachment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 254 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.uploadAttachment` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecordAttachmentRequest request = new HisMedicalRecordAttachmentRequest();
        request.setAttachmentType(attachmentType);
        request.setDescription(description);
        request.setFile(file);
        request.setFileUrl(fileUrl);

        HisMedicalRecordAttachment attachment = medicalRecordService.uploadAttachment(
            id, request, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "上传成功");
        response.put("data", attachment);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.uploadAttachment`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:78`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.uploadAttachment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/merchant/medical-records/{id}/attachments` — 获取病历附件列表：获取病历的所有附件

- **接口标识**：`GET /api/merchant/medical-records/{id}/attachments`（Controller：`HisMedicalRecordController.getAttachments`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:257`；方法头行 `259`）
- **模块/用途**：`his`；获取病历附件列表：获取病历的所有附件
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.getAttachments`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:259`）
  - `HisMedicalRecordServiceImpl.getAttachments`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.getAttachments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 271 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.getAttachments` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisMedicalRecordAttachment> attachments = medicalRecordService.getAttachments(
            id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", attachments);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.getAttachments`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:83`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.getAttachments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `DELETE /api/merchant/medical-records/attachments/{attachmentId}` — 删除病历附件：删除指定的病历附件

- **接口标识**：`DELETE /api/merchant/medical-records/attachments/{attachmentId}`（Controller：`HisMedicalRecordController.deleteAttachment`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:274`；方法头行 `276`）
- **模块/用途**：`his`；删除病历附件：删除指定的病历附件
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.deleteAttachment`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:276`）
  - `HisMedicalRecordServiceImpl.deleteAttachment`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.deleteAttachment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 286 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.deleteAttachment` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.deleteAttachment(attachmentId, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "删除成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.deleteAttachment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `POST /api/merchant/medical-records/{id}/permissions` — 授予病历访问权限：授予其他用户访问病历的权限

- **接口标识**：`POST /api/merchant/medical-records/{id}/permissions`（Controller：`HisMedicalRecordController.grantPermission`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:289`；方法头行 `291`）
- **模块/用途**：`his`；授予病历访问权限：授予其他用户访问病历的权限
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.grantPermission`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:291`）
  - `HisMedicalRecordServiceImpl.grantPermission`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.grantPermission`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 304 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.grantPermission` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecordPermission permission = medicalRecordService.grantPermission(
            id, request, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "授权成功");
        response.put("data", permission);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.grantPermission`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:93`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.grantPermission），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `DELETE /api/merchant/medical-records/{id}/permissions/{userId}` — 撤销病历访问权限：撤销用户的病历访问权限

- **接口标识**：`DELETE /api/merchant/medical-records/{id}/permissions/{userId}`（Controller：`HisMedicalRecordController.revokePermission`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:307`；方法头行 `309`）
- **模块/用途**：`his`；撤销病历访问权限：撤销用户的病历访问权限
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.revokePermission`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:309`）
  - `HisMedicalRecordServiceImpl.revokePermission`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:98`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.revokePermission`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 320 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.revokePermission` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.revokePermission(id, userId, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "撤销成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.revokePermission），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `GET /api/merchant/medical-records/{id}/permissions` — 获取病历权限列表：获取病历的所有访问权限

- **接口标识**：`GET /api/merchant/medical-records/{id}/permissions`（Controller：`HisMedicalRecordController.getPermissions`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:323`；方法头行 `325`）
- **模块/用途**：`his`；获取病历权限列表：获取病历的所有访问权限
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.getPermissions`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:325`）
  - `HisMedicalRecordServiceImpl.getPermissions`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:103`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.getPermissions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 337 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.getPermissions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisMedicalRecordPermission> permissions = medicalRecordService.getPermissions(
            id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", permissions);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.getPermissions`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:103`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.getPermissions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `POST /api/merchant/medical-records/{id}/sync` — 同步病历：将病历同步到其他机构

- **接口标识**：`POST /api/merchant/medical-records/{id}/sync`（Controller：`HisMedicalRecordController.syncMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:340`；方法头行 `342`）
- **模块/用途**：`his`；同步病历：将病历同步到其他机构
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.syncMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:342`）
  - `HisMedicalRecordServiceImpl.getMedicalRecordById`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:28`）
  - `HisMedicalRecordServiceImpl.syncMedicalRecord`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:113`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.getMedicalRecordById`、`HisMedicalRecordServiceImpl.syncMedicalRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 354 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.syncMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecord record = medicalRecordService.getMedicalRecordById(id, userDetails.getUserId().longValue());
        medicalRecordService.syncMedicalRecord(record, targetMerchantId);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "同步成功");

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.getMedicalRecordById`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.getMedicalRecordById、HisMedicalRecordServiceImpl.syncMedicalRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `POST /api/merchant/medical-records/{id}/print` — 打印病历：生成病历打印数据

- **接口标识**：`POST /api/merchant/medical-records/{id}/print`（Controller：`HisMedicalRecordController.printMedicalRecord`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:357`；方法头行 `359`）
- **模块/用途**：`his`；打印病历：生成病历打印数据
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.printMedicalRecord`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:359`）
  - `HisMedicalRecordServiceImpl.preparePrintData`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:118`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.preparePrintData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 372 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.printMedicalRecord` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisMedicalRecordPrintData printData = medicalRecordService.preparePrintData(
            id, request, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "生成成功");
        response.put("data", printData);

        return ResponseEntity.ok(response);
```

`HisMedicalRecordServiceImpl.preparePrintData`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:118`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.preparePrintData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `POST /api/merchant/medical-records/{id}/sync-to-user` — 同步病历至用户端：将病历同步到用户端供用户查看

- **接口标识**：`POST /api/merchant/medical-records/{id}/sync-to-user`（Controller：`HisMedicalRecordController.syncMedicalRecordToUser`，`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:375`；方法头行 `377`）
- **模块/用途**：`his`；同步病历至用户端：将病历同步到用户端供用户查看
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisMedicalRecordController.syncMedicalRecordToUser`（`src/main/java/com/petshop/controller/api/HisMedicalRecordController.java:377`）
  - `HisMedicalRecordServiceImpl.syncMedicalRecordToUser`（`src/main/java/com/petshop/service/his/impl/HisMedicalRecordServiceImpl.java:148`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisMedicalRecordServiceImpl.syncMedicalRecordToUser`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 388 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisMedicalRecordController.syncMedicalRecordToUser` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        medicalRecordService.syncMedicalRecordToUser(id, request, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "同步成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisMedicalRecordServiceImpl.syncMedicalRecordToUser），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 44. `GET /api/merchant/his/surgery-rooms` — 获取手术室列表：获取商家下的手术室列表，支持状态和类型筛选

- **接口标识**：`GET /api/merchant/his/surgery-rooms`（Controller：`HisSurgeryController.getSurgeryRooms`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:27`；方法头行 `28`）
- **模块/用途**：`his`；获取手术室列表：获取商家下的手术室列表，支持状态和类型筛选
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryRooms`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:28`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.getSurgeryRooms`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.getSurgeryRooms` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:35）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryRooms`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 36 行）：`return surgeryService.getSurgeryRooms(merchantId, status, roomType, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryRooms(merchantId, status, roomType, page, size);
```

`HisSurgeryServiceImpl.getSurgeryRooms`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:16`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryRooms），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 45. `GET /api/merchant/his/surgery-rooms/{id}` — 获取手术室详情：根据 ID 获取手术室详细信息

- **接口标识**：`GET /api/merchant/his/surgery-rooms/{id}`（Controller：`HisSurgeryController.getSurgeryRoom`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:40`；方法头行 `41`）
- **模块/用途**：`his`；获取手术室详情：根据 ID 获取手术室详细信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryRoom`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:41`）
  - `HisSurgeryServiceImpl.getSurgeryRoomById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryRoomById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 43 行）：`return surgeryService.getSurgeryRoomById(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return surgeryService.getSurgeryRoomById(id);
```

`HisSurgeryServiceImpl.getSurgeryRoomById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryRoomById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `POST /api/merchant/his/surgery-rooms` — 创建手术室：新增手术室信息

- **接口标识**：`POST /api/merchant/his/surgery-rooms`（Controller：`HisSurgeryController.createSurgeryRoom`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:47`；方法头行 `48`）
- **模块/用途**：`his`；创建手术室：新增手术室信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.createSurgeryRoom`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:48`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.createSurgeryRoom`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.createSurgeryRoom` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:52）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.createSurgeryRoom`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 54 行）：`return surgeryService.createSurgeryRoom(surgeryRoom);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        surgeryRoom.setMerchantId(merchantId);
        return surgeryService.createSurgeryRoom(surgeryRoom);
```

`HisSurgeryServiceImpl.createSurgeryRoom`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.createSurgeryRoom），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 47. `PUT /api/merchant/his/surgery-rooms/{id}` — 更新手术室：更新手术室信息

- **接口标识**：`PUT /api/merchant/his/surgery-rooms/{id}`（Controller：`HisSurgeryController.updateSurgeryRoom`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:58`；方法头行 `59`）
- **模块/用途**：`his`；更新手术室：更新手术室信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.updateSurgeryRoom`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:59`）
  - `HisSurgeryServiceImpl.updateSurgeryRoom`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.updateSurgeryRoom`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 63 行）：`return surgeryService.updateSurgeryRoom(surgeryRoom);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        surgeryRoom.setId(id);
        return surgeryService.updateSurgeryRoom(surgeryRoom);
```

`HisSurgeryServiceImpl.updateSurgeryRoom`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.updateSurgeryRoom），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 48. `DELETE /api/merchant/his/surgery-rooms/{id}` — 删除手术室：删除指定的手术室

- **接口标识**：`DELETE /api/merchant/his/surgery-rooms/{id}`（Controller：`HisSurgeryController.deleteSurgeryRoom`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:67`；方法头行 `68`）
- **模块/用途**：`his`；删除手术室：删除指定的手术室
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.deleteSurgeryRoom`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:68`）
  - `HisSurgeryServiceImpl.deleteSurgeryRoom`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.deleteSurgeryRoom`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return surgeryService.deleteSurgeryRoom(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return surgeryService.deleteSurgeryRoom(id);
```

`HisSurgeryServiceImpl.deleteSurgeryRoom`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.deleteSurgeryRoom），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 49. `POST /api/merchant/his/surgery-appointments` — 创建手术预约：创建新的手术预约申请

- **接口标识**：`POST /api/merchant/his/surgery-appointments`（Controller：`HisSurgeryController.createSurgeryAppointment`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:74`；方法头行 `75`）
- **模块/用途**：`his`；创建手术预约：创建新的手术预约申请
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.createSurgeryAppointment`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:75`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.createSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.createSurgeryAppointment` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.createSurgeryAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return surgeryService.createSurgeryAppointment(appointment);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        appointment.setMerchantId(merchantId);
        return surgeryService.createSurgeryAppointment(appointment);
```

`HisSurgeryServiceImpl.createSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.createSurgeryAppointment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `PUT /api/merchant/his/surgery-appointments/{id}` — 更新手术预约：更新手术预约信息

- **接口标识**：`PUT /api/merchant/his/surgery-appointments/{id}`（Controller：`HisSurgeryController.updateSurgeryAppointment`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:85`；方法头行 `86`）
- **模块/用途**：`his`；更新手术预约：更新手术预约信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.updateSurgeryAppointment`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:86`）
  - `HisSurgeryServiceImpl.updateSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.updateSurgeryAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return surgeryService.updateSurgeryAppointment(appointment);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        appointment.setId(id);
        return surgeryService.updateSurgeryAppointment(appointment);
```

`HisSurgeryServiceImpl.updateSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.updateSurgeryAppointment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 51. `GET /api/merchant/his/surgery-appointments` — 获取手术预约列表：获取商家的手术预约列表

- **接口标识**：`GET /api/merchant/his/surgery-appointments`（Controller：`HisSurgeryController.getSurgeryAppointments`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:94`；方法头行 `95`）
- **模块/用途**：`his`；获取手术预约列表：获取商家的手术预约列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryAppointments`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:95`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.getSurgeryAppointments`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.getSurgeryAppointments` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:101）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryAppointments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return surgeryService.getSurgeryAppointments(merchantId, status, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryAppointments(merchantId, status, page, size);
```

`HisSurgeryServiceImpl.getSurgeryAppointments`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryAppointments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `GET /api/merchant/his/surgery-appointments/{id}` — 获取手术预约详情：根据 ID 获取手术预约详细信息

- **接口标识**：`GET /api/merchant/his/surgery-appointments/{id}`（Controller：`HisSurgeryController.getSurgeryAppointment`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:106`；方法头行 `107`）
- **模块/用途**：`his`；获取手术预约详情：根据 ID 获取手术预约详细信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryAppointment`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:107`）
  - `HisSurgeryServiceImpl.getSurgeryAppointmentById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryAppointmentById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return surgeryService.getSurgeryAppointmentById(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return surgeryService.getSurgeryAppointmentById(id);
```

`HisSurgeryServiceImpl.getSurgeryAppointmentById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryAppointmentById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 53. `POST /api/merchant/his/surgery-appointments/{id}/confirm` — 确认手术预约：确认手术预约

- **接口标识**：`POST /api/merchant/his/surgery-appointments/{id}/confirm`（Controller：`HisSurgeryController.confirmSurgeryAppointment`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:113`；方法头行 `114`）
- **模块/用途**：`his`；确认手术预约：确认手术预约
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.confirmSurgeryAppointment`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:114`）
  - `HisSurgeryController.getUserId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:275`）
  - `HisSurgeryServiceImpl.confirmSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.confirmSurgeryAppointment` → `HisSurgeryController.getUserId` [遗留核心业务]（HisSurgeryController:118）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.confirmSurgeryAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return surgeryService.confirmSurgeryAppointment(id, userId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getUserId(userDetails);
        return surgeryService.confirmSurgeryAppointment(id, userId);
```

`HisSurgeryServiceImpl.confirmSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:61`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.confirmSurgeryAppointment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 54. `POST /api/merchant/his/surgery-appointments/{id}/cancel` — 取消手术预约：取消手术预约

- **接口标识**：`POST /api/merchant/his/surgery-appointments/{id}/cancel`（Controller：`HisSurgeryController.cancelSurgeryAppointment`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:123`；方法头行 `124`）
- **模块/用途**：`his`；取消手术预约：取消手术预约
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.cancelSurgeryAppointment`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:124`）
  - `HisSurgeryController.getUserId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:275`）
  - `HisSurgeryServiceImpl.cancelSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.cancelSurgeryAppointment` → `HisSurgeryController.getUserId` [遗留核心业务]（HisSurgeryController:129）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.cancelSurgeryAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 130 行）：`return surgeryService.cancelSurgeryAppointment(id, reason, userId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getUserId(userDetails);
        return surgeryService.cancelSurgeryAppointment(id, reason, userId);
```

`HisSurgeryServiceImpl.cancelSurgeryAppointment`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:66`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.cancelSurgeryAppointment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `POST /api/merchant/his/surgery-records` — 创建手术记录：创建手术记录

- **接口标识**：`POST /api/merchant/his/surgery-records`（Controller：`HisSurgeryController.createSurgeryRecord`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:134`；方法头行 `135`）
- **模块/用途**：`his`；创建手术记录：创建手术记录
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.createSurgeryRecord`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:135`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.createSurgeryRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.createSurgeryRecord` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:139）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.createSurgeryRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 141 行）：`return surgeryService.createSurgeryRecord(record);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        record.setMerchantId(merchantId);
        return surgeryService.createSurgeryRecord(record);
```

`HisSurgeryServiceImpl.createSurgeryRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:71`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.createSurgeryRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `PUT /api/merchant/his/surgery-records/{id}` — 更新手术记录：更新手术记录信息

- **接口标识**：`PUT /api/merchant/his/surgery-records/{id}`（Controller：`HisSurgeryController.updateSurgeryRecord`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:145`；方法头行 `146`）
- **模块/用途**：`his`；更新手术记录：更新手术记录信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.updateSurgeryRecord`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:146`）
  - `HisSurgeryServiceImpl.updateSurgeryRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.updateSurgeryRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 150 行）：`return surgeryService.updateSurgeryRecord(record);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        record.setId(id);
        return surgeryService.updateSurgeryRecord(record);
```

`HisSurgeryServiceImpl.updateSurgeryRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:76`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.updateSurgeryRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `GET /api/merchant/his/surgery-records` — 获取手术记录列表：获取商家的手术记录列表

- **接口标识**：`GET /api/merchant/his/surgery-records`（Controller：`HisSurgeryController.getSurgeryRecords`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:154`；方法头行 `155`）
- **模块/用途**：`his`；获取手术记录列表：获取商家的手术记录列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryRecords`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:155`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.getSurgeryRecords`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.getSurgeryRecords` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:160）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 161 行）：`return surgeryService.getSurgeryRecords(merchantId, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryRecords(merchantId, page, size);
```

`HisSurgeryServiceImpl.getSurgeryRecords`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:81`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 58. `GET /api/merchant/his/surgery-records/{id}` — 获取手术记录详情：根据 ID 获取手术记录详细信息

- **接口标识**：`GET /api/merchant/his/surgery-records/{id}`（Controller：`HisSurgeryController.getSurgeryRecord`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:165`；方法头行 `166`）
- **模块/用途**：`his`；获取手术记录详情：根据 ID 获取手术记录详细信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryRecord`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:166`）
  - `HisSurgeryServiceImpl.getSurgeryRecordById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryRecordById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 168 行）：`return surgeryService.getSurgeryRecordById(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return surgeryService.getSurgeryRecordById(id);
```

`HisSurgeryServiceImpl.getSurgeryRecordById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:86`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryRecordById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 59. `POST /api/merchant/his/surgery-records/{id}/review` — 审核手术记录：审核手术记录

- **接口标识**：`POST /api/merchant/his/surgery-records/{id}/review`（Controller：`HisSurgeryController.reviewSurgeryRecord`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:172`；方法头行 `173`）
- **模块/用途**：`his`；审核手术记录：审核手术记录
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.reviewSurgeryRecord`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:173`）
  - `HisSurgeryController.getUserId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:275`）
  - `HisSurgeryServiceImpl.reviewSurgeryRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.reviewSurgeryRecord` → `HisSurgeryController.getUserId` [遗留核心业务]（HisSurgeryController:178）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.reviewSurgeryRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 179 行）：`return surgeryService.reviewSurgeryRecord(id, status, reviewerId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long reviewerId = getUserId(userDetails);
        return surgeryService.reviewSurgeryRecord(id, status, reviewerId);
```

`HisSurgeryServiceImpl.reviewSurgeryRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:91`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.reviewSurgeryRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 60. `GET /api/merchant/his/surgery-instruments` — 获取手术器械列表：获取商家的手术器械列表

- **接口标识**：`GET /api/merchant/his/surgery-instruments`（Controller：`HisSurgeryController.getSurgeryInstruments`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:183`；方法头行 `184`）
- **模块/用途**：`his`；获取手术器械列表：获取商家的手术器械列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryInstruments`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:184`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.getSurgeryInstruments`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.getSurgeryInstruments` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:191）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryInstruments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 192 行）：`return surgeryService.getSurgeryInstruments(merchantId, category, status, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryInstruments(merchantId, category, status, page, size);
```

`HisSurgeryServiceImpl.getSurgeryInstruments`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:96`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryInstruments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 61. `GET /api/merchant/his/surgery-instruments/{id}` — 获取手术器械详情：根据 ID 获取手术器械详细信息

- **接口标识**：`GET /api/merchant/his/surgery-instruments/{id}`（Controller：`HisSurgeryController.getSurgeryInstrument`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:196`；方法头行 `197`）
- **模块/用途**：`his`；获取手术器械详情：根据 ID 获取手术器械详细信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryInstrument`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:197`）
  - `HisSurgeryServiceImpl.getSurgeryInstrumentById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryInstrumentById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 199 行）：`return surgeryService.getSurgeryInstrumentById(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return surgeryService.getSurgeryInstrumentById(id);
```

`HisSurgeryServiceImpl.getSurgeryInstrumentById`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:101`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryInstrumentById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 62. `POST /api/merchant/his/surgery-instruments` — 创建手术器械：新增手术器械

- **接口标识**：`POST /api/merchant/his/surgery-instruments`（Controller：`HisSurgeryController.createSurgeryInstrument`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:203`；方法头行 `204`）
- **模块/用途**：`his`；创建手术器械：新增手术器械
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.createSurgeryInstrument`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:204`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.createSurgeryInstrument`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:106`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.createSurgeryInstrument` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:208）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.createSurgeryInstrument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 210 行）：`return surgeryService.createSurgeryInstrument(instrument);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        instrument.setMerchantId(merchantId);
        return surgeryService.createSurgeryInstrument(instrument);
```

`HisSurgeryServiceImpl.createSurgeryInstrument`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:106`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.createSurgeryInstrument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 63. `PUT /api/merchant/his/surgery-instruments/{id}` — 更新手术器械：更新手术器械信息

- **接口标识**：`PUT /api/merchant/his/surgery-instruments/{id}`（Controller：`HisSurgeryController.updateSurgeryInstrument`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:214`；方法头行 `215`）
- **模块/用途**：`his`；更新手术器械：更新手术器械信息
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.updateSurgeryInstrument`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:215`）
  - `HisSurgeryServiceImpl.updateSurgeryInstrument`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:111`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.updateSurgeryInstrument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 219 行）：`return surgeryService.updateSurgeryInstrument(instrument);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        instrument.setId(id);
        return surgeryService.updateSurgeryInstrument(instrument);
```

`HisSurgeryServiceImpl.updateSurgeryInstrument`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:111`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.updateSurgeryInstrument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 64. `DELETE /api/merchant/his/surgery-instruments/{id}` — 删除手术器械：删除手术器械

- **接口标识**：`DELETE /api/merchant/his/surgery-instruments/{id}`（Controller：`HisSurgeryController.deleteSurgeryInstrument`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:223`；方法头行 `224`）
- **模块/用途**：`his`；删除手术器械：删除手术器械
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.deleteSurgeryInstrument`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:224`）
  - `HisSurgeryServiceImpl.deleteSurgeryInstrument`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:116`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.deleteSurgeryInstrument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 226 行）：`return surgeryService.deleteSurgeryInstrument(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return surgeryService.deleteSurgeryInstrument(id);
```

`HisSurgeryServiceImpl.deleteSurgeryInstrument`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:116`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.deleteSurgeryInstrument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 65. `POST /api/merchant/his/disinfection-records` — 创建消毒记录：创建手术室或器械的消毒记录

- **接口标识**：`POST /api/merchant/his/disinfection-records`（Controller：`HisSurgeryController.createDisinfectionRecord`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:230`；方法头行 `231`）
- **模块/用途**：`his`；创建消毒记录：创建手术室或器械的消毒记录
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.createDisinfectionRecord`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:231`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.createDisinfectionRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:121`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.createDisinfectionRecord` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:235）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.createDisinfectionRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 237 行）：`return surgeryService.createDisinfectionRecord(record);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        record.setMerchantId(merchantId);
        return surgeryService.createDisinfectionRecord(record);
```

`HisSurgeryServiceImpl.createDisinfectionRecord`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:121`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.createDisinfectionRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `GET /api/merchant/his/disinfection-records` — 获取消毒记录列表：获取消毒记录列表

- **接口标识**：`GET /api/merchant/his/disinfection-records`（Controller：`HisSurgeryController.getDisinfectionRecords`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:241`；方法头行 `242`）
- **模块/用途**：`his`；获取消毒记录列表：获取消毒记录列表
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getDisinfectionRecords`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:242`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.getDisinfectionRecords`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:126`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.getDisinfectionRecords` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:248）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getDisinfectionRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 249 行）：`return surgeryService.getDisinfectionRecords(merchantId, objectType, page, size);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getDisinfectionRecords(merchantId, objectType, page, size);
```

`HisSurgeryServiceImpl.getDisinfectionRecords`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:126`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getDisinfectionRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `GET /api/merchant/his/surgery-stats` — 获取手术室统计信息：获取手术室统计数据

- **接口标识**：`GET /api/merchant/his/surgery-stats`（Controller：`HisSurgeryController.getSurgeryStats`，`src/main/java/com/petshop/controller/api/HisSurgeryController.java:253`；方法头行 `254`）
- **模块/用途**：`his`；获取手术室统计信息：获取手术室统计数据
- **返回类型**：`ApiResponse<?>`

**主要调用链**

- `HisSurgeryController.getSurgeryStats`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:254`）
  - `HisSurgeryController.getMerchantId`（`src/main/java/com/petshop/controller/api/HisSurgeryController.java:266`）
  - `HisSurgeryServiceImpl.getSurgeryStats`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:131`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`HisSurgeryController.getSurgeryStats` → `HisSurgeryController.getMerchantId` [遗留核心业务]（HisSurgeryController:259）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisSurgeryServiceImpl.getSurgeryStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 260 行）：`return surgeryService.getSurgeryStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryStats(merchantId, startDate, endDate);
```

`HisSurgeryServiceImpl.getSurgeryStats`（`src/main/java/com/petshop/service/his/impl/HisSurgeryServiceImpl.java:131`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisSurgeryServiceImpl.getSurgeryStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `POST /api/merchant/treatments/consultations` — 创建接诊记录：创建新的接诊记录

- **接口标识**：`POST /api/merchant/treatments/consultations`（Controller：`HisTreatmentController.createConsultation`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:35`；方法头行 `37`）
- **模块/用途**：`his`；创建接诊记录：创建新的接诊记录
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.createConsultation`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:37`）
  - `HisTreatmentServiceImpl.createConsultationRecord`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.createConsultationRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.createConsultation` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisConsultationRecord result = treatmentService.createConsultationRecord(record, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", result);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.createConsultationRecord`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:16`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.createConsultationRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 69. `GET /api/merchant/treatments/consultations/medical-record/{medicalRecordId}` — 获取接诊记录列表：根据病历 ID 获取接诊记录列表

- **接口标识**：`GET /api/merchant/treatments/consultations/medical-record/{medicalRecordId}`（Controller：`HisTreatmentController.getConsultations`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:51`；方法头行 `53`）
- **模块/用途**：`his`；获取接诊记录列表：根据病历 ID 获取接诊记录列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getConsultations`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:53`）
  - `HisTreatmentServiceImpl.getConsultationRecords`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 63 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.getConsultations` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisConsultationRecord> records = treatmentService.getConsultationRecords(medicalRecordId);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", records);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.getConsultationRecords`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:18`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 70. `POST /api/merchant/treatments/consultations/{id}/complete` — 完成接诊：将接诊记录标记为已完成

- **接口标识**：`POST /api/merchant/treatments/consultations/{id}/complete`（Controller：`HisTreatmentController.completeConsultation`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:66`；方法头行 `68`）
- **模块/用途**：`his`；完成接诊：将接诊记录标记为已完成
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.completeConsultation`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:68`）
  - `HisTreatmentServiceImpl.completeConsultation`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.completeConsultation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 78 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.completeConsultation` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        treatmentService.completeConsultation(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "完成成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.completeConsultation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 71. `POST /api/merchant/treatments/diagnoses` — 创建诊断结果：创建诊断结果

- **接口标识**：`POST /api/merchant/treatments/diagnoses`（Controller：`HisTreatmentController.createDiagnosis`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:81`；方法头行 `83`）
- **模块/用途**：`his`；创建诊断结果：创建诊断结果
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.createDiagnosis`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:83`）
  - `HisTreatmentServiceImpl.createDiagnosisResult`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.createDiagnosisResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.createDiagnosis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisDiagnosisResult diagnosis = treatmentService.createDiagnosisResult(result, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", diagnosis);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.createDiagnosisResult`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:20`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.createDiagnosisResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 72. `GET /api/merchant/treatments/diagnoses/medical-record/{medicalRecordId}` — 获取诊断结果列表：根据病历 ID 获取诊断结果列表

- **接口标识**：`GET /api/merchant/treatments/diagnoses/medical-record/{medicalRecordId}`（Controller：`HisTreatmentController.getDiagnoses`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:97`；方法头行 `99`）
- **模块/用途**：`his`；获取诊断结果列表：根据病历 ID 获取诊断结果列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getDiagnoses`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:99`）
  - `HisTreatmentServiceImpl.getDiagnosisResults`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.getDiagnoses` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisDiagnosisResult> results = treatmentService.getDiagnosisResults(medicalRecordId);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", results);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.getDiagnosisResults`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:23`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 73. `POST /api/merchant/treatments/diagnoses/{id}/review` — 审核诊断结果：审核诊断结果（通过/拒绝）

- **接口标识**：`POST /api/merchant/treatments/diagnoses/{id}/review`（Controller：`HisTreatmentController.reviewDiagnosis`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:112`；方法头行 `114`）
- **模块/用途**：`his`；审核诊断结果：审核诊断结果（通过/拒绝）
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.reviewDiagnosis`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:114`）
  - `HisTreatmentServiceImpl.reviewDiagnosisResult`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.reviewDiagnosisResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 126 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.reviewDiagnosis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        treatmentService.reviewDiagnosisResult(id, status, comment, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "审核成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.reviewDiagnosisResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 74. `POST /api/merchant/treatments/treatment-plans` — 创建治疗方案：创建治疗方案

- **接口标识**：`POST /api/merchant/treatments/treatment-plans`（Controller：`HisTreatmentController.createTreatmentPlan`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:129`；方法头行 `131`）
- **模块/用途**：`his`；创建治疗方案：创建治疗方案
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.createTreatmentPlan`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:131`）
  - `HisTreatmentServiceImpl.createTreatmentPlan`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.createTreatmentPlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.createTreatmentPlan` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisTreatmentPlan result = treatmentService.createTreatmentPlan(plan, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", result);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.createTreatmentPlan`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:24`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.createTreatmentPlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 75. `GET /api/merchant/treatments/treatment-plans/medical-record/{medicalRecordId}` — 获取治疗方案列表：根据病历 ID 获取治疗方案列表

- **接口标识**：`GET /api/merchant/treatments/treatment-plans/medical-record/{medicalRecordId}`（Controller：`HisTreatmentController.getTreatmentPlans`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:145`；方法头行 `147`）
- **模块/用途**：`his`；获取治疗方案列表：根据病历 ID 获取治疗方案列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getTreatmentPlans`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:147`）
  - `HisTreatmentServiceImpl.getTreatmentPlans`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 157 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.getTreatmentPlans` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisTreatmentPlan> plans = treatmentService.getTreatmentPlans(medicalRecordId);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", plans);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.getTreatmentPlans`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:28`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 76. `POST /api/merchant/treatments/treatment-plans/{id}/execute` — 执行治疗方案：开始执行治疗方案

- **接口标识**：`POST /api/merchant/treatments/treatment-plans/{id}/execute`（Controller：`HisTreatmentController.executeTreatmentPlan`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:160`；方法头行 `162`）
- **模块/用途**：`his`；执行治疗方案：开始执行治疗方案
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.executeTreatmentPlan`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:162`）
  - `HisTreatmentServiceImpl.executeTreatmentPlan`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.executeTreatmentPlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.executeTreatmentPlan` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        treatmentService.executeTreatmentPlan(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "执行成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.executeTreatmentPlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 77. `POST /api/merchant/treatments/treatment-plans/{id}/complete` — 完成治疗方案：完成治疗方案

- **接口标识**：`POST /api/merchant/treatments/treatment-plans/{id}/complete`（Controller：`HisTreatmentController.completeTreatmentPlan`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:175`；方法头行 `177`）
- **模块/用途**：`his`；完成治疗方案：完成治疗方案
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.completeTreatmentPlan`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:177`）
  - `HisTreatmentServiceImpl.completeTreatmentPlan`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.completeTreatmentPlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 187 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.completeTreatmentPlan` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        treatmentService.completeTreatmentPlan(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "完成成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.completeTreatmentPlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 78. `POST /api/merchant/treatments/prescriptions` — 创建处方：创建新处方

- **接口标识**：`POST /api/merchant/treatments/prescriptions`（Controller：`HisTreatmentController.createPrescription`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:190`；方法头行 `192`）
- **模块/用途**：`his`；创建处方：创建新处方
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.createPrescription`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:192`）
  - `HisTreatmentServiceImpl.createPrescription`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.createPrescription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 203 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.createPrescription` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisPrescription result = treatmentService.createPrescription(prescription, null, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", result);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.createPrescription`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:29`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.createPrescription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 79. `GET /api/merchant/treatments/prescriptions/medical-record/{medicalRecordId}` — 获取处方列表：根据病历 ID 获取处方列表

- **接口标识**：`GET /api/merchant/treatments/prescriptions/medical-record/{medicalRecordId}`（Controller：`HisTreatmentController.getPrescriptions`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:206`；方法头行 `208`）
- **模块/用途**：`his`；获取处方列表：根据病历 ID 获取处方列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getPrescriptions`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:208`）
  - `HisTreatmentServiceImpl.getPrescriptions`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 218 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.getPrescriptions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisPrescription> prescriptions = treatmentService.getPrescriptions(medicalRecordId);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", prescriptions);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.getPrescriptions`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:33`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 80. `GET /api/merchant/treatments/prescriptions/{id}/items` — 获取处方明细：获取处方明细列表

- **接口标识**：`GET /api/merchant/treatments/prescriptions/{id}/items`（Controller：`HisTreatmentController.getPrescriptionItems`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:221`；方法头行 `223`）
- **模块/用途**：`his`；获取处方明细：获取处方明细列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getPrescriptionItems`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:223`）
  - `HisTreatmentServiceImpl.getPrescriptionItems`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 233 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.getPrescriptionItems` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisPrescriptionItem> items = treatmentService.getPrescriptionItems(id);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", items);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.getPrescriptionItems`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:34`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 81. `POST /api/merchant/treatments/prescriptions/{id}/review` — 审核处方：药师审核处方

- **接口标识**：`POST /api/merchant/treatments/prescriptions/{id}/review`（Controller：`HisTreatmentController.reviewPrescription`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:236`；方法头行 `238`）
- **模块/用途**：`his`；审核处方：药师审核处方
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.reviewPrescription`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:238`）
  - `HisTreatmentServiceImpl.reviewPrescription`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.reviewPrescription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 250 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.reviewPrescription` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        treatmentService.reviewPrescription(id, status, comment, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "审核成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.reviewPrescription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 82. `POST /api/merchant/treatments/prescriptions/{id}/dispense` — 发药：药房发药

- **接口标识**：`POST /api/merchant/treatments/prescriptions/{id}/dispense`（Controller：`HisTreatmentController.dispensePrescription`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:253`；方法头行 `255`）
- **模块/用途**：`his`；发药：药房发药
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.dispensePrescription`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:255`）
  - `HisTreatmentServiceImpl.dispensePrescription`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.dispensePrescription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 265 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.dispensePrescription` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        treatmentService.dispensePrescription(id, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "发药成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.dispensePrescription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 83. `GET /api/merchant/treatments/prescriptions/pending-review` — 获取待审核处方：获取待审核的处方列表

- **接口标识**：`GET /api/merchant/treatments/prescriptions/pending-review`（Controller：`HisTreatmentController.getPendingReviewPrescriptions`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:268`；方法头行 `270`）
- **模块/用途**：`his`；获取待审核处方：获取待审核的处方列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getPendingReviewPrescriptions`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:270`）
  - `HisTreatmentServiceImpl.getPendingReviewPrescriptions`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 280 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.getPendingReviewPrescriptions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisPrescription> prescriptions = treatmentService.getPendingReviewPrescriptions(userDetails.getMerchantId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", prescriptions);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.getPendingReviewPrescriptions`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:35`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 84. `POST /api/merchant/treatments/fees` — 添加费用明细：添加诊疗费用明细

- **接口标识**：`POST /api/merchant/treatments/fees`（Controller：`HisTreatmentController.addTreatmentFee`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:283`；方法头行 `285`）
- **模块/用途**：`his`；添加费用明细：添加诊疗费用明细
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.addTreatmentFee`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:285`）
  - `HisTreatmentServiceImpl.addTreatmentFee`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.addTreatmentFee`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 296 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.addTreatmentFee` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisTreatmentFee result = treatmentService.addTreatmentFee(fee, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "添加成功");
        response.put("data", result);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.addTreatmentFee`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:36`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.addTreatmentFee），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 85. `GET /api/merchant/treatments/fees/medical-record/{medicalRecordId}` — 获取费用列表：根据病历 ID 获取费用列表

- **接口标识**：`GET /api/merchant/treatments/fees/medical-record/{medicalRecordId}`（Controller：`HisTreatmentController.getTreatmentFees`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:299`；方法头行 `301`）
- **模块/用途**：`his`；获取费用列表：根据病历 ID 获取费用列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getTreatmentFees`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:301`）
  - `HisTreatmentServiceImpl.getTreatmentFees`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 311 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.getTreatmentFees` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisTreatmentFee> fees = treatmentService.getTreatmentFees(medicalRecordId);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", fees);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.getTreatmentFees`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:39`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 86. `POST /api/merchant/treatments/fees/{id}/pay` — 支付费用：支付诊疗费用

- **接口标识**：`POST /api/merchant/treatments/fees/{id}/pay`（Controller：`HisTreatmentController.payFee`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:314`；方法头行 `316`）
- **模块/用途**：`his`；支付费用：支付诊疗费用
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.payFee`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:316`）
  - `HisTreatmentServiceImpl.payFee`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.payFee`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 327 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.payFee` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        treatmentService.payFee(id, paymentMethod, userDetails.getUserId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "支付成功");

        return ResponseEntity.ok(response);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.payFee），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 87. `GET /api/merchant/treatments/fees/statistics/total` — 统计总收入：统计指定时间段内的总收入

- **接口标识**：`GET /api/merchant/treatments/fees/statistics/total`（Controller：`HisTreatmentController.sumTotalAmount`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:330`；方法头行 `332`）
- **模块/用途**：`his`；统计总收入：统计指定时间段内的总收入
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.sumTotalAmount`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:332`）
  - `HisTreatmentServiceImpl.sumTotalAmount`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.sumTotalAmount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 344 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.sumTotalAmount` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        BigDecimal total = treatmentService.sumTotalAmount(userDetails.getMerchantId().longValue(), startTime, endTime);

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", total);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.sumTotalAmount`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:40`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.sumTotalAmount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 88. `GET /api/merchant/treatments/fees/statistics/by-type` — 按费用类型统计：按费用类型统计收入

- **接口标识**：`GET /api/merchant/treatments/fees/statistics/by-type`（Controller：`HisTreatmentController.groupFeesByType`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:347`；方法头行 `349`）
- **模块/用途**：`his`；按费用类型统计：按费用类型统计收入
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.groupFeesByType`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:349`）
  - `HisTreatmentServiceImpl.groupFeesByType`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 359 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`HisTreatmentController.groupFeesByType` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisTreatmentFee> fees = treatmentService.groupFeesByType(userDetails.getMerchantId().longValue());

        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", fees);

        return ResponseEntity.ok(response);
```

`HisTreatmentServiceImpl.groupFeesByType`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:41`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 89. `POST /api/merchant/treatments/his/treatment-plans` — 创建治疗方案（包含治疗记录）：创建治疗方案并同时创建治疗记录和费用明细

- **接口标识**：`POST /api/merchant/treatments/his/treatment-plans`（Controller：`HisTreatmentController.createTreatmentPlanWithRecords`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:364`；方法头行 `366`）
- **模块/用途**：`his`；创建治疗方案（包含治疗记录）：创建治疗方案并同时创建治疗记录和费用明细
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.createTreatmentPlanWithRecords`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:366`）
  - `HisTreatmentServiceImpl.createTreatmentPlanWithRecords`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.createTreatmentPlanWithRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 380 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.createTreatmentPlanWithRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisTreatmentPlanResponse response = treatmentService.createTreatmentPlanWithRecords(
            request,
            userDetails.getUserId().longValue()
        );

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "创建成功");
        result.put("data", response);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.createTreatmentPlanWithRecords`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:42`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.createTreatmentPlanWithRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 90. `PUT /api/merchant/treatments/his/treatment-plans/{id}` — 更新治疗方案（包含治疗记录）：更新治疗方案并同时更新治疗记录

- **接口标识**：`PUT /api/merchant/treatments/his/treatment-plans/{id}`（Controller：`HisTreatmentController.updateTreatmentPlanWithRecords`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:383`；方法头行 `385`）
- **模块/用途**：`his`；更新治疗方案（包含治疗记录）：更新治疗方案并同时更新治疗记录
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.updateTreatmentPlanWithRecords`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:385`）
  - `HisTreatmentServiceImpl.updateTreatmentPlanWithRecords`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.updateTreatmentPlanWithRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 401 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.updateTreatmentPlanWithRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisTreatmentPlanResponse response = treatmentService.updateTreatmentPlanWithRecords(
            id,
            request,
            userDetails.getUserId().longValue()
        );

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "更新成功");
        result.put("data", response);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.updateTreatmentPlanWithRecords`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:43`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.updateTreatmentPlanWithRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 91. `GET /api/merchant/treatments/his/treatment-plans/{id}` — 获取治疗方案详情：获取治疗方案的详细信息，包括治疗记录和费用汇总

- **接口标识**：`GET /api/merchant/treatments/his/treatment-plans/{id}`（Controller：`HisTreatmentController.getTreatmentPlanDetail`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:404`；方法头行 `406`）
- **模块/用途**：`his`；获取治疗方案详情：获取治疗方案的详细信息，包括治疗记录和费用汇总
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getTreatmentPlanDetail`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:406`）
  - `HisTreatmentServiceImpl.getTreatmentPlanDetail`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.getTreatmentPlanDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 416 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.getTreatmentPlanDetail` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisTreatmentPlanResponse response = treatmentService.getTreatmentPlanDetail(id);

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", response);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.getTreatmentPlanDetail`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:44`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.getTreatmentPlanDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 92. `GET /api/merchant/treatments/his/treatment-plans` — 检索治疗方案列表：根据条件检索治疗方案列表

- **接口标识**：`GET /api/merchant/treatments/his/treatment-plans`（Controller：`HisTreatmentController.searchTreatmentPlans`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:419`；方法头行 `421`）
- **模块/用途**：`his`；检索治疗方案列表：根据条件检索治疗方案列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.searchTreatmentPlans`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:421`）
  - `HisTreatmentServiceImpl.searchTreatmentPlans`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 437 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.searchTreatmentPlans` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisTreatmentPlanResponse> responses = treatmentService.searchTreatmentPlans(
            medicalRecordId,
            executionStatus,
            userDetails.getMerchantId().longValue()
        );

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", responses);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.searchTreatmentPlans`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:45`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 93. `POST /api/merchant/treatments/his/medical-fees/calculate` — 计算诊疗费用：根据费用项目计算诊疗费用，支持折扣和医保报销计算

- **接口标识**：`POST /api/merchant/treatments/his/medical-fees/calculate`（Controller：`HisTreatmentController.calculateTreatmentFees`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:440`；方法头行 `442`）
- **模块/用途**：`his`；计算诊疗费用：根据费用项目计算诊疗费用，支持折扣和医保报销计算
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.calculateTreatmentFees`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:442`）
  - `HisTreatmentServiceImpl.calculateTreatmentFees`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.calculateTreatmentFees`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 452 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.calculateTreatmentFees` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisTreatmentFeeCalculateResponse response = treatmentService.calculateTreatmentFees(request);

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "计算成功");
        result.put("data", response);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.calculateTreatmentFees`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:46`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.calculateTreatmentFees），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 94. `PUT /api/merchant/treatments/his/treatment-records/{id}/status` — 更新治疗记录状态：更新治疗记录的执行状态，支持状态流转验证

- **接口标识**：`PUT /api/merchant/treatments/his/treatment-records/{id}/status`（Controller：`HisTreatmentController.updateTreatmentRecordStatus`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:455`；方法头行 `457`）
- **模块/用途**：`his`；更新治疗记录状态：更新治疗记录的执行状态，支持状态流转验证
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.updateTreatmentRecordStatus`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:457`）
  - `HisTreatmentServiceImpl.updateTreatmentRecordStatus`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisTreatmentServiceImpl.updateTreatmentRecordStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 473 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.updateTreatmentRecordStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        HisTreatmentRecord record = treatmentService.updateTreatmentRecordStatus(
            id,
            request,
            userDetails.getUserId().longValue()
        );

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "更新成功");
        result.put("data", record);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.updateTreatmentRecordStatus`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:47`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisTreatmentServiceImpl.updateTreatmentRecordStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 95. `GET /api/merchant/treatments/his/treatment-records/plan/{planId}` — 获取治疗记录列表：根据治疗方案 ID 获取治疗记录列表

- **接口标识**：`GET /api/merchant/treatments/his/treatment-records/plan/{planId}`（Controller：`HisTreatmentController.getTreatmentRecordsByPlanId`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:476`；方法头行 `478`）
- **模块/用途**：`his`；获取治疗记录列表：根据治疗方案 ID 获取治疗记录列表
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getTreatmentRecordsByPlanId`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:478`）
  - `HisTreatmentServiceImpl.getTreatmentRecordsByPlanId`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 488 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.getTreatmentRecordsByPlanId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<HisTreatmentRecord> records = treatmentService.getTreatmentRecordsByPlanId(planId);

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", records);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.getTreatmentRecordsByPlanId`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:48`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 96. `GET /api/merchant/treatments/his/fee-summary/{medicalRecordId}` — 获取费用汇总信息：获取病历的费用汇总信息，包括总金额、已支付、未支付等

- **接口标识**：`GET /api/merchant/treatments/his/fee-summary/{medicalRecordId}`（Controller：`HisTreatmentController.getFeeSummary`，`src/main/java/com/petshop/controller/api/HisTreatmentController.java:491`；方法头行 `493`）
- **模块/用途**：`his`；获取费用汇总信息：获取病历的费用汇总信息，包括总金额、已支付、未支付等
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `HisTreatmentController.getFeeSummary`（`src/main/java/com/petshop/controller/api/HisTreatmentController.java:493`）
  - `HisTreatmentServiceImpl.getFeeSummary`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 503 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`HisTreatmentController.getFeeSummary` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> summary = treatmentService.getFeeSummary(medicalRecordId);

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", summary);

        return ResponseEntity.ok(result);
```

`HisTreatmentServiceImpl.getFeeSummary`（`src/main/java/com/petshop/service/his/impl/HisTreatmentServiceImpl.java:49`；方法体共 1 行）：

```java
 return java.util.Collections.emptyMap();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 97. `GET /api/merchant/his/examination-items` — 获取检查项目列表：支持按类型、分类、关键字搜索检查项目

- **接口标识**：`GET /api/merchant/his/examination-items`（Controller：`MerchantHisExaminationController.getExaminationItems`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:56`；方法头行 `58`）
- **模块/用途**：`his`；获取检查项目列表：支持按类型、分类、关键字搜索检查项目
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `MerchantHisExaminationController.getExaminationItems`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:58`）
  - `HisExaminationServiceImpl.getExaminationItems`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getExaminationItems`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`MerchantHisExaminationController.getExaminationItems` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Page<HisExaminationItem> page = examinationService.getExaminationItems(
                itemType, category, keyword, pageNum, pageSize);

        Map<String, Object> result = new HashMap<>();
        result.put("items", page.getRecords());
        result.put("total", page.getTotal());
        result.put("pageNum", page.getCurrent());
        result.put("pageSize", page.getSize());
        result.put("pages", page.getPages());

        return ResponseEntity.ok(result);
```

`HisExaminationServiceImpl.getExaminationItems`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getExaminationItems），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 98. `GET /api/merchant/his/examination-items/by-type` — 根据类型获取检查项目：获取指定类型的所有启用检查项目

- **接口标识**：`GET /api/merchant/his/examination-items/by-type`（Controller：`MerchantHisExaminationController.getItemsByType`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:84`；方法头行 `86`）
- **模块/用途**：`his`；根据类型获取检查项目：获取指定类型的所有启用检查项目
- **返回类型**：`ResponseEntity<List<HisExaminationItem>>`

**主要调用链**

- `MerchantHisExaminationController.getItemsByType`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:86`）
  - `HisExaminationServiceImpl.getItemsByType`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getItemsByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ResponseEntity.ok(items);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<HisExaminationItem> items = examinationService.getItemsByType(itemType);
        return ResponseEntity.ok(items);
```

`HisExaminationServiceImpl.getItemsByType`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:26`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getItemsByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 99. `GET /api/merchant/his/examination-items/{id}` — 获取检查项目详情：获取指定检查项目的详细信息

- **接口标识**：`GET /api/merchant/his/examination-items/{id}`（Controller：`MerchantHisExaminationController.getItemDetail`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:98`；方法头行 `100`）
- **模块/用途**：`his`；获取检查项目详情：获取指定检查项目的详细信息
- **返回类型**：`ResponseEntity<HisExaminationItem>`

**主要调用链**

- `MerchantHisExaminationController.getItemDetail`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:100`）
  - `HisExaminationServiceImpl.getItemDetail`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getItemDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ResponseEntity.ok(item);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        HisExaminationItem item = examinationService.getItemDetail(id);
        return ResponseEntity.ok(item);
```

`HisExaminationServiceImpl.getItemDetail`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:31`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getItemDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 100. `POST /api/merchant/his/examination-applications` — 创建检查申请：为患者创建检查检验申请单

- **接口标识**：`POST /api/merchant/his/examination-applications`（Controller：`MerchantHisExaminationController.createApplication`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:115`；方法头行 `117`）
- **模块/用途**：`his`；创建检查申请：为患者创建检查检验申请单
- **返回类型**：`ResponseEntity<HisExaminationApplication>`

**主要调用链**

- `MerchantHisExaminationController.createApplication`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:117`）
  - `HisExaminationServiceImpl.createApplication`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.createApplication`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return ResponseEntity.ok(application);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = 1L;
        Long doctorId = 1L;
        String doctorName = "测试医生";
        Long departmentId = 1L;
        String departmentName = "检验科";

        HisExaminationApplication application = examinationService.createApplication(
                applicationDTO, merchantId, doctorId, doctorName, departmentId, departmentName);

        return ResponseEntity.ok(application);
```

`HisExaminationServiceImpl.createApplication`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.createApplication），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 101. `GET /api/merchant/his/examination-applications/{id}` — 获取检查申请详情：获取指定检查申请的详细信息

- **接口标识**：`GET /api/merchant/his/examination-applications/{id}`（Controller：`MerchantHisExaminationController.getApplicationDetail`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:141`；方法头行 `143`）
- **模块/用途**：`his`；获取检查申请详情：获取指定检查申请的详细信息
- **返回类型**：`ResponseEntity<HisExaminationApplication>`

**主要调用链**

- `MerchantHisExaminationController.getApplicationDetail`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:143`）
  - `HisExaminationServiceImpl.getApplicationDetail`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getApplicationDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 146 行）：`return ResponseEntity.ok(application);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        HisExaminationApplication application = examinationService.getApplicationDetail(id);
        return ResponseEntity.ok(application);
```

`HisExaminationServiceImpl.getApplicationDetail`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:43`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getApplicationDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 102. `GET /api/merchant/his/examination-applications/by-no/{applicationNo}` — 根据单号获取申请：根据申请单号获取检查申请详情

- **接口标识**：`GET /api/merchant/his/examination-applications/by-no/{applicationNo}`（Controller：`MerchantHisExaminationController.getApplicationByNo`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:155`；方法头行 `157`）
- **模块/用途**：`his`；根据单号获取申请：根据申请单号获取检查申请详情
- **返回类型**：`ResponseEntity<HisExaminationApplication>`

**主要调用链**

- `MerchantHisExaminationController.getApplicationByNo`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:157`）
  - `HisExaminationServiceImpl.getApplicationByNo`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getApplicationByNo`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new BusinessException("申请单不存在")`（MerchantHisExaminationController.getApplicationByNo:160）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantHisExaminationController.getApplicationByNo:160` `application == null` → `throw new BusinessException("申请单不存在")`
- **异常触发条件**：
  - `MerchantHisExaminationController.getApplicationByNo:161` 抛出 `BusinessException`：`throw new BusinessException("申请单不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 163 行）：`return ResponseEntity.ok(application);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        HisExaminationApplication application = examinationService.getApplicationByNo(applicationNo);
        if (application == null) {
            throw new BusinessException("申请单不存在");
        }
        return ResponseEntity.ok(application);
```

`HisExaminationServiceImpl.getApplicationByNo`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:48`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getApplicationByNo），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 103. `GET /api/merchant/his/examination-applications/{id}/items` — 获取申请项目列表：获取检查申请的所有项目明细

- **接口标识**：`GET /api/merchant/his/examination-applications/{id}/items`（Controller：`MerchantHisExaminationController.getApplicationItems`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:172`；方法头行 `174`）
- **模块/用途**：`his`；获取申请项目列表：获取检查申请的所有项目明细
- **返回类型**：`ResponseEntity<List<HisExaminationApplicationItem>>`

**主要调用链**

- `MerchantHisExaminationController.getApplicationItems`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:174`）
  - `HisExaminationServiceImpl.getApplicationItems`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getApplicationItems`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 177 行）：`return ResponseEntity.ok(items);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<HisExaminationApplicationItem> items = examinationService.getApplicationItems(id);
        return ResponseEntity.ok(items);
```

`HisExaminationServiceImpl.getApplicationItems`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:53`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getApplicationItems），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 104. `POST /api/merchant/his/examination-applications/{id}/cancel` — 取消检查申请：取消未完成的检查申请

- **接口标识**：`POST /api/merchant/his/examination-applications/{id}/cancel`（Controller：`MerchantHisExaminationController.cancelApplication`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:187`；方法头行 `189`）
- **模块/用途**：`his`；取消检查申请：取消未完成的检查申请
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `MerchantHisExaminationController.cancelApplication`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:189`）
  - `HisExaminationServiceImpl.cancelApplication`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.cancelApplication`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 198 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`MerchantHisExaminationController.cancelApplication` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        boolean success = examinationService.cancelApplication(id, reason);

        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "取消成功" : "取消失败");

        return ResponseEntity.ok(result);
```

`HisExaminationServiceImpl.cancelApplication`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:58`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.cancelApplication），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 105. `GET /api/merchant/his/examination-applications/pending` — 获取待检查申请：获取所有待处理的检查申请，按优先级排序

- **接口标识**：`GET /api/merchant/his/examination-applications/pending`（Controller：`MerchantHisExaminationController.getPendingApplications`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:207`；方法头行 `209`）
- **模块/用途**：`his`；获取待检查申请：获取所有待处理的检查申请，按优先级排序
- **返回类型**：`ResponseEntity<List<HisExaminationApplication>>`

**主要调用链**

- `MerchantHisExaminationController.getPendingApplications`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:209`）
  - `HisExaminationServiceImpl.getPendingApplications`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:63`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getPendingApplications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 212 行）：`return ResponseEntity.ok(applications);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<HisExaminationApplication> applications = examinationService.getPendingApplications(merchantId);
        return ResponseEntity.ok(applications);
```

`HisExaminationServiceImpl.getPendingApplications`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:63`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getPendingApplications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 106. `PUT /api/merchant/his/examination-results/{applicationId}` — 录入检查结果：为检查申请录入检查结果

- **接口标识**：`PUT /api/merchant/his/examination-results/{applicationId}`（Controller：`MerchantHisExaminationController.submitResult`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:225`；方法头行 `227`）
- **模块/用途**：`his`；录入检查结果：为检查申请录入检查结果
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `MerchantHisExaminationController.submitResult`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:227`）
  - `HisExaminationServiceImpl.submitResult`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:68`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.submitResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 243 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`MerchantHisExaminationController.submitResult` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Long examinerId = 1L;
        String examinerName = "检查医生";

        Long resultId = examinationService.submitResult(applicationId, resultDTO, examinerId, examinerName);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("resultId", resultId);
        result.put("message", "结果录入成功");

        return ResponseEntity.ok(result);
```

`HisExaminationServiceImpl.submitResult`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:68`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.submitResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 107. `GET /api/merchant/his/examination-results/{applicationId}` — 获取检查结果：获取检查申请的所有结果

- **接口标识**：`GET /api/merchant/his/examination-results/{applicationId}`（Controller：`MerchantHisExaminationController.getResults`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:252`；方法头行 `254`）
- **模块/用途**：`his`；获取检查结果：获取检查申请的所有结果
- **返回类型**：`ResponseEntity<List<HisExaminationResult>>`

**主要调用链**

- `MerchantHisExaminationController.getResults`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:254`）
  - `HisExaminationServiceImpl.getResults`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:74`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getResults`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 257 行）：`return ResponseEntity.ok(results);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<HisExaminationResult> results = examinationService.getResults(applicationId);
        return ResponseEntity.ok(results);
```

`HisExaminationServiceImpl.getResults`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:74`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getResults），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 108. `POST /api/merchant/his/examination-results/{id}/review` — 审核检查结果：审核医生审核检查结果

- **接口标识**：`POST /api/merchant/his/examination-results/{id}/review`（Controller：`MerchantHisExaminationController.reviewResult`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:268`；方法头行 `270`）
- **模块/用途**：`his`；审核检查结果：审核医生审核检查结果
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `MerchantHisExaminationController.reviewResult`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:270`）
  - `HisExaminationServiceImpl.reviewResult`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:79`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.reviewResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 286 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`MerchantHisExaminationController.reviewResult` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Long reviewerId = 1L;
        String reviewerName = "审核医生";

        boolean success = examinationService.reviewResult(id, reviewerId, reviewerName, approved, opinion);

        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "审核成功" : "审核失败");

        return ResponseEntity.ok(result);
```

`HisExaminationServiceImpl.reviewResult`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:79`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.reviewResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 109. `GET /api/merchant/his/examination-results/pending-review` — 获取待审核结果：获取所有待审核的检查结果

- **接口标识**：`GET /api/merchant/his/examination-results/pending-review`（Controller：`MerchantHisExaminationController.getPendingReviewResults`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:295`；方法头行 `297`）
- **模块/用途**：`his`；获取待审核结果：获取所有待审核的检查结果
- **返回类型**：`ResponseEntity<List<HisExaminationResult>>`

**主要调用链**

- `MerchantHisExaminationController.getPendingReviewResults`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:297`）
  - `HisExaminationServiceImpl.getPendingReviewResults`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:85`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getPendingReviewResults`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 300 行）：`return ResponseEntity.ok(results);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<HisExaminationResult> results = examinationService.getPendingReviewResults(merchantId);
        return ResponseEntity.ok(results);
```

`HisExaminationServiceImpl.getPendingReviewResults`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:85`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getPendingReviewResults），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 110. `POST /api/merchant/his/examination-reports/{applicationId}/generate` — 生成检查报告：根据检查结果生成标准化报告

- **接口标识**：`POST /api/merchant/his/examination-reports/{applicationId}/generate`（Controller：`MerchantHisExaminationController.generateReport`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:312`；方法头行 `314`）
- **模块/用途**：`his`；生成检查报告：根据检查结果生成标准化报告
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `MerchantHisExaminationController.generateReport`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:314`）
  - `HisExaminationServiceImpl.generateReport`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:90`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.generateReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 325 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`MerchantHisExaminationController.generateReport` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Long reportId = examinationService.generateReport(applicationId, generateDTO);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("reportId", reportId);
        result.put("message", "报告生成成功");

        return ResponseEntity.ok(result);
```

`HisExaminationServiceImpl.generateReport`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:90`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.generateReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 111. `GET /api/merchant/his/examination-reports/{id}` — 获取检查报告：获取指定检查报告的详细信息

- **接口标识**：`GET /api/merchant/his/examination-reports/{id}`（Controller：`MerchantHisExaminationController.getReport`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:334`；方法头行 `336`）
- **模块/用途**：`his`；获取检查报告：获取指定检查报告的详细信息
- **返回类型**：`ResponseEntity<HisExaminationReport>`

**主要调用链**

- `MerchantHisExaminationController.getReport`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:336`）
  - `HisExaminationServiceImpl.getReport`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:95`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 339 行）：`return ResponseEntity.ok(report);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        HisExaminationReport report = examinationService.getReport(id);
        return ResponseEntity.ok(report);
```

`HisExaminationServiceImpl.getReport`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:95`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 112. `GET /api/merchant/his/examination-reports/by-no/{reportNo}` — 根据编号获取报告：根据报告编号获取检查报告详情

- **接口标识**：`GET /api/merchant/his/examination-reports/by-no/{reportNo}`（Controller：`MerchantHisExaminationController.getReportByNo`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:348`；方法头行 `350`）
- **模块/用途**：`his`；根据编号获取报告：根据报告编号获取检查报告详情
- **返回类型**：`ResponseEntity<HisExaminationReport>`

**主要调用链**

- `MerchantHisExaminationController.getReportByNo`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:350`）
  - `HisExaminationServiceImpl.getReportByNo`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:100`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getReportByNo`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `report == null` 时 → `throw new BusinessException("报告不存在")`（MerchantHisExaminationController.getReportByNo:353）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantHisExaminationController.getReportByNo:353` `report == null` → `throw new BusinessException("报告不存在")`
- **异常触发条件**：
  - `MerchantHisExaminationController.getReportByNo:354` 抛出 `BusinessException`：`throw new BusinessException("报告不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 356 行）：`return ResponseEntity.ok(report);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        HisExaminationReport report = examinationService.getReportByNo(reportNo);
        if (report == null) {
            throw new BusinessException("报告不存在");
        }
        return ResponseEntity.ok(report);
```

`HisExaminationServiceImpl.getReportByNo`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:100`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getReportByNo），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 113. `GET /api/merchant/his/examination-applications/{id}/report` — 获取申请对应的报告：获取检查申请生成的报告

- **接口标识**：`GET /api/merchant/his/examination-applications/{id}/report`（Controller：`MerchantHisExaminationController.getReportByApplicationId`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:365`；方法头行 `367`）
- **模块/用途**：`his`；获取申请对应的报告：获取检查申请生成的报告
- **返回类型**：`ResponseEntity<HisExaminationReport>`

**主要调用链**

- `MerchantHisExaminationController.getReportByApplicationId`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:367`）
  - `HisExaminationServiceImpl.getReportByApplicationId`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:105`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getReportByApplicationId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `report == null` 时 → `throw new BusinessException("报告未生成")`（MerchantHisExaminationController.getReportByApplicationId:370）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantHisExaminationController.getReportByApplicationId:370` `report == null` → `throw new BusinessException("报告未生成")`
- **异常触发条件**：
  - `MerchantHisExaminationController.getReportByApplicationId:371` 抛出 `BusinessException`：`throw new BusinessException("报告未生成")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 373 行）：`return ResponseEntity.ok(report);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        HisExaminationReport report = examinationService.getReportByApplicationId(id);
        if (report == null) {
            throw new BusinessException("报告未生成");
        }
        return ResponseEntity.ok(report);
```

`HisExaminationServiceImpl.getReportByApplicationId`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:105`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getReportByApplicationId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 114. `GET /api/merchant/his/examination-reports/by-pet` — 获取患者报告列表：获取指定宠物的所有检查报告

- **接口标识**：`GET /api/merchant/his/examination-reports/by-pet`（Controller：`MerchantHisExaminationController.getReportsByPetId`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:383`；方法头行 `385`）
- **模块/用途**：`his`；获取患者报告列表：获取指定宠物的所有检查报告
- **返回类型**：`ResponseEntity<List<HisExaminationReport>>`

**主要调用链**

- `MerchantHisExaminationController.getReportsByPetId`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:385`）
  - `HisExaminationServiceImpl.getReportsByPetId`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:110`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.getReportsByPetId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 389 行）：`return ResponseEntity.ok(reports);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<HisExaminationReport> reports = examinationService.getReportsByPetId(petId, merchantId);
        return ResponseEntity.ok(reports);
```

`HisExaminationServiceImpl.getReportsByPetId`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:110`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.getReportsByPetId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 115. `POST /api/merchant/his/examination-reports/{id}/print` — 标记报告已打印：标记检查报告已打印

- **接口标识**：`POST /api/merchant/his/examination-reports/{id}/print`（Controller：`MerchantHisExaminationController.markReportAsPrinted`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:398`；方法头行 `400`）
- **模块/用途**：`his`；标记报告已打印：标记检查报告已打印
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `MerchantHisExaminationController.markReportAsPrinted`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:400`）
  - `HisExaminationServiceImpl.markReportAsPrinted`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:115`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.markReportAsPrinted`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 408 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`MerchantHisExaminationController.markReportAsPrinted` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        boolean success = examinationService.markReportAsPrinted(id);

        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "标记成功" : "标记失败");

        return ResponseEntity.ok(result);
```

`HisExaminationServiceImpl.markReportAsPrinted`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:115`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.markReportAsPrinted），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 116. `POST /api/merchant/his/examination-reports/{id}/send` — 标记报告已发送：标记检查报告已发送给客户

- **接口标识**：`POST /api/merchant/his/examination-reports/{id}/send`（Controller：`MerchantHisExaminationController.markReportAsSent`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:417`；方法头行 `419`）
- **模块/用途**：`his`；标记报告已发送：标记检查报告已发送给客户
- **返回类型**：`ResponseEntity<Map<String, Object>>`

**主要调用链**

- `MerchantHisExaminationController.markReportAsSent`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:419`）
  - `HisExaminationServiceImpl.markReportAsSent`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:120`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.markReportAsSent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 427 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`MerchantHisExaminationController.markReportAsSent` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        boolean success = examinationService.markReportAsSent(id);

        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "标记成功" : "标记失败");

        return ResponseEntity.ok(result);
```

`HisExaminationServiceImpl.markReportAsSent`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:120`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.markReportAsSent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 117. `GET /api/merchant/his/statistics/applications` — 统计申请数量：按条件统计检查申请数量

- **接口标识**：`GET /api/merchant/his/statistics/applications`（Controller：`MerchantHisExaminationController.countApplications`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:441`；方法头行 `443`）
- **模块/用途**：`his`；统计申请数量：按条件统计检查申请数量
- **返回类型**：`ResponseEntity<Integer>`

**主要调用链**

- `MerchantHisExaminationController.countApplications`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:443`）
  - `HisExaminationServiceImpl.countApplications`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:125`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.countApplications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 449 行）：`return ResponseEntity.ok(count);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer count = examinationService.countApplications(merchantId, status, startDate, endDate);
        return ResponseEntity.ok(count);
```

`HisExaminationServiceImpl.countApplications`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:125`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.countApplications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 118. `GET /api/merchant/his/statistics/critical-values` — 统计危急值数量：统计指定日期范围内的危急值数量

- **接口标识**：`GET /api/merchant/his/statistics/critical-values`（Controller：`MerchantHisExaminationController.countCriticalValues`，`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:459`；方法头行 `461`）
- **模块/用途**：`his`；统计危急值数量：统计指定日期范围内的危急值数量
- **返回类型**：`ResponseEntity<Integer>`

**主要调用链**

- `MerchantHisExaminationController.countCriticalValues`（`src/main/java/com/petshop/controller/api/MerchantHisExaminationController.java:461`）
  - `HisExaminationServiceImpl.countCriticalValues`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:130`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`HisExaminationServiceImpl.countCriticalValues`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 465 行）：`return ResponseEntity.ok(count);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer count = examinationService.countCriticalValues(startDate, endDate);
        return ResponseEntity.ok(count);
```

`HisExaminationServiceImpl.countCriticalValues`（`src/main/java/com/petshop/service/his/impl/HisExaminationServiceImpl.java:130`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（HisExaminationServiceImpl.countCriticalValues），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 119. `POST /api/prescriptions/{prescriptionId}/upload` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/prescriptions/{prescriptionId}/upload`（Controller：`PrescriptionController.uploadPrescriptionImages`，`src/main/java/com/petshop/controller/api/PrescriptionController.java:22`；方法头行 `23`）
- **模块/用途**：`his`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PrescriptionController.uploadPrescriptionImages`（`src/main/java/com/petshop/controller/api/PrescriptionController.java:23`）
  - `PrescriptionAuditServiceImpl.uploadPrescriptionImages`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrescriptionController.uploadPrescriptionImages` → `PrescriptionAuditServiceImpl.uploadPrescriptionImages` [遗留核心业务]（PrescriptionController:27）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrescriptionAuditServiceImpl.uploadPrescriptionImages`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 31 行）：`return ResponseEntity.ok(ApiResponse.success("提交失败", result));`
  - 组装/转换：`PrescriptionController.uploadPrescriptionImages` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<String> imageUrls = prescriptionAuditService.uploadPrescriptionImages(userId, prescriptionId, images);
        Map<String, Object> result = new HashMap<>();
        result.put("imageUrls", imageUrls);
        result.put("count", imageUrls.size());
        return ResponseEntity.ok(ApiResponse.success("提交失败", result));
```

`PrescriptionAuditServiceImpl.uploadPrescriptionImages`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:16`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrescriptionAuditServiceImpl.uploadPrescriptionImages），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 120. `POST /api/prescriptions/{prescriptionId}/submit` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/prescriptions/{prescriptionId}/submit`（Controller：`PrescriptionController.submitForAudit`，`src/main/java/com/petshop/controller/api/PrescriptionController.java:34`；方法头行 `35`）
- **模块/用途**：`his`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<String>>`

**主要调用链**

- `PrescriptionController.submitForAudit`（`src/main/java/com/petshop/controller/api/PrescriptionController.java:35`）
  - `PrescriptionAuditServiceImpl.submitForAudit`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrescriptionController.submitForAudit` → `PrescriptionAuditServiceImpl.submitForAudit` [遗留核心业务]（PrescriptionController:37）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrescriptionAuditServiceImpl.submitForAudit`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `else（前面条件均不满足）` 时 → `return ResponseEntity.badRequest().body(ApiResponse.error(400))`（PrescriptionController.submitForAudit:40）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PrescriptionController.submitForAudit:38` `success` → `return ResponseEntity.ok(ApiResponse.success("已提交审核"))`
  - [分支] `PrescriptionController.submitForAudit:40` `else（前面条件均不满足）` → `return ResponseEntity.badRequest().body(ApiResponse.error(400))`
- **异常触发条件**：
  - `PrescriptionController.submitForAudit:41` 错误返回：`return ResponseEntity.badRequest().body(ApiResponse.error(400));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return ResponseEntity.ok(ApiResponse.success("已提交审核"));`
  - Controller 返回（第 41 行）：`return ResponseEntity.badRequest().body(ApiResponse.error(400));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean success = prescriptionAuditService.submitForAudit(prescriptionId);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("已提交审核"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400));
        }
```

`PrescriptionAuditServiceImpl.submitForAudit`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:21`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrescriptionAuditServiceImpl.submitForAudit），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 121. `POST /api/prescriptions/{prescriptionId}/audit` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/prescriptions/{prescriptionId}/audit`（Controller：`PrescriptionController.auditPrescription`，`src/main/java/com/petshop/controller/api/PrescriptionController.java:45`；方法头行 `46`）
- **模块/用途**：`his`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<String>>`

**主要调用链**

- `PrescriptionController.auditPrescription`（`src/main/java/com/petshop/controller/api/PrescriptionController.java:46`）
  - `PrescriptionAuditServiceImpl.auditPrescription`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrescriptionController.auditPrescription` → `PrescriptionAuditServiceImpl.auditPrescription` [遗留核心业务]（PrescriptionController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrescriptionAuditServiceImpl.auditPrescription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `success` 时 → `return ResponseEntity.ok(ApiResponse.success("审核失败", "审核成功"))`（PrescriptionController.auditPrescription:52）；当 `else（前面条件均不满足）` 时 → `return ResponseEntity.badRequest().body(ApiResponse.error(400))`（PrescriptionController.auditPrescription:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PrescriptionController.auditPrescription:52` `success` → `return ResponseEntity.ok(ApiResponse.success("审核失败", "审核成功"))`
  - [分支] `PrescriptionController.auditPrescription:54` `else（前面条件均不满足）` → `return ResponseEntity.badRequest().body(ApiResponse.error(400))`
- **异常触发条件**：
  - `PrescriptionController.auditPrescription:55` 错误返回：`return ResponseEntity.badRequest().body(ApiResponse.error(400));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ResponseEntity.ok(ApiResponse.success("审核失败", "审核成功"));`
  - Controller 返回（第 55 行）：`return ResponseEntity.badRequest().body(ApiResponse.error(400));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean success = prescriptionAuditService.auditPrescription(prescriptionId, approved, reason, auditorId);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("审核失败", "审核成功"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400));
        }
```

`PrescriptionAuditServiceImpl.auditPrescription`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:26`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrescriptionAuditServiceImpl.auditPrescription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 122. `GET /api/prescriptions/{prescriptionId}/status` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/prescriptions/{prescriptionId}/status`（Controller：`PrescriptionController.getPrescriptionStatus`，`src/main/java/com/petshop/controller/api/PrescriptionController.java:59`；方法头行 `60`）
- **模块/用途**：`his`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PrescriptionController.getPrescriptionStatus`（`src/main/java/com/petshop/controller/api/PrescriptionController.java:60`）
  - `PrescriptionAuditServiceImpl.getPrescriptionStatus`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrescriptionController.getPrescriptionStatus` → `PrescriptionAuditServiceImpl.getPrescriptionStatus` [遗留核心业务]（PrescriptionController:62）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrescriptionAuditServiceImpl.getPrescriptionStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 66 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`PrescriptionController.getPrescriptionStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String status = prescriptionAuditService.getPrescriptionStatus(prescriptionId);
        Map<String, Object> result = new HashMap<>();
        result.put("prescriptionId", prescriptionId);
        result.put("status", status);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`PrescriptionAuditServiceImpl.getPrescriptionStatus`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:31`；方法体共 1 行）：

```java
        return "";
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrescriptionAuditServiceImpl.getPrescriptionStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 123. `GET /api/prescriptions/user/{userId}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/prescriptions/user/{userId}`（Controller：`PrescriptionController.getUserPrescriptions`，`src/main/java/com/petshop/controller/api/PrescriptionController.java:69`；方法头行 `70`）
- **模块/用途**：`his`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<Prescription>>>`

**主要调用链**

- `PrescriptionController.getUserPrescriptions`（`src/main/java/com/petshop/controller/api/PrescriptionController.java:70`）
  - `PrescriptionAuditServiceImpl.getUserPrescriptions`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrescriptionController.getUserPrescriptions` → `PrescriptionAuditServiceImpl.getUserPrescriptions` [遗留核心业务]（PrescriptionController:72）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrescriptionAuditServiceImpl.getUserPrescriptions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return ResponseEntity.ok(ApiResponse.success(prescriptions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<Prescription> prescriptions = prescriptionAuditService.getUserPrescriptions(userId);
        return ResponseEntity.ok(ApiResponse.success(prescriptions));
```

`PrescriptionAuditServiceImpl.getUserPrescriptions`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:36`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrescriptionAuditServiceImpl.getUserPrescriptions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 124. `GET /api/prescriptions/pending` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/prescriptions/pending`（Controller：`PrescriptionController.getPendingPrescriptions`，`src/main/java/com/petshop/controller/api/PrescriptionController.java:76`；方法头行 `77`）
- **模块/用途**：`his`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<Prescription>>>`

**主要调用链**

- `PrescriptionController.getPendingPrescriptions`（`src/main/java/com/petshop/controller/api/PrescriptionController.java:77`）
  - `PrescriptionAuditServiceImpl.getPendingPrescriptions`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrescriptionController.getPendingPrescriptions` → `PrescriptionAuditServiceImpl.getPendingPrescriptions` [遗留核心业务]（PrescriptionController:78）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrescriptionAuditServiceImpl.getPendingPrescriptions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.success(prescriptions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<Prescription> prescriptions = prescriptionAuditService.getPendingPrescriptions();
        return ResponseEntity.ok(ApiResponse.success(prescriptions));
```

`PrescriptionAuditServiceImpl.getPendingPrescriptions`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:41`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrescriptionAuditServiceImpl.getPendingPrescriptions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 125. `GET /api/prescriptions/{prescriptionId}/validate` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/prescriptions/{prescriptionId}/validate`（Controller：`PrescriptionController.validatePrescription`，`src/main/java/com/petshop/controller/api/PrescriptionController.java:82`；方法头行 `83`）
- **模块/用途**：`his`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PrescriptionController.validatePrescription`（`src/main/java/com/petshop/controller/api/PrescriptionController.java:83`）
  - `PrescriptionAuditServiceImpl.isValidPrescription`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrescriptionController.validatePrescription` → `PrescriptionAuditServiceImpl.isValidPrescription` [遗留核心业务]（PrescriptionController:85）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrescriptionAuditServiceImpl.isValidPrescription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PrescriptionController.validatePrescription:89` `!isValid` → `result.put("message", "处方无效或已过期")`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`PrescriptionController.validatePrescription` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        boolean isValid = prescriptionAuditService.isValidPrescription(prescriptionId);
        Map<String, Object> result = new HashMap<>();
        result.put("prescriptionId", prescriptionId);
        result.put("isValid", isValid);
        if (!isValid) {
            result.put("message", "处方无效或已过期");
        }
        return ResponseEntity.ok(ApiResponse.success(result));
```

`PrescriptionAuditServiceImpl.isValidPrescription`（`src/main/java/com/petshop/service/impl/PrescriptionAuditServiceImpl.java:46`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrescriptionAuditServiceImpl.isValidPrescription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。