# 模块 11：风控/合规/审计/异常治理——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`（经逐文件核对，清单将 `controller/api/risk/*.java` 解析为 0 端点，实际源码为 **217 个端点**；清单 `java_services` 对模块 11 统计 521 个方法，但完全漏掉 `service/exception/handler/` 5 个类 98 个方法、`aspect/` 2 个切面 11 个方法、`exception/ExceptionProxyHandler.java` 17 个方法；实际源码口径为 **217 个 Controller 端点 + 522 个服务类方法 + 98 个异常处理器链方法 + 11 个切面方法 + 17 个全局异常代理方法 = 865 个 Java 方法**）。

**核心结论先行**：Go 侧 `risk_handler.go` 的 `riskSpecs`（`:23-252`，228 条路径查表）+ `Handle`（`:254-296`）是**纯固定返回表，明确判定为「无真实业务逻辑」**，不得按路径名或方法名视为已迁移；`audit_handler.go`（32 方法）、`exception_handler.go`（32 方法）、`compliance_handler.go`（46 方法）全部固定返回；`internal/service/audit_service.go` 仅 6 行空 struct，`internal/service/exception_service.go` 31 个方法全为固定桩；`middleware/error.go` 与 `pkg/apperr/errors.go` 仅做统一错误包装，未迁移 Java 13 类 `@ExceptionHandler` 细分治理。**Go 侧真实实现方法数为 0 / 865。**

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（14 个 Controller / 217 个端点，按类列完整清单）

#### `controller/ComplianceController.java`（4 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| POST | `/api/v1/compliance/check` | `checkCompliance` | @RequestBody ComplianceCheckRequest request | `ApiResponse<Map<String, Object>>` | `controller/ComplianceController.java:27` |
| POST | `/api/v1/compliance/report` | `generateComplianceReport` | @RequestBody ComplianceReportRequest request | `ApiResponse<Map<String, Object>>` | `controller/ComplianceController.java:34` |
| GET | `/api/v1/compliance/region/{regionCode}` | `getComplianceByRegion` | @PathVariable String regionCode | `ApiResponse<List<RegionCompliance>>` | `controller/ComplianceController.java:42` |
| PUT | `/api/v1/compliance/{id}` | `updateComplianceConfig` | @PathVariable Long id, @RequestParam String rules | `ApiResponse<RegionCompliance>` | `controller/ComplianceController.java:50` |

#### `controller/CompliancePolicyController.java`（12 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/admin/operations/compliance-policies` | `getAllPolicies` | 无 | `ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>>` | `controller/CompliancePolicyController.java:31` |
| GET | `/api/admin/operations/compliance-policies/{id}` | `getPolicyById` | @PathVariable Integer id | `ResponseEntity<ApiResponse<CompliancePolicyDTO>>` | `controller/CompliancePolicyController.java:44` |
| POST | `/api/admin/operations/compliance-policies` | `createPolicy` | @Valid @RequestBody CompliancePolicyDTO dto | `ResponseEntity<ApiResponse<CompliancePolicyDTO>>` | `controller/CompliancePolicyController.java:58` |
| PUT | `/api/admin/operations/compliance-policies/{id}` | `updatePolicy` | @PathVariable Integer id, @Valid @RequestBody CompliancePolicyDTO dto | `ResponseEntity<ApiResponse<CompliancePolicyDTO>>` | `controller/CompliancePolicyController.java:72` |
| DELETE | `/api/admin/operations/compliance-policies/{id}` | `deletePolicy` | @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | `controller/CompliancePolicyController.java:87` |
| GET | `/api/admin/operations/compliance-policies/type/{policyType}` | `getPoliciesByType` | @PathVariable String policyType | `ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>>` | `controller/CompliancePolicyController.java:101` |
| POST | `/api/admin/operations/compliance-policies/{id}/publish` | `publishPolicy` | @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | `controller/CompliancePolicyController.java:115` |
| GET | `/api/admin/operations/compliance-policies/latest/{policyType}` | `getLatestPolicyByType` | @PathVariable String policyType | `ResponseEntity<ApiResponse<CompliancePolicyDTO>>` | `controller/CompliancePolicyController.java:129` |
| DELETE | `/api/admin/operations/compliance-policies/batch` | `batchDeletePolicies` | @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Void>>` | `controller/CompliancePolicyController.java:142` |
| POST | `/api/admin/operations/compliance-policies/consents` | `savePolicyConsent` | @Valid @RequestBody PolicyConsentDTO dto | `ResponseEntity<ApiResponse<Void>>` | `controller/CompliancePolicyController.java:156` |
| GET | `/api/admin/operations/compliance-policies/consents/user/{userId}` | `getUserPolicyConsents` | @PathVariable Integer userId | `ResponseEntity<ApiResponse<List<PolicyConsentDTO>>>` | `controller/CompliancePolicyController.java:169` |
| GET | `/api/admin/operations/compliance-policies/consents` | `getAllPolicyConsents` | 无 | `ResponseEntity<ApiResponse<List<PolicyConsentDTO>>>` | `controller/CompliancePolicyController.java:183` |

#### `controller/api/risk/RiskDashboardController.java`（14 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/admin/risk/dashboard/overview` | `getOverview` | @RequestParam(defaultValue = "day") String dimension | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:34` |
| GET | `/api/admin/risk/dashboard/trend` | `getRiskTrend` | @RequestParam String startTime, @RequestParam String endTime, @RequestParam(defaultValue = "day") String timeGranularity, @RequestParam(required = false) String riskType | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:57` |
| GET | `/api/admin/risk/dashboard/distribution` | `getRiskDistribution` | @RequestParam(defaultValue = "type") String dimension, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:82` |
| GET | `/api/admin/risk/dashboard/pending-list` | `getPendingRiskList` | @RequestParam(defaultValue = "10") Integer limit, @RequestParam(required = false) String riskType | `ApiResponse<List<Map<String, Object>>>` | `controller/api/risk/RiskDashboardController.java:106` |
| GET | `/api/admin/risk/dashboard/transaction-stats` | `getTransactionStats` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:129` |
| GET | `/api/admin/risk/dashboard/content-stats` | `getContentStats` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:152` |
| GET | `/api/admin/risk/dashboard/qualification-stats` | `getQualificationStats` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:175` |
| GET | `/api/admin/risk/dashboard/data-stats` | `getDataStats` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:198` |
| GET | `/api/admin/risk/dashboard/security-stats` | `getSecurityStats` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:221` |
| GET | `/api/admin/risk/dashboard/warning-stats` | `getWarningStats` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:244` |
| GET | `/api/admin/risk/dashboard/level-distribution` | `getLevelDistribution` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:267` |
| GET | `/api/admin/risk/dashboard/handle-efficiency` | `getHandleEfficiency` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskDashboardController.java:290` |
| GET | `/api/admin/risk/dashboard/top-sources` | `getTopSources` | @RequestParam(defaultValue = "10") Integer limit, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<List<Map<String, Object>>>` | `controller/api/risk/RiskDashboardController.java:313` |
| GET | `/api/admin/risk/dashboard/realtime-activities` | `getRealtimeActivities` | @RequestParam(defaultValue = "20") Integer limit | `ApiResponse<List<Map<String, Object>>>` | `controller/api/risk/RiskDashboardController.java:337` |

#### `controller/api/risk/RiskQualificationController.java`（11 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/admin/risk/qualification/audit-list` | `getAuditList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String qualificationType, @RequestParam(required = false) String auditStatus, @RequestParam(required = false) Long merchantId, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<MerchantQualification>>` | `controller/api/risk/RiskQualificationController.java:37` |
| GET | `/api/admin/risk/qualification/{id}` | `getDetail` | @PathVariable Long id | `ApiResponse<MerchantQualification>` | `controller/api/risk/RiskQualificationController.java:66` |
| POST | `/api/admin/risk/qualification/audit` | `auditQualification` | @Valid @RequestBody QualificationAuditRequest request | `ApiResponse<Void>` | `controller/api/risk/RiskQualificationController.java:92` |
| GET | `/api/admin/risk/qualification/expiring-list` | `getExpiringList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(defaultValue = "30") Integer days | `ApiResponse<PageResult<MerchantQualification>>` | `controller/api/risk/RiskQualificationController.java:115` |
| GET | `/api/admin/risk/qualification/expired-list` | `getExpiredList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) Long merchantId | `ApiResponse<PageResult<MerchantQualification>>` | `controller/api/risk/RiskQualificationController.java:139` |
| GET | `/api/admin/risk/qualification/fake-list` | `getFakeList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) Long merchantId, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<MerchantQualification>>` | `controller/api/risk/RiskQualificationController.java:163` |
| POST | `/api/admin/risk/qualification/mark-fake` | `markFakeQualification` | @RequestParam Long id, @RequestParam String reason, @RequestParam(required = false) String remark | `ApiResponse<Void>` | `controller/api/risk/RiskQualificationController.java:189` |
| POST | `/api/admin/risk/qualification/cancel-fake` | `cancelFakeQualification` | @RequestParam Long id, @RequestParam(required = false) String reason | `ApiResponse<Void>` | `controller/api/risk/RiskQualificationController.java:214` |
| GET | `/api/admin/risk/qualification/statistics` | `getStatistics` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskQualificationController.java:238` |
| POST | `/api/admin/risk/qualification/batch-audit` | `batchAuditQualification` | @RequestBody List<Long> ids, @RequestParam String auditResult, @RequestParam(required = false) String auditRemark | `ApiResponse<Void>` | `controller/api/risk/RiskQualificationController.java:261` |
| POST | `/api/admin/risk/qualification/send-expire-notice` | `sendExpireNotice` | @RequestParam Long id | `ApiResponse<Void>` | `controller/api/risk/RiskQualificationController.java:286` |

#### `controller/api/risk/RiskRuleController.java`（17 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/admin/risk/rules/list` | `getRiskRuleList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String ruleType, @RequestParam(required = false) String ruleLevel, @RequestParam(required = false) String status, @RequestParam(required = false) String keyword | `ApiResponse<PageResult<RiskRule>>` | `controller/api/risk/RiskRuleController.java:41` |
| GET | `/api/admin/risk/rules/{id}` | `getRiskRuleDetail` | @PathVariable Long id | `ApiResponse<RiskRule>` | `controller/api/risk/RiskRuleController.java:74` |
| POST | `/api/admin/risk/rules` | `createRiskRule` | @Valid @RequestBody RiskRuleRequest request | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:97` |
| PUT | `/api/admin/risk/rules/{id}` | `updateRiskRule` | @PathVariable Long id, @Valid @RequestBody RiskRuleRequest request | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:128` |
| DELETE | `/api/admin/risk/rules/{id}` | `deleteRiskRule` | @PathVariable Long id | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:160` |
| DELETE | `/api/admin/risk/rules/batch` | `batchDeleteRiskRule` | @RequestBody List<Long> ids | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:180` |
| POST | `/api/admin/risk/rules/{id}/enable` | `enableRiskRule` | @PathVariable Long id | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:202` |
| POST | `/api/admin/risk/rules/{id}/disable` | `disableRiskRule` | @PathVariable Long id | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:222` |
| GET | `/api/admin/risk/rules/model/list` | `getRiskModelList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String modelType, @RequestParam(required = false) String status | `ApiResponse<PageResult<RiskModel>>` | `controller/api/risk/RiskRuleController.java:242` |
| GET | `/api/admin/risk/rules/model/{id}` | `getRiskModelDetail` | @PathVariable Long id | `ApiResponse<RiskModel>` | `controller/api/risk/RiskRuleController.java:270` |
| POST | `/api/admin/risk/rules/model` | `createRiskModel` | @Valid @RequestBody RiskModel model | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:293` |
| PUT | `/api/admin/risk/rules/model/{id}` | `updateRiskModel` | @PathVariable Long id, @Valid @RequestBody RiskModel model | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:313` |
| DELETE | `/api/admin/risk/rules/model/{id}` | `deleteRiskModel` | @PathVariable Long id | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:336` |
| POST | `/api/admin/risk/rules/model/{id}/train` | `trainRiskModel` | @PathVariable Long id | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:356` |
| POST | `/api/admin/risk/rules/model/{id}/deploy` | `deployRiskModel` | @PathVariable Long id | `ApiResponse<Void>` | `controller/api/risk/RiskRuleController.java:376` |
| GET | `/api/admin/risk/rules/statistics` | `getStatistics` | 无 | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskRuleController.java:396` |
| POST | `/api/admin/risk/rules/{id}/test` | `testRiskRule` | @PathVariable Long id, @RequestBody Map<String, Object> testData | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskRuleController.java:422` |

#### `controller/api/risk/RiskSecurityController.java`（14 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/admin/risk/security/event/list` | `getSecurityEventList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String eventType, @RequestParam(required = false) String eventLevel, @RequestParam(required = false) String handleStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<SecurityEvent>>` | `controller/api/risk/RiskSecurityController.java:46` |
| GET | `/api/admin/risk/security/event/{id}` | `getSecurityEventDetail` | @PathVariable Long id | `ApiResponse<SecurityEvent>` | `controller/api/risk/RiskSecurityController.java:75` |
| POST | `/api/admin/risk/security/event/handle` | `handleSecurityEvent` | @RequestParam Long id, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `ApiResponse<Void>` | `controller/api/risk/RiskSecurityController.java:101` |
| GET | `/api/admin/risk/security/login-log/list` | `getLoginLogList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) Long userId, @RequestParam(required = false) String username, @RequestParam(required = false) String loginStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime, @RequestParam(required = false) String ipAddress | `ApiResponse<PageResult<LoginLog>>` | `controller/api/risk/RiskSecurityController.java:126` |
| GET | `/api/admin/risk/security/login-log/abnormal-list` | `getAbnormalLoginLogList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String abnormalType, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<LoginLog>>` | `controller/api/risk/RiskSecurityController.java:155` |
| GET | `/api/admin/risk/security/attack/list` | `getAttackRecordList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String attackType, @RequestParam(required = false) String interceptStatus, @RequestParam(required = false) String riskLevel, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<AttackRecord>>` | `controller/api/risk/RiskSecurityController.java:181` |
| GET | `/api/admin/risk/security/attack/{id}` | `getAttackRecordDetail` | @PathVariable Long id | `ApiResponse<AttackRecord>` | `controller/api/risk/RiskSecurityController.java:209` |
| POST | `/api/admin/risk/security/attack/block-ip` | `blockIp` | @RequestParam String ipAddress, @RequestParam Integer blockDuration, @RequestParam(required = false) String reason | `ApiResponse<Void>` | `controller/api/risk/RiskSecurityController.java:235` |
| GET | `/api/admin/risk/security/vulnerability/list` | `getVulnerabilityRecordList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String severityLevel, @RequestParam(required = false) String fixStatus, @RequestParam(required = false) String vulnerabilityType | `ApiResponse<PageResult<VulnerabilityRecord>>` | `controller/api/risk/RiskSecurityController.java:260` |
| GET | `/api/admin/risk/security/vulnerability/{id}` | `getVulnerabilityRecordDetail` | @PathVariable Long id | `ApiResponse<VulnerabilityRecord>` | `controller/api/risk/RiskSecurityController.java:286` |
| POST | `/api/admin/risk/security/vulnerability/fix` | `fixVulnerability` | @RequestParam Long id, @RequestParam String fixStatus, @RequestParam(required = false) String fixRemark | `ApiResponse<Void>` | `controller/api/risk/RiskSecurityController.java:312` |
| POST | `/api/admin/risk/security/vulnerability/scan` | `executeVulnerabilityScan` | @RequestParam String scanType, @RequestParam(required = false) String scanScope | `ApiResponse<Void>` | `controller/api/risk/RiskSecurityController.java:337` |
| GET | `/api/admin/risk/security/statistics` | `getStatistics` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskSecurityController.java:361` |
| POST | `/api/admin/risk/security/event/batch-handle` | `batchHandleSecurityEvent` | @RequestBody List<Long> ids, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `ApiResponse<Void>` | `controller/api/risk/RiskSecurityController.java:384` |

#### `controller/api/risk/RiskTransactionController.java`（8 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/admin/risk/transactions/list` | `getList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String riskType, @RequestParam(required = false) String riskLevel, @RequestParam(required = false) String handleStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime, @RequestParam(required = false) String keyword | `ApiResponse<PageResult<RiskTransactionRecord>>` | `controller/api/risk/RiskTransactionController.java:39` |
| GET | `/api/admin/risk/transactions/{id}` | `getDetail` | @PathVariable Long id | `ApiResponse<RiskTransactionRecord>` | `controller/api/risk/RiskTransactionController.java:79` |
| POST | `/api/admin/risk/transactions/handle` | `handleRisk` | @Valid @RequestBody RiskTransactionHandleRequest request | `ApiResponse<Void>` | `controller/api/risk/RiskTransactionController.java:105` |
| GET | `/api/admin/risk/transactions/brush-list` | `getBrushList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String detectStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<RiskTransactionRecord>>` | `controller/api/risk/RiskTransactionController.java:128` |
| GET | `/api/admin/risk/transactions/malicious-list` | `getMaliciousList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String maliciousType, @RequestParam(required = false) String handleStatus | `ApiResponse<PageResult<RiskTransactionRecord>>` | `controller/api/risk/RiskTransactionController.java:154` |
| GET | `/api/admin/risk/transactions/warning-list` | `getWarningList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String warningLevel, @RequestParam(required = false) String warningType | `ApiResponse<PageResult<RiskTransactionRecord>>` | `controller/api/risk/RiskTransactionController.java:179` |
| GET | `/api/admin/risk/transactions/statistics` | `getStatistics` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskTransactionController.java:204` |
| POST | `/api/admin/risk/transactions/batch-handle` | `batchHandleRisk` | @RequestBody List<Long> ids, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `ApiResponse<Void>` | `controller/api/risk/RiskTransactionController.java:227` |

#### `controller/api/risk/RiskWarningController.java`（16 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/admin/risk/warnings/config/list` | `getWarningConfigList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String warningType, @RequestParam(required = false) String warningLevel, @RequestParam(required = false) String status | `ApiResponse<PageResult<WarningConfig>>` | `controller/api/risk/RiskWarningController.java:41` |
| GET | `/api/admin/risk/warnings/config/{id}` | `getWarningConfigDetail` | @PathVariable Long id | `ApiResponse<WarningConfig>` | `controller/api/risk/RiskWarningController.java:68` |
| POST | `/api/admin/risk/warnings/config` | `createWarningConfig` | @Valid @RequestBody WarningConfigRequest request | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:94` |
| PUT | `/api/admin/risk/warnings/config/{id}` | `updateWarningConfig` | @PathVariable Long id, @Valid @RequestBody WarningConfigRequest request | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:117` |
| DELETE | `/api/admin/risk/warnings/config/{id}` | `deleteWarningConfig` | @PathVariable Long id | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:142` |
| DELETE | `/api/admin/risk/warnings/config/batch` | `batchDeleteWarningConfig` | @RequestBody List<Long> ids | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:165` |
| POST | `/api/admin/risk/warnings/config/{id}/enable` | `enableWarningConfig` | @PathVariable Long id | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:190` |
| POST | `/api/admin/risk/warnings/config/{id}/disable` | `disableWarningConfig` | @PathVariable Long id | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:213` |
| GET | `/api/admin/risk/warnings/record/list` | `getWarningRecordList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String warningType, @RequestParam(required = false) String warningLevel, @RequestParam(required = false) String handleStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<WarningRecord>>` | `controller/api/risk/RiskWarningController.java:236` |
| GET | `/api/admin/risk/warnings/record/{id}` | `getWarningRecordDetail` | @PathVariable Long id | `ApiResponse<WarningRecord>` | `controller/api/risk/RiskWarningController.java:264` |
| POST | `/api/admin/risk/warnings/record/handle` | `handleWarningRecord` | @RequestParam Long id, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:290` |
| POST | `/api/admin/risk/warnings/record/batch-handle` | `batchHandleWarningRecord` | @RequestBody List<Long> ids, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `ApiResponse<String>` | `controller/api/risk/RiskWarningController.java:315` |
| GET | `/api/admin/risk/warnings/notification/list` | `getWarningNotificationList` | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String notificationType, @RequestParam(required = false) String sendStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<PageResult<Map<String, Object>>>` | `controller/api/risk/RiskWarningController.java:342` |
| POST | `/api/admin/risk/warnings/notification/resend/{id}` | `resendWarningNotification` | @PathVariable Long id | `ApiResponse<Void>` | `controller/api/risk/RiskWarningController.java:369` |
| GET | `/api/admin/risk/warnings/statistics` | `getStatistics` | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskWarningController.java:392` |
| POST | `/api/admin/risk/warnings/config/{id}/test` | `testWarningConfig` | @PathVariable Long id, @RequestBody Map<String, Object> testData | `ApiResponse<Map<String, Object>>` | `controller/api/risk/RiskWarningController.java:415` |

#### `controller/risk/BrushOrderDetectionController.java`（22 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| POST | `/api/risk/brush-order` | `create` | @Validated @RequestBody BrushOrderDetectionRequest.CreateRequest request | `ApiResponse<BrushOrderDetectionDTO>` | `controller/risk/BrushOrderDetectionController.java:43` |
| PUT | `/api/risk/brush-order/{id}` | `update` | @PathVariable Long id, @Validated @RequestBody BrushOrderDetectionRequest.UpdateRequest request | `ApiResponse<BrushOrderDetectionDTO>` | `controller/risk/BrushOrderDetectionController.java:55` |
| DELETE | `/api/risk/brush-order/{id}` | `delete` | @PathVariable Long id | `ApiResponse<Void>` | `controller/risk/BrushOrderDetectionController.java:69` |
| POST | `/api/risk/brush-order/batch-audit` | `batchAudit` | @Validated @RequestBody BrushOrderDetectionRequest.BatchAuditRequest request | `ApiResponse<Void>` | `controller/risk/BrushOrderDetectionController.java:81` |
| GET | `/api/risk/brush-order/{id}` | `getById` | @PathVariable Long id | `ApiResponse<BrushOrderDetectionDTO>` | `controller/risk/BrushOrderDetectionController.java:93` |
| GET | `/api/risk/brush-order/page` | `getPage` | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) String orderId, @RequestParam(required = false) Integer userId, @RequestParam(required = false) String deviceId, @RequestParam(required = false) String ipAddress, @RequestParam(required = false) String detectionType, @RequestParam(required = false) BigDecimal minConfidenceScore, @RequestParam(required = false) BigDecimal maxConfidenceScore, @RequestParam(required = false) String status | `ApiResponse<IPage<BrushOrderDetectionDTO>>` | `controller/risk/BrushOrderDetectionController.java:108` |
| GET | `/api/risk/brush-order/pending` | `getPendingDetections` | 无 | `ApiResponse<List<BrushOrderDetectionDTO>>` | `controller/risk/BrushOrderDetectionController.java:145` |
| GET | `/api/risk/brush-order/high-risk` | `getHighRiskDetections` | 无 | `ApiResponse<List<BrushOrderDetectionDTO>>` | `controller/risk/BrushOrderDetectionController.java:159` |
| GET | `/api/risk/brush-order/ip/{ipAddress}` | `getByIpAddress` | @PathVariable String ipAddress | `ApiResponse<List<BrushOrderDetectionDTO>>` | `controller/risk/BrushOrderDetectionController.java:173` |
| GET | `/api/risk/brush-order/device/{deviceId}` | `getByDeviceId` | @PathVariable String deviceId | `ApiResponse<List<BrushOrderDetectionDTO>>` | `controller/risk/BrushOrderDetectionController.java:188` |
| GET | `/api/risk/brush-order/user/{userId}` | `getByUserId` | @PathVariable Integer userId | `ApiResponse<List<BrushOrderDetectionDTO>>` | `controller/risk/BrushOrderDetectionController.java:203` |
| POST | `/api/risk/brush-order/{id}/confirm` | `confirmBrushOrder` | @PathVariable Long id, @RequestParam Integer handlerId, @RequestParam(required = false) String handleOpinion | `ApiResponse<Void>` | `controller/risk/BrushOrderDetectionController.java:218` |
| POST | `/api/risk/brush-order/{id}/false-positive` | `markAsFalsePositive` | @PathVariable Long id, @RequestParam Integer handlerId, @RequestParam(required = false) String handleOpinion | `ApiResponse<Void>` | `controller/risk/BrushOrderDetectionController.java:232` |
| POST | `/api/risk/brush-order/{id}/ignore` | `ignoreDetection` | @PathVariable Long id, @RequestParam Integer handlerId, @RequestParam(required = false) String handleOpinion | `ApiResponse<Void>` | `controller/risk/BrushOrderDetectionController.java:246` |
| GET | `/api/risk/brush-order/stats/type` | `countByDetectionType` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/BrushOrderDetectionController.java:260` |
| GET | `/api/risk/brush-order/stats/status` | `countByStatus` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/BrushOrderDetectionController.java:270` |
| POST | `/api/risk/brush-order/detect/ip` | `detectIpRisk` | @RequestParam String ipAddress, @RequestParam Integer userId, @RequestParam(required = false) String deviceId, @RequestParam String orderId | `ApiResponse<Map<String, Object>>` | `controller/risk/BrushOrderDetectionController.java:280` |
| POST | `/api/risk/brush-order/detect/device` | `detectDeviceRisk` | @RequestParam String deviceId, @RequestParam Integer userId, @RequestParam String orderId | `ApiResponse<Map<String, Object>>` | `controller/risk/BrushOrderDetectionController.java:302` |
| POST | `/api/risk/brush-order/detect/frequency` | `detectFrequencyRisk` | @RequestParam Integer userId, @RequestParam String orderId | `ApiResponse<Map<String, Object>>` | `controller/risk/BrushOrderDetectionController.java:323` |
| GET | `/api/risk/brush-order/user/{userId}/risk-score` | `calculateRiskScore` | @PathVariable Integer userId | `ApiResponse<Map<String, Object>>` | `controller/risk/BrushOrderDetectionController.java:343` |
| POST | `/api/risk/brush-order/user/{userId}/blacklist` | `blacklistUser` | @PathVariable Integer userId, @RequestParam String reason | `ApiResponse<Void>` | `controller/risk/BrushOrderDetectionController.java:363` |
| POST | `/api/risk/brush-order/user/{userId}/remove-blacklist` | `removeFromBlacklist` | @PathVariable Integer userId | `ApiResponse<Void>` | `controller/risk/BrushOrderDetectionController.java:376` |

#### `controller/risk/ImageAuditController.java`（23 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| POST | `/api/risk/image-audit` | `create` | @Validated @RequestBody ImageAuditRequest.CreateRequest request | `ApiResponse<ImageAuditDTO>` | `controller/risk/ImageAuditController.java:41` |
| PUT | `/api/risk/image-audit/{id}` | `update` | @PathVariable Long id, @Validated @RequestBody ImageAuditRequest.UpdateRequest request | `ApiResponse<ImageAuditDTO>` | `controller/risk/ImageAuditController.java:53` |
| DELETE | `/api/risk/image-audit/{id}` | `delete` | @PathVariable Long id | `ApiResponse<Void>` | `controller/risk/ImageAuditController.java:67` |
| POST | `/api/risk/image-audit/batch` | `batchOperation` | @Validated @RequestBody ImageAuditRequest.BatchOperationRequest request | `ApiResponse<Void>` | `controller/risk/ImageAuditController.java:79` |
| GET | `/api/risk/image-audit/{id}` | `getById` | @PathVariable Long id | `ApiResponse<ImageAuditDTO>` | `controller/risk/ImageAuditController.java:91` |
| GET | `/api/risk/image-audit/page` | `getPage` | ImageAuditRequest request | `ApiResponse<Page<ImageAuditDTO>>` | `controller/risk/ImageAuditController.java:103` |
| GET | `/api/risk/image-audit/all` | `getAll` | 无 | `ApiResponse<List<ImageAuditDTO>>` | `controller/risk/ImageAuditController.java:115` |
| GET | `/api/risk/image-audit/result/{auditResult}` | `getByAuditResult` | @PathVariable String auditResult | `ApiResponse<List<ImageAuditDTO>>` | `controller/risk/ImageAuditController.java:126` |
| GET | `/api/risk/image-audit/status/{status}` | `getByStatus` | @PathVariable String status | `ApiResponse<List<ImageAuditDTO>>` | `controller/risk/ImageAuditController.java:138` |
| GET | `/api/risk/image-audit/type/{imageType}` | `getByImageType` | @PathVariable String imageType | `ApiResponse<List<ImageAuditDTO>>` | `controller/risk/ImageAuditController.java:150` |
| GET | `/api/risk/image-audit/pending` | `getPending` | 无 | `ApiResponse<List<ImageAuditDTO>>` | `controller/risk/ImageAuditController.java:162` |
| GET | `/api/risk/image-audit/manual-review` | `getNeedsManualReview` | 无 | `ApiResponse<List<ImageAuditDTO>>` | `controller/risk/ImageAuditController.java:173` |
| POST | `/api/risk/image-audit/manual-review` | `manualReview` | @Validated @RequestBody ImageAuditRequest.ManualReviewRequest request | `ApiResponse<ImageAuditDTO>` | `controller/risk/ImageAuditController.java:184` |
| POST | `/api/risk/image-audit/{id}/blacklist` | `addToBlacklist` | @PathVariable Long id, @Validated @RequestBody ImageAuditRequest.AddToBlacklistRequest request | `ApiResponse<Void>` | `controller/risk/ImageAuditController.java:196` |
| DELETE | `/api/risk/image-audit/{id}/blacklist` | `removeFromBlacklist` | @PathVariable Long id | `ApiResponse<Void>` | `controller/risk/ImageAuditController.java:210` |
| GET | `/api/risk/image-audit/blacklist/check` | `isBlacklisted` | @RequestParam String imageUrl | `ApiResponse<Map<String, Boolean>>` | `controller/risk/ImageAuditController.java:222` |
| GET | `/api/risk/image-audit/stats/audit-result` | `countByAuditResult` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/ImageAuditController.java:234` |
| GET | `/api/risk/image-audit/stats/status` | `countByStatus` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/ImageAuditController.java:244` |
| GET | `/api/risk/image-audit/stats/image-type` | `countByImageType` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/ImageAuditController.java:254` |
| GET | `/api/risk/image-audit/stats/blacklisted` | `countBlacklisted` | 无 | `ApiResponse<Long>` | `controller/risk/ImageAuditController.java:264` |
| GET | `/api/risk/image-audit/stats/total` | `countTotal` | 无 | `ApiResponse<Long>` | `controller/risk/ImageAuditController.java:274` |
| GET | `/api/risk/image-audit/stats/overview` | `getOverview` | 无 | `ApiResponse<Map<String, Object>>` | `controller/risk/ImageAuditController.java:284` |
| POST | `/api/risk/image-audit/{id}/simulate-ai` | `simulateAiAudit` | @PathVariable Long id | `ApiResponse<ImageAuditDTO>` | `controller/risk/ImageAuditController.java:303` |

#### `controller/risk/ImageBlacklistController.java`（17 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| POST | `/api/risk/image-blacklist` | `create` | @Validated @RequestBody ImageBlacklistRequest.CreateRequest request | `ApiResponse<ImageBlacklistDTO>` | `controller/risk/ImageBlacklistController.java:41` |
| PUT | `/api/risk/image-blacklist/{id}` | `update` | @PathVariable Long id, @Validated @RequestBody ImageBlacklistRequest.UpdateRequest request | `ApiResponse<ImageBlacklistDTO>` | `controller/risk/ImageBlacklistController.java:53` |
| DELETE | `/api/risk/image-blacklist/{id}` | `delete` | @PathVariable Long id | `ApiResponse<Void>` | `controller/risk/ImageBlacklistController.java:67` |
| POST | `/api/risk/image-blacklist/batch` | `batchOperation` | @Validated @RequestBody ImageBlacklistRequest.BatchOperationRequest request | `ApiResponse<Void>` | `controller/risk/ImageBlacklistController.java:79` |
| GET | `/api/risk/image-blacklist/{id}` | `getById` | @PathVariable Long id | `ApiResponse<ImageBlacklistDTO>` | `controller/risk/ImageBlacklistController.java:91` |
| GET | `/api/risk/image-blacklist/page` | `getPage` | ImageBlacklistRequest request | `ApiResponse<Page<ImageBlacklistDTO>>` | `controller/risk/ImageBlacklistController.java:103` |
| GET | `/api/risk/image-blacklist/all` | `getAll` | 无 | `ApiResponse<List<ImageBlacklistDTO>>` | `controller/risk/ImageBlacklistController.java:116` |
| GET | `/api/risk/image-blacklist/type/{blacklistType}` | `getByBlacklistType` | @PathVariable String blacklistType | `ApiResponse<List<ImageBlacklistDTO>>` | `controller/risk/ImageBlacklistController.java:127` |
| GET | `/api/risk/image-blacklist/status/{status}` | `getByStatus` | @PathVariable String status | `ApiResponse<List<ImageBlacklistDTO>>` | `controller/risk/ImageBlacklistController.java:139` |
| GET | `/api/risk/image-blacklist/active` | `getActive` | 无 | `ApiResponse<List<ImageBlacklistDTO>>` | `controller/risk/ImageBlacklistController.java:151` |
| GET | `/api/risk/image-blacklist/check` | `isInBlacklist` | @RequestParam String imageHash | `ApiResponse<Map<String, Boolean>>` | `controller/risk/ImageBlacklistController.java:162` |
| GET | `/api/risk/image-blacklist/stats/blacklist-type` | `countByBlacklistType` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/ImageBlacklistController.java:174` |
| GET | `/api/risk/image-blacklist/stats/status` | `countByStatus` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/ImageBlacklistController.java:184` |
| GET | `/api/risk/image-blacklist/stats/entity-type` | `countByEntityType` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/ImageBlacklistController.java:194` |
| GET | `/api/risk/image-blacklist/stats/active` | `countActive` | 无 | `ApiResponse<Long>` | `controller/risk/ImageBlacklistController.java:204` |
| GET | `/api/risk/image-blacklist/stats/total` | `countTotal` | 无 | `ApiResponse<Long>` | `controller/risk/ImageBlacklistController.java:214` |
| GET | `/api/risk/image-blacklist/stats/overview` | `getOverview` | 无 | `ApiResponse<Map<String, Object>>` | `controller/risk/ImageBlacklistController.java:224` |

#### `controller/risk/PriceBaselineController.java`（19 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| POST | `/api/risk/price-baseline` | `create` | @Validated @RequestBody PriceBaselineRequest.CreateRequest request | `ApiResponse<PriceBaselineDTO>` | `controller/risk/PriceBaselineController.java:42` |
| PUT | `/api/risk/price-baseline/{id}` | `update` | @PathVariable Long id, @Validated @RequestBody PriceBaselineRequest.UpdateRequest request | `ApiResponse<PriceBaselineDTO>` | `controller/risk/PriceBaselineController.java:54` |
| DELETE | `/api/risk/price-baseline/{id}` | `delete` | @PathVariable Long id | `ApiResponse<Void>` | `controller/risk/PriceBaselineController.java:68` |
| POST | `/api/risk/price-baseline/batch` | `batchImport` | @Validated @RequestBody PriceBaselineRequest.BatchImportRequest request | `ApiResponse<Void>` | `controller/risk/PriceBaselineController.java:80` |
| POST | `/api/risk/price-baseline/batch-operation` | `batchOperation` | @Validated @RequestBody PriceBaselineRequest.BatchOperationRequest request | `ApiResponse<Void>` | `controller/risk/PriceBaselineController.java:92` |
| GET | `/api/risk/price-baseline/{id}` | `getById` | @PathVariable Long id | `ApiResponse<PriceBaselineDTO>` | `controller/risk/PriceBaselineController.java:104` |
| GET | `/api/risk/price-baseline/page` | `getPage` | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) String productType, @RequestParam(required = false) Integer categoryId, @RequestParam(required = false) String baselineType, @RequestParam(required = false) String keyword, @RequestParam(required = false) String status | `ApiResponse<Page<PriceBaselineDTO>>` | `controller/risk/PriceBaselineController.java:119` |
| GET | `/api/risk/price-baseline/product-type` | `getByProductType` | @RequestParam String productType, @RequestParam(defaultValue = "average") String baselineType | `ApiResponse<PriceBaselineDTO>` | `controller/risk/PriceBaselineController.java:149` |
| GET | `/api/risk/price-baseline/enabled` | `getAllEnabled` | 无 | `ApiResponse<List<PriceBaselineDTO>>` | `controller/risk/PriceBaselineController.java:165` |
| GET | `/api/risk/price-baseline/product-type/{productType}` | `getByProductType` | @PathVariable String productType | `ApiResponse<List<PriceBaselineDTO>>` | `controller/risk/PriceBaselineController.java:179` |
| GET | `/api/risk/price-baseline/search` | `searchByKeyword` | @RequestParam String keyword | `ApiResponse<List<PriceBaselineDTO>>` | `controller/risk/PriceBaselineController.java:194` |
| GET | `/api/risk/price-baseline/stats/product-type` | `countByProductType` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceBaselineController.java:209` |
| GET | `/api/risk/price-baseline/stats/status` | `countByStatus` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceBaselineController.java:219` |
| GET | `/api/risk/price-baseline/stats/baseline-type` | `countByBaselineType` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceBaselineController.java:229` |
| GET | `/api/risk/price-baseline/stats/data-source` | `countByDataSource` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceBaselineController.java:239` |
| GET | `/api/risk/price-baseline/price-range` | `getPriceRange` | @RequestParam String productType | `ApiResponse<Map<String, Object>>` | `controller/risk/PriceBaselineController.java:249` |
| POST | `/api/risk/price-baseline/check` | `checkPriceAbnormal` | @RequestParam String productType, @RequestParam BigDecimal price | `ApiResponse<Map<String, Object>>` | `controller/risk/PriceBaselineController.java:260` |
| GET | `/api/risk/price-baseline/baseline-price` | `getBaselinePrice` | @RequestParam String productType | `ApiResponse<BigDecimal>` | `controller/risk/PriceBaselineController.java:272` |
| PUT | `/api/risk/price-baseline/{id}/status` | `toggleStatus` | @PathVariable Long id, @RequestParam boolean enabled | `ApiResponse<Void>` | `controller/risk/PriceBaselineController.java:287` |

#### `controller/risk/PriceMonitorController.java`（23 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| GET | `/api/risk/price-monitor/{id}` | `getById` | @PathVariable Long id | `ApiResponse<PriceMonitorDTO>` | `controller/risk/PriceMonitorController.java:41` |
| GET | `/api/risk/price-monitor/page` | `getPage` | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) Integer productId, @RequestParam(required = false) Integer merchantId, @RequestParam(required = false) String abnormalType, @RequestParam(required = false) String abnormalLevel, @RequestParam(required = false) String status, @RequestParam(required = false) Boolean autoBlocked, @RequestParam(required = false) java.time.LocalDateTime startTime, @RequestParam(required = false) java.time.LocalDateTime endTime, @RequestParam(required = false) String keyword | `ApiResponse<Page<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:56` |
| GET | `/api/risk/price-monitor/product/{productId}` | `getByProductId` | @PathVariable Integer productId | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:100` |
| GET | `/api/risk/price-monitor/merchant/{merchantId}` | `getByMerchantId` | @PathVariable Integer merchantId | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:115` |
| GET | `/api/risk/price-monitor/pending` | `getPendingRecords` | 无 | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:130` |
| GET | `/api/risk/price-monitor/auto-blocked` | `getAutoBlockedRecords` | 无 | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:144` |
| GET | `/api/risk/price-monitor/critical` | `getCriticalRecords` | 无 | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:158` |
| PUT | `/api/risk/price-monitor/{id}/handle` | `handleRecord` | @PathVariable Long id, @Validated @RequestBody PriceMonitorRequest.HandleRequest request | `ApiResponse<Void>` | `controller/risk/PriceMonitorController.java:172` |
| POST | `/api/risk/price-monitor/batch-operation` | `batchOperation` | @Validated @RequestBody PriceMonitorRequest.BatchOperationRequest request | `ApiResponse<Void>` | `controller/risk/PriceMonitorController.java:186` |
| POST | `/api/risk/price-monitor/detect` | `detectPrice` | @RequestParam Integer productId, @RequestParam Integer merchantId, @RequestParam String productName, @RequestParam BigDecimal price, @RequestParam String productType | `ApiResponse<Map<String, Object>>` | `controller/risk/PriceMonitorController.java:198` |
| POST | `/api/risk/price-monitor/check-too-low` | `checkTooLowPrice` | @RequestParam BigDecimal price, @RequestParam BigDecimal baselinePrice, @RequestParam(defaultValue = "50") BigDecimal threshold | `ApiResponse<Map<String, Boolean>>` | `controller/risk/PriceMonitorController.java:216` |
| POST | `/api/risk/price-monitor/check-too-high` | `checkTooHighPrice` | @RequestParam BigDecimal price, @RequestParam BigDecimal baselinePrice, @RequestParam(defaultValue = "200") BigDecimal threshold | `ApiResponse<Map<String, Boolean>>` | `controller/risk/PriceMonitorController.java:232` |
| POST | `/api/risk/price-monitor/check-flash-sale` | `checkFlashSale` | @RequestParam BigDecimal price, @RequestParam String productType | `ApiResponse<Map<String, Boolean>>` | `controller/risk/PriceMonitorController.java:248` |
| GET | `/api/risk/price-monitor/stats/abnormal-level` | `countByAbnormalLevel` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceMonitorController.java:263` |
| GET | `/api/risk/price-monitor/stats/abnormal-type` | `countByAbnormalType` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceMonitorController.java:273` |
| GET | `/api/risk/price-monitor/stats/status` | `countByStatus` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceMonitorController.java:283` |
| GET | `/api/risk/price-monitor/stats/merchant` | `countByMerchant` | @RequestParam(defaultValue = "7") Integer days | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/PriceMonitorController.java:293` |
| GET | `/api/risk/price-monitor/top-deviation` | `getTopDeviationRecords` | @RequestParam(defaultValue = "20") Integer limit | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:304` |
| GET | `/api/risk/price-monitor/flash-sale` | `getFlashSaleRecords` | 无 | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:319` |
| GET | `/api/risk/price-monitor/price-fraud` | `getPriceFraudRecords` | 无 | `ApiResponse<List<PriceMonitorDTO>>` | `controller/risk/PriceMonitorController.java:333` |
| GET | `/api/risk/price-monitor/stats/today/records` | `countTodayRecords` | 无 | `ApiResponse<Long>` | `controller/risk/PriceMonitorController.java:347` |
| GET | `/api/risk/price-monitor/stats/today/blocked` | `countTodayBlocked` | 无 | `ApiResponse<Long>` | `controller/risk/PriceMonitorController.java:357` |
| GET | `/api/risk/price-monitor/calculate-deviation` | `calculatePriceDeviation` | @RequestParam BigDecimal currentPrice, @RequestParam BigDecimal baselinePrice | `ApiResponse<BigDecimal>` | `controller/risk/PriceMonitorController.java:367` |

#### `controller/risk/SensitiveWordController.java`（17 个端点）

| HTTP | 完整路径 | 方法名 | 入参（源码） | 返回 | 源码位置 |
|---|---|---|---|---|---|
| POST | `/api/risk/sensitive-word` | `create` | @Validated @RequestBody SensitiveWordRequest.CreateRequest request | `ApiResponse<SensitiveWordDTO>` | `controller/risk/SensitiveWordController.java:40` |
| PUT | `/api/risk/sensitive-word/{id}` | `update` | @PathVariable Long id, @Validated @RequestBody SensitiveWordRequest.UpdateRequest request | `ApiResponse<SensitiveWordDTO>` | `controller/risk/SensitiveWordController.java:52` |
| DELETE | `/api/risk/sensitive-word/{id}` | `delete` | @PathVariable Long id | `ApiResponse<Void>` | `controller/risk/SensitiveWordController.java:66` |
| POST | `/api/risk/sensitive-word/batch` | `batchImport` | @Validated @RequestBody SensitiveWordRequest.BatchImportRequest request | `ApiResponse<Void>` | `controller/risk/SensitiveWordController.java:78` |
| POST | `/api/risk/sensitive-word/batch-operation` | `batchOperation` | @Validated @RequestBody SensitiveWordRequest.BatchOperationRequest request | `ApiResponse<Void>` | `controller/risk/SensitiveWordController.java:90` |
| GET | `/api/risk/sensitive-word/{id}` | `getById` | @PathVariable Long id | `ApiResponse<SensitiveWordDTO>` | `controller/risk/SensitiveWordController.java:102` |
| GET | `/api/risk/sensitive-word/page` | `getPage` | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) String keyword, @RequestParam(required = false) String wordType, @RequestParam(required = false) String sensitivityLevel, @RequestParam(required = false) Boolean enabled | `ApiResponse<Page<SensitiveWordDTO>>` | `controller/risk/SensitiveWordController.java:117` |
| POST | `/api/risk/sensitive-word/detect` | `detect` | @RequestParam String text | `ApiResponse<Map<String, Object>>` | `controller/risk/SensitiveWordController.java:149` |
| POST | `/api/risk/sensitive-word/filter` | `filter` | @RequestParam String text | `ApiResponse<Map<String, String>>` | `controller/risk/SensitiveWordController.java:173` |
| GET | `/api/risk/sensitive-word/enabled` | `getAllEnabled` | 无 | `ApiResponse<List<SensitiveWordDTO>>` | `controller/risk/SensitiveWordController.java:191` |
| GET | `/api/risk/sensitive-word/high-risk` | `getHighRiskWords` | 无 | `ApiResponse<List<SensitiveWordDTO>>` | `controller/risk/SensitiveWordController.java:205` |
| GET | `/api/risk/sensitive-word/category/{category}` | `getByCategory` | @PathVariable String category | `ApiResponse<List<SensitiveWordDTO>>` | `controller/risk/SensitiveWordController.java:219` |
| GET | `/api/risk/sensitive-word/search` | `searchByKeyword` | @RequestParam String keyword | `ApiResponse<List<SensitiveWordDTO>>` | `controller/risk/SensitiveWordController.java:234` |
| GET | `/api/risk/sensitive-word/stats/category` | `countByCategory` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/SensitiveWordController.java:249` |
| GET | `/api/risk/sensitive-word/stats/level` | `countByLevel` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/SensitiveWordController.java:259` |
| GET | `/api/risk/sensitive-word/stats/status` | `countByStatus` | 无 | `ApiResponse<List<Map<String, Object>>>` | `controller/risk/SensitiveWordController.java:269` |
| PUT | `/api/risk/sensitive-word/{id}/status` | `toggleStatus` | @PathVariable Long id, @RequestParam boolean enabled | `ApiResponse<Void>` | `controller/risk/SensitiveWordController.java:279` |

### 1.2 内部业务方法：服务类（37 个类 / 522 个方法，按类列完整清单）

判定口径：按真实方法体分类「真实逻辑 / 固定桩 / TODO / 空实现」；`固定桩` 指 `return null/false/0/List.of()/Map.of()/Collections.emptyXxx()/""` 等自动生成桩。

#### `service/audit/AbnormalLoginDetectionService.java`（10 个方法；{'真实逻辑': 10}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `isLoginAllowed` | String username, String ipAddress | `boolean` | `{ if (isIPBlacklisted(ipAddress)) { log.warn("Login blocked - IP is blacklisted: {}", ipAddress); return false; } String key = username + ":" + ipAddress; Integer failCount = loginFailCount.get(key);  …` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:26` |
| `recordLoginSuccess` | String username, String ipAddress | `void` | `{ String key = username + ":" + ipAddress; loginFailCount.remove(key); lastFailTime.remove(key); log.info("Login success recorded for: {}", key); }` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:49` |
| `recordLoginFailure` | String username, String ipAddress | `void` | `{ String key = username + ":" + ipAddress; loginFailCount.merge(key, 1, Integer::sum); lastFailTime.put(key, System.currentTimeMillis()); Integer failCount = loginFailCount.get(key); log.warn("Login f …` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:56` |
| `addToIPBlacklist` | String ipAddress, String reason | `void` | `{ ipBlacklist.put(ipAddress, true); blacklistTime.put(ipAddress, LocalDateTime.now()); log.warn("IP added to blacklist: {}, reason: {}", ipAddress, reason); }` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:69` |
| `removeFromIPBlacklist` | String ipAddress | `void` | `{ ipBlacklist.remove(ipAddress); blacklistTime.remove(ipAddress); log.info("IP removed from blacklist: {}", ipAddress); }` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:75` |
| `isIPBlacklisted` | String ipAddress | `boolean` | `{ Boolean blacklisted = ipBlacklist.get(ipAddress); if (blacklisted != null && blacklisted) { LocalDateTime blacklistedAt = blacklistTime.get(ipAddress); if (blacklistedAt != null) { long blacklistAge …` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:81` |
| `getLoginStats` | String username, String ipAddress | `Map<String, Object>` | `{ Map<String, Object> stats = new ConcurrentHashMap<>(); String key = username + ":" + ipAddress; stats.put("key", key); stats.put("failCount", loginFailCount.getOrDefault(key, 0)); stats.put("isBlack …` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:97` |
| `clearLoginFailCount` | String username, String ipAddress | `void` | `{ String key = username + ":" + ipAddress; loginFailCount.remove(key); lastFailTime.remove(key); log.info("Login fail count cleared for: {}", key); }` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:106` |
| `isAbnormalLogin` | Integer userId, String currentIp | `boolean` | `{ String lastIp = userLastLoginIp.get(userId); if (lastIp != null && !lastIp.equals(currentIp)) { log.warn("Abnormal login detected - user {} logged in from different IP: {} (was: {})", userId, curren …` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:113` |
| `recordLoginLocation` | Integer userId, String ipAddress, String location | `void` | `{ userLastLoginIp.put(userId, ipAddress); userLoginHistory.computeIfAbsent(userId, k -> new java.util.ArrayList<>()).add(ipAddress); log.info("Login location recorded - user {} from {} at {}", userId, …` | 真实逻辑 | `service/audit/AbnormalLoginDetectionService.java:122` |

#### `service/audit/IpLocationService.java`（3 个方法；{'真实逻辑': 2, 'TODO': 1}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `parseIpLocation` | String ipAddress | `String` | `{ if (ipAddress == null \|\| ipAddress.isEmpty()) { return "未知"; } // 本地地址 if ("127.0.0.1".equals(ipAddress) \|\| "0:0:0:0:0:0:0:1".equals(ipAddress)) { return "本地地址"; } try { // 调用第三方 IP 库 API（这里简化实现 …` | 真实逻辑 | `service/audit/IpLocationService.java:19` |
| `getIpLocationFromApi` | String ipAddress | `String` | `{ // TODO: 实际实现应调用淘宝 IP 库或其他第三方服务 // 示例：http://ip.taobao.com/outGetIpInfo?ip={ip}&accessKey=alibaba-inc // 这里返回模拟数据 return "中国"; }` | TODO | `service/audit/IpLocationService.java:40` |
| `batchParseLocation` | String[] ipAddresses | `Map<String, String>` | `{ Map<String, String> result = new HashMap<>(); for (String ip : ipAddresses) { result.put(ip, parseIpLocation(ip)); } return result; }` | 真实逻辑 | `service/audit/IpLocationService.java:51` |

#### `service/audit/MemoryRateLimiterService.java`（11 个方法；{'真实逻辑': 11}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `tryAcquire` | String key | `boolean` | `{ return tryAcquire(key, 1); }` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:17` |
| `tryAcquire` | String key, int permits | `boolean` | `{ RateLimiter rateLimiter = rateLimiters.computeIfAbsent(key, k -> { RateLimitConfig config = configs.getOrDefault(k, new RateLimitConfig(100.0, 1)); return RateLimiter.create(config.getQps(), config. …` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:21` |
| `tryAcquire` | String key, int permits, long timeout, TimeUnit unit | `boolean` | `{ RateLimiter rateLimiter = rateLimiters.computeIfAbsent(key, k -> { RateLimitConfig config = configs.getOrDefault(k, new RateLimitConfig(100.0, 1)); return RateLimiter.create(config.getQps(), config. …` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:34` |
| `setRateLimit` | String key, double permitsPerSecond | `void` | `{ log.info("Setting rate limit for key: {}, permitsPerSecond: {}", key, permitsPerSecond); configs.put(key, new RateLimitConfig(permitsPerSecond, 1)); RateLimiter rateLimiter = rateLimiters.get(key);  …` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:47` |
| `setRateLimit` | String key, double permitsPerSecond, long warmupPeriod, TimeUnit unit | `void` | `{ log.info("Setting rate limit for key: {}, permitsPerSecond: {}, warmupPeriod: {} {}", key, permitsPerSecond, warmupPeriod, unit); int warmupSeconds = (int) unit.toSeconds(warmupPeriod); configs.put( …` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:58` |
| `removeRateLimit` | String key | `void` | `{ log.info("Removing rate limit for key: {}", key); rateLimiters.remove(key); configs.remove(key); }` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:66` |
| `getRate` | String key | `double` | `{ RateLimiter rateLimiter = rateLimiters.get(key); return rateLimiter != null ? rateLimiter.getRate() : 0.0; }` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:72` |
| `getStats` | String key | `Map<String, Object>` | `{ Map<String, Object> stats = new ConcurrentHashMap<>(); stats.put("key", key); stats.put("rate", getRate(key)); RateLimitConfig config = configs.get(key); if (config != null) { stats.put("qps", confi …` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:77` |
| `clearAll` | 无 | `void` | `{ log.info("Clearing all rate limiters"); rateLimiters.clear(); configs.clear(); }` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:89` |
| `getQps` | 无 | `double` | `{ return qps; }` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:104` |
| `getWarmupPeriod` | 无 | `int` | `{ return warmupPeriod; }` | 真实逻辑 | `service/audit/MemoryRateLimiterService.java:108` |

#### `service/audit/RateLimitService.java`（8 个方法；{'真实逻辑': 8}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `allowRequest` | String key | `boolean` | `{ return allowRequest(key, DEFAULT_LIMIT); }` | 真实逻辑 | `service/audit/RateLimitService.java:19` |
| `allowRequest` | String key, int limit | `boolean` | `{ long currentTime = System.currentTimeMillis(); Long lastReset = lastResetTime.get(key); if (lastReset == null \|\| currentTime - lastReset > RESET_INTERVAL_MS) { requestCounts.put(key, new AtomicLon …` | 真实逻辑 | `service/audit/RateLimitService.java:23` |
| `getCurrentCount` | String key | `long` | `{ AtomicLong count = requestCounts.get(key); return count != null ? count.get() : 0; }` | 真实逻辑 | `service/audit/RateLimitService.java:47` |
| `resetCount` | String key | `void` | `{ requestCounts.remove(key); lastResetTime.remove(key); log.info("Rate limit count reset for key: {}", key); }` | 真实逻辑 | `service/audit/RateLimitService.java:52` |
| `resetAllCounts` | 无 | `void` | `{ requestCounts.clear(); lastResetTime.clear(); log.info("All rate limit counts reset"); }` | 真实逻辑 | `service/audit/RateLimitService.java:58` |
| `getStats` | String key | `Map<String, Object>` | `{ Map<String, Object> stats = new ConcurrentHashMap<>(); stats.put("key", key); stats.put("currentCount", getCurrentCount(key)); stats.put("limit", DEFAULT_LIMIT); stats.put("lastResetTime", lastReset …` | 真实逻辑 | `service/audit/RateLimitService.java:64` |
| `setLimit` | String key, int limit | `void` | `{ log.info("Rate limit set for key: {}, limit: {}", key, limit); }` | 真实逻辑 | `service/audit/RateLimitService.java:73` |
| `removeLimit` | String key | `void` | `{ log.info("Rate limit removed for key: {}", key); }` | 真实逻辑 | `service/audit/RateLimitService.java:77` |

#### `service/audit/impl/ApiAuditServiceImpl.java`（1 个方法；{'TODO': 1}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `logApiAccess` | String accessKey, String apiPath, String method, Integer statusCode, Long responseTime, String ipAddress | `void` | `{ // TODO }` | TODO | `service/audit/impl/ApiAuditServiceImpl.java:8` |

#### `service/audit/impl/AuditApiLogServiceImpl.java`（6 个方法；{'固定桩': 5, 'TODO': 1}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `pageQuery` | AuditApiLogQuery query | `List<AuditApiLogDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditApiLogServiceImpl.java:16` |
| `countQuery` | AuditApiLogQuery query | `Long` | `{ return 0L; }` | 固定桩 | `service/audit/impl/AuditApiLogServiceImpl.java:21` |
| `getStats` | AuditApiLogQuery query | `AuditApiStatsDTO` | `{ return null; }` | 固定桩 | `service/audit/impl/AuditApiLogServiceImpl.java:26` |
| `exportList` | AuditApiLogQuery query | `List<AuditApiLogDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditApiLogServiceImpl.java:31` |
| `logApi` | AuditApiLog log | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditApiLogServiceImpl.java:36` |
| `checkRateLimit` | String key, int limit, int window | `boolean` | `{ return false; }` | 固定桩 | `service/audit/impl/AuditApiLogServiceImpl.java:41` |

#### `service/audit/impl/AuditIpBlacklistServiceImpl.java`（7 个方法；{'固定桩': 3, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `pageQuery` | AuditIpBlacklistQuery query | `List<AuditIpBlacklistDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditIpBlacklistServiceImpl.java:17` |
| `countQuery` | AuditIpBlacklistQuery query | `Long` | `{ return 0L; }` | 固定桩 | `service/audit/impl/AuditIpBlacklistServiceImpl.java:22` |
| `addToBlacklist` | AuditIpBlacklist blacklist | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditIpBlacklistServiceImpl.java:27` |
| `removeFromBlacklist` | Long id | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditIpBlacklistServiceImpl.java:32` |
| `isBlacklisted` | String ipAddress | `boolean` | `{ return false; }` | 固定桩 | `service/audit/impl/AuditIpBlacklistServiceImpl.java:37` |
| `updateBlacklist` | AuditIpBlacklist blacklist | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditIpBlacklistServiceImpl.java:42` |
| `toggleBlacklist` | Long id, Boolean enabled | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditIpBlacklistServiceImpl.java:47` |

#### `service/audit/impl/AuditLoginLogServiceImpl.java`（6 个方法；{'固定桩': 5, 'TODO': 1}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `pageQuery` | AuditLoginLogQuery query | `List<AuditLoginLogDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditLoginLogServiceImpl.java:16` |
| `countQuery` | AuditLoginLogQuery query | `Long` | `{ return 0L; }` | 固定桩 | `service/audit/impl/AuditLoginLogServiceImpl.java:21` |
| `getStats` | AuditLoginLogQuery query | `AuditLoginStatsDTO` | `{ return null; }` | 固定桩 | `service/audit/impl/AuditLoginLogServiceImpl.java:26` |
| `exportList` | AuditLoginLogQuery query | `List<AuditLoginLogDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditLoginLogServiceImpl.java:31` |
| `logLogin` | AuditLoginLog log | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditLoginLogServiceImpl.java:36` |
| `detectAbnormalLocation` | Integer userId, String currentIp | `boolean` | `{ return false; }` | 固定桩 | `service/audit/impl/AuditLoginLogServiceImpl.java:41` |

#### `service/audit/impl/AuditOperationLogServiceImpl.java`（5 个方法；{'固定桩': 4, 'TODO': 1}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `pageQuery` | AuditOperationLogQuery query | `List<AuditOperationLogDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditOperationLogServiceImpl.java:16` |
| `countQuery` | AuditOperationLogQuery query | `Long` | `{ return 0L; }` | 固定桩 | `service/audit/impl/AuditOperationLogServiceImpl.java:21` |
| `getStats` | AuditOperationLogQuery query | `AuditOperationLogStatsDTO` | `{ return null; }` | 固定桩 | `service/audit/impl/AuditOperationLogServiceImpl.java:26` |
| `exportList` | AuditOperationLogQuery query | `List<AuditOperationLogDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditOperationLogServiceImpl.java:31` |
| `logOperation` | AuditOperationLog log | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditOperationLogServiceImpl.java:36` |

#### `service/audit/impl/AuditRateLimitConfigServiceImpl.java`（7 个方法；{'固定桩': 3, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `pageQuery` | AuditRateLimitConfigQuery query | `List<AuditRateLimitConfigDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditRateLimitConfigServiceImpl.java:16` |
| `countQuery` | AuditRateLimitConfigQuery query | `Long` | `{ return 0L; }` | 固定桩 | `service/audit/impl/AuditRateLimitConfigServiceImpl.java:21` |
| `createConfig` | AuditRateLimitConfig config | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditRateLimitConfigServiceImpl.java:26` |
| `updateConfig` | AuditRateLimitConfig config | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditRateLimitConfigServiceImpl.java:31` |
| `deleteConfig` | Long id | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditRateLimitConfigServiceImpl.java:36` |
| `toggleConfig` | Long id, Boolean enabled | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditRateLimitConfigServiceImpl.java:41` |
| `getEnabledConfigs` | 无 | `List<AuditRateLimitConfig>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditRateLimitConfigServiceImpl.java:46` |

#### `service/audit/impl/AuditSecurityAlertServiceImpl.java`（7 个方法；{'固定桩': 3, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `pageQuery` | AuditAlertQuery query | `List<AuditSecurityAlertDTO>` | `{ return List.of(); }` | 固定桩 | `service/audit/impl/AuditSecurityAlertServiceImpl.java:16` |
| `countQuery` | AuditAlertQuery query | `Long` | `{ return 0L; }` | 固定桩 | `service/audit/impl/AuditSecurityAlertServiceImpl.java:21` |
| `getStats` | AuditAlertQuery query | `AuditAlertStatsDTO` | `{ return null; }` | 固定桩 | `service/audit/impl/AuditSecurityAlertServiceImpl.java:26` |
| `createAlert` | AuditSecurityAlert alert | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditSecurityAlertServiceImpl.java:31` |
| `handleAlert` | Long id, Integer handlerId, String handlerName, String handleResult | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditSecurityAlertServiceImpl.java:36` |
| `ignoreAlert` | Long id | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditSecurityAlertServiceImpl.java:41` |
| `sendNotification` | AuditSecurityAlert alert | `void` | `{ // TODO }` | TODO | `service/audit/impl/AuditSecurityAlertServiceImpl.java:46` |

#### `service/exception/impl/ExceptionHandlerServiceImpl.java`（10 个方法；{'固定桩': 6, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `handleException` | ExceptionRecord exceptionRecord | `ExceptionHandleResult` | `{ return null; }` | 固定桩 | `service/exception/impl/ExceptionHandlerServiceImpl.java:16` |
| `handleException` | ExceptionRecord exceptionRecord, ExceptionRule rule | `ExceptionHandleResult` | `{ return null; }` | 固定桩 | `service/exception/impl/ExceptionHandlerServiceImpl.java:21` |
| `handleExceptionAsync` | ExceptionRecord exceptionRecord | `void` | `{ // TODO }` | TODO | `service/exception/impl/ExceptionHandlerServiceImpl.java:26` |
| `compensate` | ExceptionRecord exceptionRecord, String compensationType, java.math.BigDecimal compensationAmount | `CompensationResult` | `{ return null; }` | 固定桩 | `service/exception/impl/ExceptionHandlerServiceImpl.java:31` |
| `sendNotification` | ExceptionRecord exceptionRecord, boolean notifyUser, boolean notifyAdmin | `void` | `{ // TODO }` | TODO | `service/exception/impl/ExceptionHandlerServiceImpl.java:38` |
| `escalate` | Long exceptionId, String reason | `ExceptionRecord` | `{ return null; }` | 固定桩 | `service/exception/impl/ExceptionHandlerServiceImpl.java:45` |
| `resolve` | Long exceptionId, String solution, Long handlerId, String handlerName | `ExceptionHandleResult` | `{ return null; }` | 固定桩 | `service/exception/impl/ExceptionHandlerServiceImpl.java:50` |
| `close` | Long exceptionId, String remark, Long handlerId | `void` | `{ // TODO }` | TODO | `service/exception/impl/ExceptionHandlerServiceImpl.java:58` |
| `assign` | Long exceptionId, Long handlerId, String handlerName, String remark | `void` | `{ // TODO }` | TODO | `service/exception/impl/ExceptionHandlerServiceImpl.java:63` |
| `getProcessProgress` | Long exceptionId | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/exception/impl/ExceptionHandlerServiceImpl.java:68` |

#### `service/impl/exception/ExceptionHandlerServiceImpl.java`（10 个方法；{'固定桩': 6, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `handleException` | ExceptionRecord exceptionRecord | `ExceptionHandleResult` | `{ return null; }` | 固定桩 | `service/impl/exception/ExceptionHandlerServiceImpl.java:14` |
| `handleException` | ExceptionRecord exceptionRecord, ExceptionRule rule | `ExceptionHandleResult` | `{ return null; }` | 固定桩 | `service/impl/exception/ExceptionHandlerServiceImpl.java:19` |
| `handleExceptionAsync` | ExceptionRecord exceptionRecord | `void` | `{ // TODO: implement }` | TODO | `service/impl/exception/ExceptionHandlerServiceImpl.java:24` |
| `compensate` | ExceptionRecord exceptionRecord, String compensationType, java.math.BigDecimal compensationAmount | `CompensationResult` | `{ return null; }` | 固定桩 | `service/impl/exception/ExceptionHandlerServiceImpl.java:29` |
| `sendNotification` | ExceptionRecord exceptionRecord, boolean notifyUser, boolean notifyAdmin | `void` | `{ // TODO: implement }` | TODO | `service/impl/exception/ExceptionHandlerServiceImpl.java:34` |
| `escalate` | Long exceptionId, String reason | `ExceptionRecord` | `{ return null; }` | 固定桩 | `service/impl/exception/ExceptionHandlerServiceImpl.java:39` |
| `resolve` | Long exceptionId, String solution, Long handlerId, String handlerName | `ExceptionHandleResult` | `{ return null; }` | 固定桩 | `service/impl/exception/ExceptionHandlerServiceImpl.java:44` |
| `close` | Long exceptionId, String remark, Long handlerId | `void` | `{ // TODO: implement }` | TODO | `service/impl/exception/ExceptionHandlerServiceImpl.java:49` |
| `assign` | Long exceptionId, Long handlerId, String handlerName, String remark | `void` | `{ // TODO: implement }` | TODO | `service/impl/exception/ExceptionHandlerServiceImpl.java:54` |
| `getProcessProgress` | Long exceptionId | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/impl/exception/ExceptionHandlerServiceImpl.java:59` |

#### `service/risk/impl/AttackRecordServiceImpl.java`（16 个方法；{'固定桩': 12, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | AttackRecordRequest request | `AttackRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:15` |
| `update` | AttackRecordRequest request | `AttackRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:20` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/AttackRecordServiceImpl.java:25` |
| `getById` | Long id | `AttackRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:30` |
| `getPage` | AttackRecordRequest request | `PageResult<AttackRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:35` |
| `getAll` | 无 | `List<AttackRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:40` |
| `getByType` | String attackType | `List<AttackRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:45` |
| `getByIp` | String ip | `List<AttackRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:50` |
| `getByStatus` | String status | `List<AttackRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:55` |
| `blockIp` | String ip, String reason | `void` | `{ // TODO }` | TODO | `service/risk/impl/AttackRecordServiceImpl.java:60` |
| `unblockIp` | String ip | `void` | `{ // TODO }` | TODO | `service/risk/impl/AttackRecordServiceImpl.java:65` |
| `countByType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:70` |
| `countTotal` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:75` |
| `getList` | Integer page, Integer size, String attackType, String interceptStatus, String riskLevel, String startTime, String endTime | `PageResult<AttackRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:80` |
| `getDetail` | Long id | `AttackRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/AttackRecordServiceImpl.java:85` |
| `blockIp` | String ip, Integer blockDuration, String reason | `void` | `{ // TODO }` | TODO | `service/risk/impl/AttackRecordServiceImpl.java:90` |

#### `service/risk/impl/BrushOrderDetectionServiceImpl.java`（24 个方法；{'固定桩': 17, 'TODO': 7}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | BrushOrderDetectionRequest.CreateRequest request | `RiskBrushOrderDetection` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:16` |
| `update` | BrushOrderDetectionRequest.UpdateRequest request | `RiskBrushOrderDetection` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:21` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/BrushOrderDetectionServiceImpl.java:26` |
| `batchAudit` | BrushOrderDetectionRequest.BatchAuditRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/BrushOrderDetectionServiceImpl.java:31` |
| `getById` | Long id | `RiskBrushOrderDetection` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:36` |
| `getPage` | BrushOrderDetectionRequest request | `Page<RiskBrushOrderDetection>` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:41` |
| `getPendingDetections` | 无 | `List<RiskBrushOrderDetection>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:46` |
| `getHighRiskDetections` | 无 | `List<RiskBrushOrderDetection>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:51` |
| `getByIpAddress` | String ipAddress | `List<RiskBrushOrderDetection>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:56` |
| `getByDeviceId` | String deviceId | `List<RiskBrushOrderDetection>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:61` |
| `getByUserId` | Integer userId | `List<RiskBrushOrderDetection>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:66` |
| `getByConfidenceScore` | BigDecimal confidenceScore | `List<RiskBrushOrderDetection>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:71` |
| `countByDetectionType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:76` |
| `countByStatus` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:81` |
| `confirmBrushOrder` | Long id, Integer handlerId, String handleOpinion | `void` | `{ // TODO }` | TODO | `service/risk/impl/BrushOrderDetectionServiceImpl.java:86` |
| `markAsFalsePositive` | Long id, Integer handlerId, String handleOpinion | `void` | `{ // TODO }` | TODO | `service/risk/impl/BrushOrderDetectionServiceImpl.java:91` |
| `ignoreDetection` | Long id, Integer handlerId, String handleOpinion | `void` | `{ // TODO }` | TODO | `service/risk/impl/BrushOrderDetectionServiceImpl.java:96` |
| `detectIpRisk` | String ipAddress, Integer userId, String deviceId, String orderId | `BigDecimal` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:101` |
| `detectDeviceRisk` | String deviceId, Integer userId, String orderId | `BigDecimal` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:106` |
| `detectFrequencyRisk` | Integer userId, String orderId | `BigDecimal` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:111` |
| `calculateRiskScore` | Integer userId | `BigDecimal` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:116` |
| `assessRiskLevel` | BigDecimal riskScore | `String` | `{ return null; }` | 固定桩 | `service/risk/impl/BrushOrderDetectionServiceImpl.java:121` |
| `blacklistUser` | Integer userId, String reason | `void` | `{ // TODO }` | TODO | `service/risk/impl/BrushOrderDetectionServiceImpl.java:126` |
| `removeFromBlacklist` | Integer userId | `void` | `{ // TODO }` | TODO | `service/risk/impl/BrushOrderDetectionServiceImpl.java:131` |

#### `service/risk/impl/DataAccessLogServiceImpl.java`（10 个方法；{'TODO': 3, '固定桩': 7}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `createAccessLog` | DataAccessLog log | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAccessLogServiceImpl.java:16` |
| `getPage` | DataAccessLogRequest request | `PageResult<DataAccessLog>` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAccessLogServiceImpl.java:21` |
| `getById` | Long id | `DataAccessLog` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAccessLogServiceImpl.java:26` |
| `markAsCompliant` | Long id, Long operatorId | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAccessLogServiceImpl.java:31` |
| `markAsNonCompliant` | Long id, String reason, Long operatorId | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAccessLogServiceImpl.java:36` |
| `countAccess` | Long userId, String dataType, LocalDateTime startTime, LocalDateTime endTime | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/DataAccessLogServiceImpl.java:41` |
| `getAbnormalAccessList` | Integer limit | `List<DataAccessLog>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/DataAccessLogServiceImpl.java:46` |
| `getList` | Integer page, Integer size, Long userId, String accessType, String tableName, String startTime, String endTime, String ipAddress | `PageResult<DataAccessLog>` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAccessLogServiceImpl.java:51` |
| `getDetail` | Long id | `DataAccessLog` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAccessLogServiceImpl.java:56` |
| `getStatistics` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/DataAccessLogServiceImpl.java:61` |

#### `service/risk/impl/DataAnomalyServiceImpl.java`（16 个方法；{'TODO': 8, '固定桩': 8}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `createAnomaly` | DataAnomaly anomaly | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:16` |
| `getPage` | DataAnomalyRequest request | `PageResult<DataAnomaly>` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:21` |
| `getById` | Long id | `DataAnomaly` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:26` |
| `handleAnomaly` | Long id, String handleStatus, String handleDescription, Long handlerId | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:31` |
| `ignoreAnomaly` | Long id, Long handlerId | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:36` |
| `getPendingAnomalies` | Integer limit | `List<DataAnomaly>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:41` |
| `countAnomalies` | String anomalyType, String handleStatus | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:46` |
| `getList` | Integer page, Integer size, String anomalyType, String handleStatus, String riskLevel, String startTime, String endTime | `PageResult<DataAnomaly>` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:51` |
| `getDetail` | Long id | `DataAnomaly` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:56` |
| `handleAnomaly` | Long id, String handleType, String handleRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:61` |
| `applyDataExport` | DataExportRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:66` |
| `getExportList` | Integer page, Integer size, Long applicantId, String approvalStatus, String startTime, String endTime | `PageResult<Map<String, Object>>` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:71` |
| `approveDataExport` | Long exportId, String approvalResult, String approvalRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:76` |
| `getComplianceList` | Integer page, Integer size, String checkType, String complianceStatus, String startTime, String endTime | `PageResult<Map<String, Object>>` | `{ return null; }` | 固定桩 | `service/risk/impl/DataAnomalyServiceImpl.java:81` |
| `executeComplianceCheck` | String checkType, String checkScope | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:86` |
| `batchHandleAnomaly` | List<Long> ids, String handleType, String handleRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/DataAnomalyServiceImpl.java:91` |

#### `service/risk/impl/ImageAuditServiceImpl.java`（24 个方法；{'固定桩': 20, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | ImageAuditRequest.CreateRequest request | `RiskImageAudit` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:14` |
| `update` | ImageAuditRequest.UpdateRequest request | `RiskImageAudit` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:19` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/ImageAuditServiceImpl.java:24` |
| `batchOperation` | ImageAuditRequest.BatchOperationRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/ImageAuditServiceImpl.java:29` |
| `getById` | Long id | `RiskImageAudit` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:34` |
| `getPage` | ImageAuditRequest request | `Page<RiskImageAudit>` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:39` |
| `getAll` | 无 | `List<RiskImageAudit>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:44` |
| `getByAuditResult` | String auditResult | `List<RiskImageAudit>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:49` |
| `getByStatus` | String status | `List<RiskImageAudit>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:54` |
| `getByImageType` | String imageType | `List<RiskImageAudit>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:59` |
| `getByEntity` | String imageType, Integer entityId | `List<RiskImageAudit>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:64` |
| `getByImageUrl` | String imageUrl | `RiskImageAudit` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:69` |
| `getPending` | 无 | `List<RiskImageAudit>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:74` |
| `getNeedsManualReview` | 无 | `List<RiskImageAudit>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:79` |
| `manualReview` | ImageAuditRequest.ManualReviewRequest request | `RiskImageAudit` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:84` |
| `addToBlacklist` | ImageAuditRequest.AddToBlacklistRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/ImageAuditServiceImpl.java:89` |
| `removeFromBlacklist` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/ImageAuditServiceImpl.java:94` |
| `isBlacklisted` | String imageUrl | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:99` |
| `countByAuditResult` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:104` |
| `countByStatus` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:109` |
| `countByImageType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:114` |
| `countBlacklisted` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:119` |
| `countTotal` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:124` |
| `simulateAiAudit` | Long id | `RiskImageAudit` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageAuditServiceImpl.java:129` |

#### `service/risk/impl/ImageBlacklistServiceImpl.java`（19 个方法；{'固定桩': 16, 'TODO': 3}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | ImageBlacklistRequest.CreateRequest request | `RiskImageBlacklist` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:14` |
| `update` | ImageBlacklistRequest.UpdateRequest request | `RiskImageBlacklist` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:19` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/ImageBlacklistServiceImpl.java:24` |
| `batchOperation` | ImageBlacklistRequest.BatchOperationRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/ImageBlacklistServiceImpl.java:29` |
| `getById` | Long id | `RiskImageBlacklist` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:34` |
| `getPage` | ImageBlacklistRequest request | `Page<RiskImageBlacklist>` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:39` |
| `getAll` | 无 | `List<RiskImageBlacklist>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:44` |
| `getByBlacklistType` | String blacklistType | `List<RiskImageBlacklist>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:49` |
| `getByStatus` | String status | `List<RiskImageBlacklist>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:54` |
| `getByEntity` | String entityType, Integer entityId | `List<RiskImageBlacklist>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:59` |
| `getByImageHash` | String imageHash | `RiskImageBlacklist` | `{ return null; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:64` |
| `getActive` | 无 | `List<RiskImageBlacklist>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:69` |
| `isInBlacklist` | String imageHash | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:74` |
| `countByBlacklistType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:79` |
| `countByStatus` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:84` |
| `countByEntityType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:89` |
| `countActive` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:94` |
| `countTotal` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/ImageBlacklistServiceImpl.java:99` |
| `expireOverdueBlacklist` | 无 | `void` | `{ // TODO }` | TODO | `service/risk/impl/ImageBlacklistServiceImpl.java:104` |

#### `service/risk/impl/LoginLogServiceImpl.java`（12 个方法；{'固定桩': 12}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | LoginRecordRequest request | `LoginLog` | `{ return null; }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:15` |
| `getById` | Long id | `LoginLog` | `{ return null; }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:20` |
| `getPage` | LoginRecordRequest request | `PageResult<LoginLog>` | `{ return null; }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:25` |
| `getAll` | 无 | `List<LoginLog>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:30` |
| `getByUserId` | Long userId | `List<LoginLog>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:35` |
| `getByIp` | String ip | `List<LoginLog>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:40` |
| `getFailedLogins` | 无 | `List<LoginLog>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:45` |
| `countByStatus` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:50` |
| `countTotal` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:55` |
| `countFailed` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:60` |
| `getList` | Integer page, Integer size, Long userId, String username, String loginStatus, String startTime, String endTime, String ipAddress | `PageResult<LoginLog>` | `{ return null; }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:65` |
| `getAbnormalList` | Integer page, Integer size, String abnormalType, String startTime, String endTime | `PageResult<LoginLog>` | `{ return null; }` | 固定桩 | `service/risk/impl/LoginLogServiceImpl.java:70` |

#### `service/risk/impl/MerchantQualificationServiceImpl.java`（20 个方法；{'TODO': 9, '固定桩': 11}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `createQualification` | MerchantQualification qualification | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:16` |
| `updateQualification` | MerchantQualification qualification | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:21` |
| `deleteQualification` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:26` |
| `getPage` | QualificationAuditDTO request | `PageResult<MerchantQualification>` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:31` |
| `getById` | Long id | `MerchantQualification` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:36` |
| `auditQualification` | QualificationAuditRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:41` |
| `auditQualification` | Long id, String auditResult, String auditOpinion, Long auditorId | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:46` |
| `getPendingQualifications` | Integer limit | `List<MerchantQualification>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:51` |
| `getExpiringQualifications` | LocalDate startDate, LocalDate endDate | `List<MerchantQualification>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:56` |
| `getStatistics` | 无 | `QualificationStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:61` |
| `getAuditList` | Integer page, Integer size, String qualificationType, String auditStatus, Long merchantId, String startTime, String endTime | `PageResult<MerchantQualification>` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:66` |
| `getDetail` | Long id | `MerchantQualification` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:71` |
| `getExpiringList` | Integer page, Integer size, Integer days | `PageResult<MerchantQualification>` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:76` |
| `getExpiredList` | Integer page, Integer size, Long merchantId | `PageResult<MerchantQualification>` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:81` |
| `getFakeList` | Integer page, Integer size, Long merchantId, String startTime, String endTime | `PageResult<MerchantQualification>` | `{ return null; }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:86` |
| `markFakeQualification` | Long id, String reason, String remark | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:91` |
| `cancelFakeQualification` | Long id, String reason | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:96` |
| `getStatistics` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/MerchantQualificationServiceImpl.java:101` |
| `batchAuditQualification` | List<Long> ids, String auditResult, String auditRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:106` |
| `sendExpireNotice` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/MerchantQualificationServiceImpl.java:111` |

#### `service/risk/impl/PriceBaselineServiceImpl.java`（20 个方法；{'固定桩': 16, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | PriceBaselineRequest.CreateRequest request | `RiskPriceBaseline` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:16` |
| `update` | PriceBaselineRequest.UpdateRequest request | `RiskPriceBaseline` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:21` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/PriceBaselineServiceImpl.java:26` |
| `batchImport` | PriceBaselineRequest.BatchImportRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/PriceBaselineServiceImpl.java:31` |
| `batchOperation` | PriceBaselineRequest.BatchOperationRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/PriceBaselineServiceImpl.java:36` |
| `getById` | Long id | `RiskPriceBaseline` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:41` |
| `getPage` | PriceBaselineRequest request | `Page<RiskPriceBaseline>` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:46` |
| `getByProductType` | String productType, String baselineType | `RiskPriceBaseline` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:51` |
| `getByCategoryId` | Integer categoryId | `RiskPriceBaseline` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:56` |
| `getAllEnabled` | 无 | `List<RiskPriceBaseline>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:61` |
| `getByProductType` | String productType | `List<RiskPriceBaseline>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:66` |
| `searchByKeyword` | String keyword | `List<RiskPriceBaseline>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:71` |
| `countByProductType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:76` |
| `countByStatus` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:81` |
| `countByBaselineType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:86` |
| `countByDataSource` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:91` |
| `getPriceRange` | String productType | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:96` |
| `toggleStatus` | Long id, boolean enabled | `void` | `{ // TODO }` | TODO | `service/risk/impl/PriceBaselineServiceImpl.java:101` |
| `checkPriceAbnormal` | String productType, BigDecimal price | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:106` |
| `getBaselinePrice` | String productType | `BigDecimal` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceBaselineServiceImpl.java:111` |

#### `service/risk/impl/PriceMonitorServiceImpl.java`（25 个方法；{'固定桩': 23, 'TODO': 2}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getById` | Long id | `RiskPriceMonitor` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:16` |
| `getPage` | PriceMonitorRequest request | `Page<RiskPriceMonitor>` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:21` |
| `getByProductId` | Integer productId | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:26` |
| `getByMerchantId` | Integer merchantId | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:31` |
| `getPendingRecords` | 无 | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:36` |
| `getAutoBlockedRecords` | 无 | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:41` |
| `getCriticalRecords` | 无 | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:46` |
| `handleRecord` | PriceMonitorRequest.HandleRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/PriceMonitorServiceImpl.java:51` |
| `batchOperation` | PriceMonitorRequest.BatchOperationRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/PriceMonitorServiceImpl.java:56` |
| `detectPrice` | Integer productId, Integer merchantId, String productName, BigDecimal price, String productType | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:61` |
| `isTooLowPrice` | BigDecimal price, BigDecimal baselinePrice, BigDecimal threshold | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:70` |
| `isTooHighPrice` | BigDecimal price, BigDecimal baselinePrice, BigDecimal threshold | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:75` |
| `isFlashSale` | BigDecimal price, String productType | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:80` |
| `autoBlock` | RiskPriceMonitor monitor | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:85` |
| `createMonitorRecord` | Integer productId, Integer merchantId, String productName, BigDecimal currentPrice, BigDecimal baselinePrice, String abnormalType, String abnormalLevel, String triggerRule | `RiskPriceMonitor` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:90` |
| `countByAbnormalLevel` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:102` |
| `countByAbnormalType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:107` |
| `countByStatus` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:112` |
| `countByMerchant` | Integer days | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:117` |
| `getTopDeviationRecords` | Integer limit | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:122` |
| `getFlashSaleRecords` | 无 | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:127` |
| `getPriceFraudRecords` | 无 | `List<RiskPriceMonitor>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:132` |
| `countTodayRecords` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:137` |
| `countTodayBlocked` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:142` |
| `calculatePriceDeviation` | BigDecimal currentPrice, BigDecimal baselinePrice | `BigDecimal` | `{ return null; }` | 固定桩 | `service/risk/impl/PriceMonitorServiceImpl.java:147` |

#### `service/risk/impl/RiskContentServiceImpl.java`（26 个方法；{'固定桩': 24, '空实现': 2}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `auditContent` | String contentType, Integer contentId, String contentText, String contentImages | `ContentAuditDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:20` |
| `auditText` | String text | `ContentAuditDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:22` |
| `auditImage` | String imageUrl | `ContentAuditDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:23` |
| `detectSensitiveWords` | String text | `List<String>` | `{ return java.util.Collections.emptyList(); }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:24` |
| `addSensitiveWord` | String word, String category, Integer severity | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:25` |
| `batchAddSensitiveWords` | List<String> words | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:26` |
| `deleteSensitiveWord` | Integer id | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:27` |
| `getSensitiveWords` | Page<?> page, String keyword, String category | `Page<?>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:28` |
| `handleContentReport` | ContentReportDTO reportDTO | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:29` |
| `auditContentManual` | Integer contentId, Integer auditorId, String status, String rejectReason | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:30` |
| `getPendingAudits` | Page<RiskContentAudit> page, String contentType | `Page<RiskContentAudit>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:31` |
| `getAuditStatistics` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `com.petshop.dto.risk.ContentStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:32` |
| `countByContentType` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `java.util.Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:33` |
| `countByAuditStatus` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `java.util.Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:34` |
| `getAuditLogs` | Page<RiskContentAudit> page, Integer contentId | `Page<RiskContentAudit>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:35` |
| `batchAuditContents` | List<Integer> ids, Integer auditorId, String status, String rejectReason | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:36` |
| `resetSensitiveWordCounts` | 无 | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:37` |
| `exportSensitiveWords` | 无 | `String` | `{ return ""; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:38` |
| `importSensitiveWords` | String csvContent | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:39` |
| `getAuditList` | Integer page, Integer size, String contentType, String auditStatus, String startTime, String endTime, String keyword | `PageResult<RiskContent>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:40` |
| `getAuditDetail` | Long id | `RiskContent` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:41` |
| `auditContent` | Object request | `void` | `{ }` | 空实现 | `service/risk/impl/RiskContentServiceImpl.java:42` |
| `getReportList` | Integer page, Integer size, String reportType, String handleStatus, String startTime, String endTime | `PageResult<RiskContent>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:43` |
| `handleReport` | Long reportId, String handleType, String handleRemark | `void` | `{ }` | 空实现 | `service/risk/impl/RiskContentServiceImpl.java:44` |
| `getAuditLogList` | Integer page, Integer size, String operator, String operationType, String startTime, String endTime | `PageResult<Map<String, Object>>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:45` |
| `getStatistics` | String startTime, String endTime | `Map<String, Object>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskContentServiceImpl.java:46` |

#### `service/risk/impl/RiskDashboardServiceImpl.java`（21 个方法；{'固定桩': 21}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getDashboardStats` | 无 | `RiskDashboardStatsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:16` |
| `getRiskTrend` | LocalDateTime startTime, LocalDateTime endTime, String type | `List<RiskTrendDTO>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:21` |
| `getRiskDistribution` | 无 | `Map<String, Integer>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:26` |
| `getRiskTypeStats` | 无 | `Map<String, Integer>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:31` |
| `getHighRiskEvents` | RiskQueryRequest request | `PageResult<Object>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:36` |
| `getRealTimeWarnings` | 无 | `List<Object>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:41` |
| `getRuleExecutionStats` | 无 | `Map<String, Integer>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:46` |
| `getOverview` | String dimension | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:51` |
| `getRiskTrend` | String startTime, String endTime, String timeGranularity, String riskType | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:56` |
| `getRiskDistribution` | String dimension, String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:61` |
| `getPendingRiskList` | Integer limit, String riskType | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:66` |
| `getTransactionStats` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:71` |
| `getContentStats` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:76` |
| `getQualificationStats` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:81` |
| `getDataStats` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:86` |
| `getSecurityStats` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:91` |
| `getWarningStats` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:96` |
| `getLevelDistribution` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:101` |
| `getHandleEfficiency` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:106` |
| `getTopSources` | Integer limit, String startTime, String endTime | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:111` |
| `getRealtimeActivities` | Integer limit | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskDashboardServiceImpl.java:116` |

#### `service/risk/impl/RiskDataServiceImpl.java`（19 个方法；{'固定桩': 19}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `logDataAccess` | Integer userId, String entityType, Integer entityId, String action, String dataType, String ipAddress | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:19` |
| `batchLogDataAccess` | List<RiskDataAccessLog> logs | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:21` |
| `getDataAccessLogs` | Page<RiskDataAccessLog> page, Integer userId, String action, LocalDateTime startTime, LocalDateTime endTime | `Page<RiskDataAccessLog>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:22` |
| `detectDataAnomaly` | Integer userId | `DataAnomalyDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:23` |
| `recordDataAnomaly` | String anomalyType, String dataType, Integer entityId, String description, java.math.BigDecimal baselineValue, java.math.BigDecimal actualValue | `Integer` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:24` |
| `getDataAnomalies` | Page<?> page, String anomalyType, String status | `Page<?>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:25` |
| `handleDataAnomaly` | Integer id, Integer handlerId, String status | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:26` |
| `auditDataExport` | Integer userId, String dataType, int recordCount, String ipAddress | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:27` |
| `getDataExportAudits` | Page<?> page, Integer userId, LocalDateTime startTime, LocalDateTime endTime | `Page<?>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:28` |
| `checkDataCompliance` | String dataType | `com.petshop.dto.risk.DataComplianceCheckDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:29` |
| `batchCheckDataCompliance` | List<String> dataTypes | `List<com.petshop.dto.risk.DataComplianceCheckDTO>` | `{ return java.util.Collections.emptyList(); }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:30` |
| `getDataAccessStatistics` | LocalDateTime startTime, LocalDateTime endTime | `com.petshop.dto.risk.DataStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:31` |
| `countAccessByUser` | LocalDateTime startTime, LocalDateTime endTime, int limit | `List<Map<String, Object>>` | `{ return java.util.Collections.emptyList(); }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:32` |
| `countByDataType` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:33` |
| `countByAction` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:34` |
| `detectBatchOperation` | Integer userId, int threshold, int minutes | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:35` |
| `detectOffHourAccess` | Integer userId | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:36` |
| `exportDataAccessLogs` | LocalDateTime startTime, LocalDateTime endTime | `String` | `{ return ""; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:37` |
| `cleanupExpiredLogs` | int retainDays | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskDataServiceImpl.java:38` |

#### `service/risk/impl/RiskModelServiceImpl.java`（9 个方法；{'固定桩': 5, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | RiskModel model | `RiskModel` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskModelServiceImpl.java:14` |
| `update` | RiskModel model | `RiskModel` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskModelServiceImpl.java:19` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/RiskModelServiceImpl.java:24` |
| `getById` | Long id | `RiskModel` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskModelServiceImpl.java:29` |
| `getPage` | RiskRuleRequest request | `PageResult<RiskModel>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskModelServiceImpl.java:34` |
| `getAll` | 无 | `List<RiskModel>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskModelServiceImpl.java:39` |
| `trainModel` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/RiskModelServiceImpl.java:44` |
| `deployModel` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/RiskModelServiceImpl.java:49` |
| `evaluateModel` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/RiskModelServiceImpl.java:54` |

#### `service/risk/impl/RiskQualificationServiceImpl.java`（21 个方法；{'固定桩': 21}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `auditQualification` | Integer qualificationId, Integer auditorId, String status, String opinion | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:19` |
| `batchAuditQualifications` | List<Integer> ids, Integer auditorId, String status, String opinion | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:21` |
| `getPendingAudits` | Page<RiskQualificationRecord> page, String entityType | `Page<RiskQualificationRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:22` |
| `checkExpiringQualifications` | int days | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:23` |
| `createExpiryReminder` | Integer qualificationId, LocalDate expiryDate, int reminderDays | `Integer` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:24` |
| `getExpiringQualifications` | int days | `List<RiskQualificationRecord>` | `{ return java.util.Collections.emptyList(); }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:25` |
| `detectFakeQualification` | Integer qualificationId | `QualificationAuditDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:26` |
| `recordFakeQualification` | Integer qualificationId, String fakeType, String detectionMethod, String evidence | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:27` |
| `handleFakeQualification` | Integer id, Integer handlerId, String penaltyType, java.math.BigDecimal penaltyAmount | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:28` |
| `getFakeQualifications` | Page<?> page, String fakeType, String status | `Page<?>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:29` |
| `getQualificationStatistics` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `QualificationStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:30` |
| `countByEntityType` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:31` |
| `countByQualificationType` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:32` |
| `countByStatus` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:33` |
| `getAuditLogs` | Page<?> page, Integer qualificationId | `Page<?>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:34` |
| `validateQualification` | Integer qualificationId | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:35` |
| `updateQualificationStatus` | Integer qualificationId, String status | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:36` |
| `revokeQualification` | Integer qualificationId, String reason, Integer operatorId | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:37` |
| `renewQualification` | Integer qualificationId, LocalDate newExpiryDate, Integer operatorId | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:38` |
| `exportQualifications` | 无 | `String` | `{ return ""; }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:39` |
| `getFakeQualificationStatistics` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `Map<String, Object>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskQualificationServiceImpl.java:40` |

#### `service/risk/impl/RiskRuleServiceImpl.java`（18 个方法；{'固定桩': 18}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `createRule` | String ruleCode, String ruleName, String ruleType, String expression, String action, int priority, boolean enabled | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:16` |
| `updateRule` | Integer id, String ruleName, String expression, String action, int priority, boolean enabled | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:18` |
| `deleteRule` | Integer id | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:19` |
| `getRules` | Page<RiskRule> page, String ruleType, Boolean enabled | `Page<RiskRule>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:20` |
| `toggleRule` | Integer id, boolean enabled | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:21` |
| `matchRules` | Map<String, Object> context | `List<RiskRule>` | `{ return java.util.Collections.emptyList(); }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:22` |
| `executeRule` | Integer ruleId, Map<String, Object> context | `com.petshop.dto.risk.RuleExecutionResult` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:23` |
| `createModel` | String modelCode, String modelName, String modelType, String parameters, java.math.BigDecimal threshold | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:24` |
| `updateModel` | Integer id, String modelName, String parameters, java.math.BigDecimal threshold | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:25` |
| `getModels` | Page<?> page, String modelType | `Page<?>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:26` |
| `assessRisk` | Integer modelId, Map<String, Object> data | `com.petshop.dto.risk.RiskAssessmentResult` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:27` |
| `createRuleVersion` | Integer ruleId | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:28` |
| `rollbackRuleVersion` | Integer ruleId, String version | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:29` |
| `testRule` | Integer ruleId, List<Map<String, Object>> testData | `com.petshop.dto.risk.RuleTestResult` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:30` |
| `getRuleStatistics` | java.time.LocalDateTime startTime, java.time.LocalDateTime endTime | `com.petshop.dto.risk.RuleStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:31` |
| `exportRules` | 无 | `String` | `{ return ""; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:32` |
| `importRules` | String jsonContent | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:33` |
| `clearRuleCache` | 无 | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskRuleServiceImpl.java:34` |

#### `service/risk/impl/RiskSecurityServiceImpl.java`（16 个方法；{'固定桩': 16}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `recordSecurityEvent` | String eventType, String level, String description, String sourceIp, Integer userId | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:17` |
| `checkLoginSecurity` | Integer userId, String ipAddress, String userAgent | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:19` |
| `logLoginAttempt` | Integer userId, String ipAddress, boolean success, String userAgent | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:20` |
| `detectBruteForce` | Integer userId, int minutes, int threshold | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:21` |
| `detectAndBlockAttack` | String ipAddress, String attackType | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:22` |
| `getSecurityEvents` | Page<RiskSecurityEvent> page, String eventType, String level, LocalDateTime startTime, LocalDateTime endTime | `Page<RiskSecurityEvent>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:23` |
| `handleSecurityEvent` | Integer id, Integer handlerId, String status | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:24` |
| `getSecurityStatistics` | LocalDateTime startTime, LocalDateTime endTime | `com.petshop.dto.risk.SecurityStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:25` |
| `getVulnerabilities` | Page<?> page, String status | `Page<?>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:26` |
| `recordVulnerability` | String vulnerabilityType, String severity, String description, String affectedSystem | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:27` |
| `fixVulnerability` | Integer id, Integer handlerId, String fixSolution | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:28` |
| `addToIPBlacklist` | String ipAddress, String reason, long duration | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:29` |
| `isIPBlacklisted` | String ipAddress | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:30` |
| `removeFromIPBlacklist` | String ipAddress | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:31` |
| `getAttackStatistics` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:32` |
| `exportSecurityEvents` | LocalDateTime startTime, LocalDateTime endTime | `String` | `{ return ""; }` | 固定桩 | `service/risk/impl/RiskSecurityServiceImpl.java:33` |

#### `service/risk/impl/RiskTransactionServiceImpl.java`（23 个方法；{'固定桩': 21, 'TODO': 2}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getList` | RiskTransactionQueryRequest request | `PageResult<RiskTransactionRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:22` |
| `getDetail` | Long id | `RiskTransactionRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:27` |
| `handleRisk` | Long id, String handleType, String handleResult, String handleRemark, Long handlerId | `void` | `{ // TODO }` | TODO | `service/risk/impl/RiskTransactionServiceImpl.java:32` |
| `getBrushList` | Integer page, Integer size, String detectStatus, String startTime, String endTime | `PageResult<RiskTransactionRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:37` |
| `getMaliciousList` | Integer page, Integer size, String maliciousType, String handleStatus | `PageResult<RiskTransactionRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:42` |
| `getWarningList` | Integer page, Integer size, String warningLevel, String warningType | `PageResult<RiskTransactionRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:47` |
| `getStatistics` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:52` |
| `batchHandleRisk` | List<Long> ids, String handleType, String handleRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/RiskTransactionServiceImpl.java:57` |
| `detectTransactionRisk` | String transactionId, Integer userId, Integer merchantId, java.math.BigDecimal amount | `TransactionRiskDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:62` |
| `detectFakeTransaction` | Integer userId, Integer merchantId, LocalDateTime startTime, LocalDateTime endTime | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:67` |
| `detectMaliciousOrder` | Integer userId, int limit, int minutes | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:72` |
| `detectBrushOrder` | String orderId | `TransactionRiskDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:77` |
| `assessTransactionRisk` | String transactionId | `TransactionRiskDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:82` |
| `addRiskRecord` | RiskTransactionRecord record | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:87` |
| `updateRiskStatus` | Integer id, String status, Integer handlerId, String handleResult | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:92` |
| `getPendingRisks` | Page<RiskTransactionRecord> page | `Page<RiskTransactionRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:97` |
| `getRiskStatistics` | LocalDateTime startTime, LocalDateTime endTime | `TransactionStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:102` |
| `countByRiskLevel` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Long>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:107` |
| `countByRiskType` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Long>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:112` |
| `getTopRiskUsers` | int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:117` |
| `getTopRiskMerchants` | int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:122` |
| `createTransactionWarning` | String transactionId, String riskLevel, String riskType, String description | `Integer` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:127` |
| `batchHandleRisks` | List<Integer> ids, String status, Integer handlerId, String handleResult | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskTransactionServiceImpl.java:132` |

#### `service/risk/impl/RiskWarningServiceImpl.java`（19 个方法；{'固定桩': 19}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `createWarningConfig` | String warningType, String warningName, String triggerRule, java.math.BigDecimal threshold, String notifyMethod, String notifyTargets, boolean enabled | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:17` |
| `updateWarningConfig` | Integer id, String warningName, String triggerRule, java.math.BigDecimal threshold, String notifyMethod, boolean enabled | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:19` |
| `deleteWarningConfig` | Integer id | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:20` |
| `getWarningConfigs` | Page<RiskWarning> page, String warningType, Boolean enabled | `Page<RiskWarning>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:21` |
| `toggleWarningConfig` | Integer id, boolean enabled | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:22` |
| `triggerWarning` | String warningType, String warningLevel, String title, String content, String relatedData | `Integer` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:23` |
| `sendWarningNotification` | Integer warningId, String notifyMethod, String notifyTargets | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:24` |
| `getWarningRecords` | Page<RiskWarning> page, String warningType, String level, String status, LocalDateTime startTime, LocalDateTime endTime | `Page<RiskWarning>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:25` |
| `handleWarning` | Integer warningId, Integer handlerId, String status, String handleResult | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:26` |
| `batchHandleWarnings` | List<Integer> ids, Integer handlerId, String status, String handleResult | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:27` |
| `getPendingWarnings` | Page<RiskWarning> page | `Page<RiskWarning>` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:28` |
| `getWarningStatistics` | LocalDateTime startTime, LocalDateTime endTime | `com.petshop.dto.risk.WarningStatisticsDTO` | `{ return null; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:29` |
| `countByWarningType` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:30` |
| `countByWarningLevel` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Long>` | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:31` |
| `getTopWarningSources` | int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | `{ return java.util.Collections.emptyList(); }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:32` |
| `getWarningTrend` | LocalDateTime startTime, LocalDateTime endTime, String groupBy | `List<Map<String, Object>>` | `{ return java.util.Collections.emptyList(); }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:33` |
| `exportWarningRecords` | LocalDateTime startTime, LocalDateTime endTime | `String` | `{ return ""; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:34` |
| `cleanupHandledWarnings` | int retainDays | `int` | `{ return 0; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:35` |
| `testWarningNotification` | Integer configId, String notifyMethod | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/RiskWarningServiceImpl.java:36` |

#### `service/risk/impl/SecurityEventServiceImpl.java`（18 个方法；{'固定桩': 14, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | SecurityEventRequest request | `SecurityEvent` | `{ return null; }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:15` |
| `update` | SecurityEventRequest request | `SecurityEvent` | `{ return null; }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:20` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/SecurityEventServiceImpl.java:25` |
| `getById` | Long id | `SecurityEvent` | `{ return null; }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:30` |
| `getPage` | SecurityEventRequest request | `PageResult<SecurityEvent>` | `{ return null; }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:35` |
| `getAll` | 无 | `List<SecurityEvent>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:40` |
| `getByType` | String eventType | `List<SecurityEvent>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:45` |
| `getByLevel` | String level | `List<SecurityEvent>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:50` |
| `getByStatus` | String status | `List<SecurityEvent>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:55` |
| `handleEvent` | Long id, String handleResult | `void` | `{ // TODO }` | TODO | `service/risk/impl/SecurityEventServiceImpl.java:60` |
| `countByType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:65` |
| `countByLevel` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:70` |
| `countTotal` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:75` |
| `getList` | Integer page, Integer size, String eventType, String eventLevel, String handleStatus, String startTime, String endTime | `PageResult<SecurityEvent>` | `{ return null; }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:80` |
| `getDetail` | Long id | `SecurityEvent` | `{ return null; }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:85` |
| `handleSecurityEvent` | Long id, String handleType, String handleRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/SecurityEventServiceImpl.java:90` |
| `getStatistics` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/SecurityEventServiceImpl.java:95` |
| `batchHandleSecurityEvent` | List<Long> ids, String handleType, String handleRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/SecurityEventServiceImpl.java:100` |

#### `service/risk/impl/SensitiveWordServiceImpl.java`（18 个方法；{'固定桩': 14, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | SensitiveWordRequest.CreateRequest request | `RiskSensitiveWord` | `{ return null; }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:14` |
| `update` | SensitiveWordRequest.UpdateRequest request | `RiskSensitiveWord` | `{ return null; }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:19` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/SensitiveWordServiceImpl.java:24` |
| `batchImport` | SensitiveWordRequest.BatchImportRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/SensitiveWordServiceImpl.java:29` |
| `batchOperation` | SensitiveWordRequest.BatchOperationRequest request | `void` | `{ // TODO }` | TODO | `service/risk/impl/SensitiveWordServiceImpl.java:34` |
| `getById` | Long id | `RiskSensitiveWord` | `{ return null; }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:39` |
| `getPage` | SensitiveWordRequest request | `Page<RiskSensitiveWord>` | `{ return null; }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:44` |
| `containsSensitiveWord` | String text | `boolean` | `{ return false; }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:49` |
| `filterSensitiveWord` | String text | `String` | `{ return null; }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:54` |
| `getAllEnabled` | 无 | `List<RiskSensitiveWord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:59` |
| `getHighRiskWords` | 无 | `List<RiskSensitiveWord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:64` |
| `getByCategory` | String category | `List<RiskSensitiveWord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:69` |
| `searchByKeyword` | String keyword | `List<RiskSensitiveWord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:74` |
| `countByCategory` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:79` |
| `countByLevel` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:84` |
| `countByStatus` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:89` |
| `toggleStatus` | Long id, boolean enabled | `void` | `{ // TODO }` | TODO | `service/risk/impl/SensitiveWordServiceImpl.java:94` |
| `detectSensitiveWords` | String text | `List<RiskSensitiveWord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/SensitiveWordServiceImpl.java:99` |

#### `service/risk/impl/VulnerabilityRecordServiceImpl.java`（16 个方法；{'固定桩': 12, 'TODO': 4}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | VulnerabilityRecordRequest request | `VulnerabilityRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:15` |
| `update` | VulnerabilityRecordRequest request | `VulnerabilityRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:20` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/VulnerabilityRecordServiceImpl.java:25` |
| `getById` | Long id | `VulnerabilityRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:30` |
| `getPage` | VulnerabilityRecordRequest request | `PageResult<VulnerabilityRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:35` |
| `getAll` | 无 | `List<VulnerabilityRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:40` |
| `getByLevel` | String level | `List<VulnerabilityRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:45` |
| `getByStatus` | String status | `List<VulnerabilityRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:50` |
| `fixVulnerability` | Long id, String fixDescription | `void` | `{ // TODO }` | TODO | `service/risk/impl/VulnerabilityRecordServiceImpl.java:55` |
| `countByLevel` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:60` |
| `countTotal` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:65` |
| `countUnfixed` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:70` |
| `getList` | Integer page, Integer size, String severityLevel, String fixStatus, String vulnerabilityType | `PageResult<VulnerabilityRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:75` |
| `getDetail` | Long id | `VulnerabilityRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/VulnerabilityRecordServiceImpl.java:80` |
| `fixVulnerability` | Long id, String fixStatus, String fixRemark | `void` | `{ // TODO }` | TODO | `service/risk/impl/VulnerabilityRecordServiceImpl.java:85` |
| `executeVulnerabilityScan` | String scanType, String scanScope | `void` | `{ // TODO }` | TODO | `service/risk/impl/VulnerabilityRecordServiceImpl.java:90` |

#### `service/risk/impl/WarningConfigServiceImpl.java`（9 个方法；{'固定桩': 7, 'TODO': 2}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `create` | WarningConfigRequest request | `WarningConfig` | `{ return null; }` | 固定桩 | `service/risk/impl/WarningConfigServiceImpl.java:13` |
| `update` | WarningConfigRequest request | `WarningConfig` | `{ return null; }` | 固定桩 | `service/risk/impl/WarningConfigServiceImpl.java:18` |
| `delete` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/WarningConfigServiceImpl.java:23` |
| `getById` | Long id | `WarningConfig` | `{ return null; }` | 固定桩 | `service/risk/impl/WarningConfigServiceImpl.java:28` |
| `getPage` | WarningConfigRequest request | `PageResult<WarningConfig>` | `{ return null; }` | 固定桩 | `service/risk/impl/WarningConfigServiceImpl.java:33` |
| `getAll` | 无 | `List<WarningConfig>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/WarningConfigServiceImpl.java:38` |
| `getByType` | String warningType | `List<WarningConfig>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/WarningConfigServiceImpl.java:43` |
| `toggleStatus` | Long id, Boolean enabled | `void` | `{ // TODO }` | TODO | `service/risk/impl/WarningConfigServiceImpl.java:48` |
| `testConfig` | Long id, Map<String, Object> testData | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/WarningConfigServiceImpl.java:53` |

#### `service/risk/impl/WarningRecordServiceImpl.java`（12 个方法；{'固定桩': 10, 'TODO': 2}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getById` | Long id | `WarningRecord` | `{ return null; }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:13` |
| `getPage` | Integer pageNum, Integer pageSize, String warningType, String status | `PageResult<WarningRecord>` | `{ return null; }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:18` |
| `getAll` | 无 | `List<WarningRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:23` |
| `getByType` | String warningType | `List<WarningRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:28` |
| `getByStatus` | String status | `List<WarningRecord>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:33` |
| `handleWarning` | Long id, String handleResult | `void` | `{ // TODO }` | TODO | `service/risk/impl/WarningRecordServiceImpl.java:38` |
| `countByType` | 无 | `List<Map<String, Object>>` | `{ return List.of(); }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:43` |
| `countTotal` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:48` |
| `countUnhandled` | 无 | `Long` | `{ return 0L; }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:53` |
| `getNotificationList` | Integer page, Integer size, String notificationType, String sendStatus, String startTime, String endTime | `PageResult<Map<String, Object>>` | `{ return null; }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:58` |
| `resendNotification` | Long id | `void` | `{ // TODO }` | TODO | `service/risk/impl/WarningRecordServiceImpl.java:64` |
| `getStatistics` | String startTime, String endTime | `Map<String, Object>` | `{ return Map.of(); }` | 固定桩 | `service/risk/impl/WarningRecordServiceImpl.java:69` |

### 1.3 内部业务方法：异常处理器链（5 个类 / 98 个方法）

`service/exception/handler/` 是 Java 侧模块 11 唯一成体系且有真实事务/持久化/补偿逻辑的异常治理链（66 个真实逻辑方法、28 个 TODO、3 个空实现、1 个固定桩），继承自 `BaseExceptionHandler implements ExceptionHandlerService`。

#### `service/exception/handler/BaseExceptionHandler.java`（15 个方法；{'真实逻辑': 15}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `handleException` | ExceptionRecord exceptionRecord | `ExceptionHandleResult` | `{ log.info("开始处理异常：{}, 类型：{}", exceptionRecord.getExceptionNo(), exceptionRecord.getExceptionType()); try { // 1. 保存异常记录 exceptionRecord.setOccurTime(LocalDateTime.now()); exceptionRecord.se …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:48` |
| `handleException` | ExceptionRecord exceptionRecord, com.petshop.entity.exception.ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("根据规则处理异常：{}, 规则：{}", exceptionRecord.getExceptionNo(), rule.getRuleName()); try { // 更新异常记录的规则信息 exceptionRecord.setRuleId(rule.getId()); exceptionRecord.setRuleVersion(rule.getR …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:96` |
| `handleExceptionAsync` | ExceptionRecord exceptionRecord | `void` | `{ // 异步处理，由具体实现类决定如何使用线程池 new Thread(() -> { try { handleException(exceptionRecord); } catch (Exception e) { log.error("异步处理异常失败：{}", exceptionRecord.getExceptionNo(), e); } }).start(); }` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:134` |
| `compensate` | ExceptionRecord exceptionRecord, String compensationType, java.math.BigDecimal compensationAmount | `CompensationResult` | `{ log.info("执行补偿：{}, 类型：{}, 金额：{}", exceptionRecord.getExceptionNo(), compensationType, compensationAmount); try { // 由具体业务处理器实现补偿逻辑 CompensationResult result = executeCompensation( exceptio …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:146` |
| `sendNotification` | ExceptionRecord exceptionRecord, boolean notifyUser, boolean notifyAdmin | `void` | `{ log.info("发送通知：{}, 用户：{}, 管理员：{}", exceptionRecord.getExceptionNo(), notifyUser, notifyAdmin); try { LocalDateTime now = LocalDateTime.now(); if (notifyUser && exceptionRecord.getUserId()  …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:181` |
| `escalate` | Long exceptionId, String reason | `ExceptionRecord` | `{ log.info("升级异常：{}, 原因：{}", exceptionId, reason); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) { throw new RuntimeException("异常记录不存在"); }  …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:214` |
| `resolve` | Long exceptionId, String solution, Long handlerId, String handlerName | `ExceptionHandleResult` | `{ log.info("解决异常：{}, 处理人：{}", exceptionId, handlerName); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) { return ExceptionHandleResult.failur …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:263` |
| `close` | Long exceptionId, String remark, Long handlerId | `void` | `{ log.info("关闭异常：{}, 处理人：{}", exceptionId, handlerId); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) { throw new RuntimeException("异常记录不存在") …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:318` |
| `assign` | Long exceptionId, Long handlerId, String handlerName, String remark | `void` | `{ log.info("分配异常：{}, 处理人：{}", exceptionId, handlerName); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) { throw new RuntimeException("异常记录不存在 …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:346` |
| `getProcessProgress` | Long exceptionId | `Map<String, Object>` | `{ Map<String, Object> progress = new HashMap<>(); ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) { progress.put("success", false); progress.put("me …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:378` |
| `findMatchingRule` | ExceptionRecord exceptionRecord | `com.petshop.entity.exception.ExceptionRule` | `{ return ruleService.findMatchingRule( exceptionRecord.getExceptionType(), exceptionRecord.getBusinessType() ); }` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:410` |
| `handleWithoutRule` | ExceptionRecord exceptionRecord | `ExceptionHandleResult` | `{ log.info("无匹配规则，使用默认处理：{}", exceptionRecord.getExceptionNo()); // 默认处理：记录日志，通知管理员 ExceptionLevel level = ExceptionLevel.valueOfCode(exceptionRecord.getExceptionLevel()); boolean needAdminN …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:420` |
| `recordProcess` | ExceptionRecord record, String operationType, String remark, Long operatorId, Integer afterLevel | `void` | `{ com.petshop.entity.exception.ExceptionProcessRecord processRecord = new com.petshop.entity.exception.ExceptionProcessRecord(); processRecord.setExceptionId(record.getId()); processRecord.s …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:499` |
| `recordAuditLog` | ExceptionRecord record, String operation, String remark | `void` | `{ com.petshop.entity.exception.ExceptionAuditLog auditLog = new com.petshop.entity.exception.ExceptionAuditLog(); auditLog.setExceptionId(record.getId()); auditLog.setExceptionNo(record.getE …` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:518` |
| `supports` | ExceptionType exceptionType | `boolean` | `{ if (exceptionType == null) { return false; } for (ExceptionType supported : getSupportedExceptionTypes()) { if (supported == exceptionType) { return true; } } return false; }` | 真实逻辑 | `service/exception/handler/BaseExceptionHandler.java:537` |

#### `service/exception/handler/OrderExceptionHandler.java`（22 个方法；{'真实逻辑': 12, 'TODO': 10}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getSupportedExceptionTypes` | 无 | `ExceptionType[]` | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:30` |
| `getHandlerDescription` | 无 | `String` | `{ return "订单异常处理器 - 处理下单失败、支付失败、发货失败、收货异常等"; }` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:35` |
| `autoHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("自动处理订单异常：{}", record.getExceptionNo()); try { // 解析自动处理动作 String autoActions = rule.getAutoActions(); // 根据异常类型执行不同的自动处理逻辑 ExceptionType exceptionType = ExceptionType.valueOfCode …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:40` |
| `manualHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("人工处理订单异常：{}", record.getExceptionNo()); // 人工处理：分配给默认处理人 Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefaultHandlerName(); if (handlerId != null) {  …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:74` |
| `mixedHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("混合处理订单异常：{}", record.getExceptionNo()); // 混合处理：先执行自动补偿，然后分配人工处理 String compensationRules = rule.getCompensationRules(); // 执行自动补偿 if (compensationRules != null && !compensationR …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:99` |
| `executeCompensation` | ExceptionRecord record, String compensationType, BigDecimal compensationAmount | `CompensationResult` | `{ log.info("执行订单异常补偿：{}, 类型：{}, 金额：{}", record.getExceptionNo(), compensationType, compensationAmount); try { // 根据补偿类型执行不同的补偿逻辑 switch (compensationType) { case ExceptionConstants.Compensat …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:116` |
| `notifyUser` | ExceptionRecord record | `void` | `{ log.info("通知用户订单异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); // TODO: 实现用户通知逻辑（短信、邮件、APP 推送等） // 1. 发送短信通知 // 2. 发送邮件通知 // 3. APP 内推送消息 // 4. 微信公众号通知 }` | TODO | `service/exception/handler/OrderExceptionHandler.java:152` |
| `notifyAdmin` | ExceptionRecord record | `void` | `{ log.info("通知管理员订单异常：{}", record.getExceptionNo()); // TODO: 实现管理员通知逻辑 // 1. 发送邮件给客服主管 // 2. 钉钉/企业微信告警 // 3. 系统内告警消息 }` | TODO | `service/exception/handler/OrderExceptionHandler.java:163` |
| `sendEscalationNotification` | ExceptionRecord record, String reason | `void` | `{ log.info("发送升级通知：{}, 原因：{}", record.getExceptionNo(), reason); // TODO: 实现升级通知逻辑 }` | TODO | `service/exception/handler/OrderExceptionHandler.java:173` |
| `sendResolutionNotification` | ExceptionRecord record, String solution | `void` | `{ log.info("发送解决通知：{}, 方案：{}", record.getExceptionNo(), solution); // TODO: 实现解决通知逻辑 }` | TODO | `service/exception/handler/OrderExceptionHandler.java:180` |
| `sendAssignmentNotification` | ExceptionRecord record, Long handlerId, String handlerName | `void` | `{ log.info("发送分配通知：{}, 处理人：{}", record.getExceptionNo(), handlerName); // TODO: 实现分配通知逻辑 }` | TODO | `service/exception/handler/OrderExceptionHandler.java:187` |
| `handleOrderCreateException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理下单失败异常：{}", record.getBusinessId()); // 1. 检查订单是否已创建 // 2. 检查库存状态 // 3. 检查用户账户状态 // 4. 尝试重新创建订单或补偿 // 自动补偿：发放优惠券 String compensationType = ExceptionConstants.CompensationType.C …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:198` |
| `handleOrderPayException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理支付失败异常：{}", record.getBusinessId()); // 1. 检查支付状态 // 2. 检查支付渠道状态 // 3. 尝试重新发起支付或退款 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExcep …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:227` |
| `handleOrderDeliveryException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理发货失败异常：{}", record.getBusinessId()); // 1. 检查库存状态 // 2. 检查物流信息 // 3. 联系商家重新发货或退款 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExcepti …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:248` |
| `handleOrderReceiveException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理收货异常：{}", record.getBusinessId()); // 1. 记录收货问题 // 2. 联系商家核实 // 3. 安排补发或退款 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo() …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:269` |
| `handleOrderCancelException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理订单取消异常：{}", record.getBusinessId()); // 1. 检查订单状态 // 2. 执行取消操作 // 3. 安排退款 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:290` |
| `handleOrderRefundException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理订单退款异常：{}", record.getBusinessId()); // 1. 检查退款状态 // 2. 检查支付渠道状态 // 3. 重新发起退款或人工处理 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExcep …` | 真实逻辑 | `service/exception/handler/OrderExceptionHandler.java:311` |
| `executeRefund` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ log.info("执行退款：{}, 金额：{}", record.getBusinessId(), amount); // TODO: 调用支付接口执行退款 // 1. 创建退款单 // 2. 调用支付渠道退款接口 // 3. 更新退款状态 return CompensationResult.success( ExceptionConstants.Compensation …` | TODO | `service/exception/handler/OrderExceptionHandler.java:332` |
| `issueCoupon` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ log.info("发放优惠券：{}, 面额：{}", record.getUserId(), amount); // TODO: 调用优惠券接口发放优惠券 // 1. 创建优惠券实例 // 2. 关联到用户账户 // 3. 发送通知 return CompensationResult.success( ExceptionConstants.CompensationType …` | TODO | `service/exception/handler/OrderExceptionHandler.java:350` |
| `compensatePoints` | ExceptionRecord record, Integer points | `CompensationResult` | `{ log.info("补偿积分：{}, 积分：{}", record.getUserId(), points); // TODO: 调用积分接口增加用户积分 // 1. 创建积分流水 // 2. 更新用户积分余额 // 3. 发送通知 return CompensationResult.success( ExceptionConstants.CompensationType. …` | TODO | `service/exception/handler/OrderExceptionHandler.java:368` |
| `cashCompensation` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ log.info("现金补偿：{}, 金额：{}", record.getUserId(), amount); // TODO: 调用支付接口执行现金补偿 // 1. 创建补偿单 // 2. 调用支付接口打款 // 3. 记录补偿流水 return CompensationResult.success( ExceptionConstants.CompensationType …` | TODO | `service/exception/handler/OrderExceptionHandler.java:386` |
| `executeAutoCompensation` | ExceptionRecord record, String compensationRules | `void` | `{ log.info("执行自动补偿：{}", record.getExceptionNo()); // TODO: 解析补偿规则 JSON 并执行补偿 // 规则格式示例： // { // "type": "COUPON", // "amount": 20, // "condition": "amount > 100" // } }` | TODO | `service/exception/handler/OrderExceptionHandler.java:404` |

#### `service/exception/handler/ProductExceptionHandler.java`（20 个方法；{'真实逻辑': 16, '空实现': 3, 'TODO': 1}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getSupportedExceptionTypes` | 无 | `ExceptionType[]` | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:30` |
| `getHandlerDescription` | 无 | `String` | `{ return "商品异常处理器 - 处理商品质量、临期、过期、召回等异常"; }` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:35` |
| `autoHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("自动处理商品异常：{}", record.getExceptionNo()); ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType()); switch (exceptionType) { case PRODUCT_QUALITY: return  …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:40` |
| `manualHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("人工处理商品异常：{}", record.getExceptionNo()); Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefaultHandlerName(); if (handlerId != null) { assign(record.get …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:64` |
| `mixedHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("混合处理商品异常：{}", record.getExceptionNo()); String compensationRules = rule.getCompensationRules(); if (compensationRules != null && !compensationRules.isEmpty()) { executeAutoCompen …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:85` |
| `executeCompensation` | ExceptionRecord record, String compensationType, BigDecimal compensationAmount | `CompensationResult` | `{ log.info("执行商品异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType); try { switch (compensationType) { case ExceptionConstants.CompensationType.REFUND: return executeRefund(record, c …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:97` |
| `notifyUser` | ExceptionRecord record | `void` | `{ log.info("通知用户商品异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); }` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:118` |
| `notifyAdmin` | ExceptionRecord record | `void` | `{ log.info("通知管理员商品异常：{}", record.getExceptionNo()); }` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:123` |
| `sendEscalationNotification` | ExceptionRecord record, String reason | `void` | `{}` | 空实现 | `service/exception/handler/ProductExceptionHandler.java:128` |
| `sendResolutionNotification` | ExceptionRecord record, String solution | `void` | `{}` | 空实现 | `service/exception/handler/ProductExceptionHandler.java:131` |
| `sendAssignmentNotification` | ExceptionRecord record, Long handlerId, String handlerName | `void` | `{}` | 空实现 | `service/exception/handler/ProductExceptionHandler.java:134` |
| `handleQualityException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理商品质量异常：{}", record.getBusinessId()); // 1. 记录质量问题 // 2. 安排退货退款 // 3. 处罚商家 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:141` |
| `handleExpiredException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理商品过期异常：{}", record.getBusinessId()); // 1. 下架商品 // 2. 召回已售商品 // 3. 处罚商家 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), " …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:161` |
| `handleNearExpiryException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理商品临期异常：{}", record.getBusinessId()); // 1. 标记临期商品 // 2. 降价促销 // 3. 通知已购买用户 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo() …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:181` |
| `handleRecallException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理商品召回异常：{}", record.getBusinessId()); // 1. 启动召回流程 // 2. 通知已购买用户 // 3. 安排退货退款 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:201` |
| `handleStockException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理商品库存异常：{}", record.getBusinessId()); // 1. 通知商家补货 // 2. 联系用户协商 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), "商品库存不足，已通 …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:221` |
| `handleDamageException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理商品破损异常：{}", record.getBusinessId()); // 1. 核实破损情况 // 2. 安排补发或退款 // 3. 追究物流责任 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo …` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:240` |
| `executeRefund` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ return CompensationResult.success( ExceptionConstants.CompensationType.REFUND, amount, "退款已发起" ); }` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:256` |
| `issueCoupon` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ return CompensationResult.success( ExceptionConstants.CompensationType.COUPON, amount, "优惠券已发放" ); }` | 真实逻辑 | `service/exception/handler/ProductExceptionHandler.java:264` |
| `executeAutoCompensation` | ExceptionRecord record, String compensationRules | `void` | `{ // TODO: 解析并执行补偿规则 }` | TODO | `service/exception/handler/ProductExceptionHandler.java:272` |

#### `service/exception/handler/ServiceExceptionHandler.java`（20 个方法；{'真实逻辑': 11, 'TODO': 9}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getSupportedExceptionTypes` | 无 | `ExceptionType[]` | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:29` |
| `getHandlerDescription` | 无 | `String` | `{ return "服务异常处理器 - 处理服务质量、人员请假、排期冲突等异常"; }` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:34` |
| `autoHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("自动处理服务异常：{}", record.getExceptionNo()); ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType()); switch (exceptionType) { case SERVICE_QUALITY: return  …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:39` |
| `manualHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("人工处理服务异常：{}", record.getExceptionNo()); Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefaultHandlerName(); if (handlerId != null) { assign(record.get …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:61` |
| `mixedHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("混合处理服务异常：{}", record.getExceptionNo()); // 先执行自动补偿 String compensationRules = rule.getCompensationRules(); if (compensationRules != null && !compensationRules.isEmpty()) { execut …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:83` |
| `executeCompensation` | ExceptionRecord record, String compensationType, BigDecimal compensationAmount | `CompensationResult` | `{ log.info("执行服务异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType); try { switch (compensationType) { case ExceptionConstants.CompensationType.REFUND: return executeRefund(record, c …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:97` |
| `notifyUser` | ExceptionRecord record | `void` | `{ log.info("通知用户服务异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); // TODO: 发送通知 }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:120` |
| `notifyAdmin` | ExceptionRecord record | `void` | `{ log.info("通知管理员服务异常：{}", record.getExceptionNo()); // TODO: 发送通知 }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:126` |
| `sendEscalationNotification` | ExceptionRecord record, String reason | `void` | `{ // TODO: 实现 }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:132` |
| `sendResolutionNotification` | ExceptionRecord record, String solution | `void` | `{ // TODO: 实现 }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:137` |
| `sendAssignmentNotification` | ExceptionRecord record, Long handlerId, String handlerName | `void` | `{ // TODO: 实现 }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:142` |
| `handleServiceQualityException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理服务质量异常：{}", record.getBusinessId()); // 1. 记录质量问题 // 2. 安排退款或重新服务 // 3. 对商家进行处罚 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptio …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:151` |
| `handleStaffLeaveException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理人员请假异常：{}", record.getBusinessId()); // 1. 查找可替换的服务人员 // 2. 重新安排服务时间 // 3. 通知用户并致歉 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExcep …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:172` |
| `handleScheduleException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理排期冲突异常：{}", record.getBusinessId()); // 1. 检查可预约时间 // 2. 提供备选时间 // 3. 补偿优惠券 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo( …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:193` |
| `handleNoShowException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理服务未履约异常：{}", record.getBusinessId()); // 1. 核实未履约情况 // 2. 全额退款 // 3. 处罚商家 // 4. 补偿用户 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExc …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:214` |
| `handleCompletionException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("处理服务完成异常：{}", record.getBusinessId()); // 1. 核实服务完成情况 // 2. 确认服务费用 // 3. 处理争议 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo( …` | 真实逻辑 | `service/exception/handler/ServiceExceptionHandler.java:236` |
| `executeRefund` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ // TODO: 调用退款接口 return CompensationResult.success( ExceptionConstants.CompensationType.REFUND, amount, "退款已发起" ); }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:257` |
| `issueCoupon` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ // TODO: 调用优惠券接口 return CompensationResult.success( ExceptionConstants.CompensationType.COUPON, amount, "优惠券已发放" ); }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:269` |
| `compensatePoints` | ExceptionRecord record, Integer points | `CompensationResult` | `{ // TODO: 调用积分接口 return CompensationResult.success( ExceptionConstants.CompensationType.POINTS, null, "已补偿 " + points + " 积分" ); }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:281` |
| `executeAutoCompensation` | ExceptionRecord record, String compensationRules | `void` | `{ // TODO: 解析并执行补偿规则 }` | TODO | `service/exception/handler/ServiceExceptionHandler.java:293` |

#### `service/exception/handler/SystemExceptionHandler.java`（21 个方法；{'真实逻辑': 13, 'TODO': 8}）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要（源码方法体） | 分类 | 源码位置 |
|---|---|---|---|---|---|
| `getSupportedExceptionTypes` | 无 | `ExceptionType[]` | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:31` |
| `getHandlerDescription` | 无 | `String` | `{ return "系统异常处理器 - 处理系统崩溃、超时、数据库异常等"; }` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:36` |
| `autoHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.warn("自动处理系统异常：{}", record.getExceptionNo()); ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType()); switch (exceptionType) { case SYSTEM_CRASH: return han …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:41` |
| `manualHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.warn("人工处理系统异常：{}", record.getExceptionNo()); Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefaultHandlerName(); if (handlerId != null) { assign(record.get …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:67` |
| `mixedHandle` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.info("混合处理系统异常：{}", record.getExceptionNo()); // 先执行自动恢复措施 executeAutoRecovery(record, rule); // 然后通知技术团队 return manualHandle(record, rule); }` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:88` |
| `executeCompensation` | ExceptionRecord record, String compensationType, BigDecimal compensationAmount | `CompensationResult` | `{ log.info("执行系统异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType); try { switch (compensationType) { case ExceptionConstants.CompensationType.COUPON: return issueCoupon(record, com …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:99` |
| `notifyUser` | ExceptionRecord record | `void` | `{ log.info("通知用户系统异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); // TODO: 发送系统维护通知 }` | TODO | `service/exception/handler/SystemExceptionHandler.java:120` |
| `notifyAdmin` | ExceptionRecord record | `void` | `{ log.error("【严重】系统异常通知管理员：{}", record.getExceptionNo()); // TODO: 立即通知技术团队（电话、短信） }` | TODO | `service/exception/handler/SystemExceptionHandler.java:126` |
| `sendEscalationNotification` | ExceptionRecord record, String reason | `void` | `{ // TODO: 通知更高级别负责人 }` | TODO | `service/exception/handler/SystemExceptionHandler.java:132` |
| `sendResolutionNotification` | ExceptionRecord record, String solution | `void` | `{ log.info("发送系统异常解决通知：{}", record.getExceptionNo()); // TODO: 发送恢复通知 }` | TODO | `service/exception/handler/SystemExceptionHandler.java:137` |
| `sendAssignmentNotification` | ExceptionRecord record, Long handlerId, String handlerName | `void` | `{ // TODO: 通知处理人 }` | TODO | `service/exception/handler/SystemExceptionHandler.java:143` |
| `handleSystemCrash` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.error("处理系统崩溃：{}", record.getExceptionNo()); // 1. 立即告警 // 2. 启动应急预案 // 3. 通知技术团队 // 4. 数据恢复 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExc …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:152` |
| `handleSystemTimeout` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.warn("处理系统超时：{}", record.getExceptionNo()); // 1. 重试请求 // 2. 降级处理 // 3. 通知用户 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), "系统响 …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:175` |
| `handleDatabaseException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.error("处理数据库异常：{}", record.getExceptionNo()); // 1. 切换备用数据库 // 2. 通知 DBA // 3. 数据恢复 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo( …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:195` |
| `handleCacheException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.warn("处理缓存异常：{}", record.getExceptionNo()); // 1. 降级到数据库 // 2. 重建缓存 // 3. 通知运维 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), "缓 …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:215` |
| `handleNetworkException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.error("处理网络异常：{}", record.getExceptionNo()); // 1. 重试请求 // 2. 切换网络线路 // 3. 通知运维 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), " …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:235` |
| `handleApiException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.warn("处理接口异常：{}", record.getExceptionNo()); // 1. 熔断接口 // 2. 降级处理 // 3. 通知第三方 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExceptionNo(), "第三 …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:255` |
| `handleDataLossException` | ExceptionRecord record, ExceptionRule rule | `ExceptionHandleResult` | `{ log.error("处理数据丢失异常：{}", record.getExceptionNo()); // 1. 立即告警 // 2. 从备份恢复 // 3. 数据校验 // 4. 通知用户 ExceptionHandleResult result = ExceptionHandleResult.success( record.getId(), record.getExce …` | 真实逻辑 | `service/exception/handler/SystemExceptionHandler.java:275` |
| `executeAutoRecovery` | ExceptionRecord record, ExceptionRule rule | `void` | `{ log.info("执行系统自动恢复：{}", record.getExceptionNo()); // TODO: 根据异常类型执行不同的恢复策略 // 1. 重试机制 // 2. 降级处理 // 3. 熔断机制 // 4. 数据恢复 }` | TODO | `service/exception/handler/SystemExceptionHandler.java:297` |
| `issueCoupon` | ExceptionRecord record, BigDecimal amount | `CompensationResult` | `{ // TODO: 发放优惠券 return CompensationResult.success( ExceptionConstants.CompensationType.COUPON, amount, "系统异常补偿优惠券已发放" ); }` | TODO | `service/exception/handler/SystemExceptionHandler.java:306` |
| `compensatePoints` | ExceptionRecord record, Integer points | `CompensationResult` | `{ // TODO: 补偿积分 return CompensationResult.success( ExceptionConstants.CompensationType.POINTS, null, "已补偿 " + points + " 积分" ); }` | TODO | `service/exception/handler/SystemExceptionHandler.java:315` |

### 1.4 切面、全局异常代理、注解与合规配置

#### `aspect/AuditOperationAspect.java`（5 个方法）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要 | 源码位置 |
|---|---|---|---|---|
| `auditPointcut` | 无 | `void` | `{ }` | `aspect/AuditOperationAspect.java:43` |
| `around` | ProceedingJoinPoint joinPoint | `Object` | `{ MethodSignature signature = (MethodSignature) joinPoint.getSignature(); Method method = signature.getMethod(); AuditOperation auditOperation = method.getAnnotation(AuditOperation.class); AuditOperationLog log = new Aud …` | `aspect/AuditOperationAspect.java:47` |
| `fillBasicInfo` | AuditOperationLog log, AuditOperation auditOperation, ProceedingJoinPoint joinPoint, Method method | `void` | `{ // 获取当前用户 Authentication authentication = SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.getPrincipal() != null) { Object principal = authentication.getPrincipal(); …` | `aspect/AuditOperationAspect.java:94` |
| `getClientIp` | HttpServletRequest request | `String` | `{ String ip = request.getHeader("x-forwarded-for"); if (ip == null \|\| ip.isEmpty() \|\| "unknown".equalsIgnoreCase(ip)) { ip = request.getHeader("Proxy-Client-IP"); } if (ip == null \|\| ip.isEmpty() \|\| "unknown".equ …` | `aspect/AuditOperationAspect.java:141` |
| `saveLog` | AuditOperationLog log | `void` | `{ try { if (auditOperationLogService != null) { auditOperationLogService.logOperation(log); } } catch (Exception e) { logger.error("保存操作日志失败：{}", e.getMessage(), e); } }` | `aspect/AuditOperationAspect.java:158` |

#### `aspect/RiskAuditLogAspect.java`（6 个方法）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要 | 源码位置 |
|---|---|---|---|---|
| `riskAuditLogPointcut` | 无 | `void` | `{ }` | `aspect/RiskAuditLogAspect.java:38` |
| `around` | ProceedingJoinPoint joinPoint | `Object` | `{ MethodSignature signature = (MethodSignature) joinPoint.getSignature(); Method method = signature.getMethod(); RiskAuditLog auditLogAnnotation = method.getAnnotation(RiskAuditLog.class); com.petshop.entity.RiskAuditLog …` | `aspect/RiskAuditLogAspect.java:42` |
| `fillBasicInfo` | com.petshop.entity.RiskAuditLog log, com.petshop.annotation.RiskAuditLog annotation, ProceedingJoinPoint joinPoint, Method method | `void` | `{ log.setContentType(annotation.contentType()); log.setAction(annotation.action()); log.setReason(annotation.reason()); Integer contentId = extractContentId(joinPoint, annotation.contentIdParam()); log.setContentId(conte …` | `aspect/RiskAuditLogAspect.java:62` |
| `extractContentId` | ProceedingJoinPoint joinPoint, String paramName | `Integer` | `{ if (paramName == null \|\| paramName.isEmpty()) { return null; } MethodSignature signature = (MethodSignature) joinPoint.getSignature(); String[] parameterNames = signature.getParameterNames(); Object[] args = joinPoin …` | `aspect/RiskAuditLogAspect.java:103` |
| `extractOperatorId` | Object principal | `Integer` | `{ if (principal instanceof com.petshop.security.model.UserDetails) { return ((com.petshop.security.model.UserDetails) principal).getUserId(); } else if (principal instanceof com.petshop.security.model.MerchantUserDetails …` | `aspect/RiskAuditLogAspect.java:125` |
| `extractOperatorType` | Object principal | `String` | `{ if (principal instanceof com.petshop.security.model.UserDetails) { return "user"; } else if (principal instanceof com.petshop.security.model.MerchantUserDetails) { return "merchant"; } else if (principal instanceof com …` | `aspect/RiskAuditLogAspect.java:136` |

#### `exception/ExceptionProxyHandler.java`（17 个方法：14 个 `@ExceptionHandler` + 3 个辅助）

| 方法名 | 入参 | 返回 | 逻辑/副作用摘要 | 源码位置 |
|---|---|---|---|---|
| `handleResourceNotFoundException` | ResourceNotFoundException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("ResourceNotFoundException", request, ex); return ResponseEntity .status(HttpStatus.NOT_FOUND) .body(ApiResponse.notFound(ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:39` |
| `handleBadRequestException` | BadRequestException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("BadRequestException", request, ex); return ResponseEntity .status(HttpStatus.BAD_REQUEST) .body(ApiResponse.badRequest(ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:51` |
| `handleUnauthorizedException` | UnauthorizedException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("UnauthorizedException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized(ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:63` |
| `handlePermissionDeniedException` | PermissionDeniedException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("PermissionDeniedException", request, ex); return ResponseEntity .status(HttpStatus.FORBIDDEN) .body(ApiResponse.forbidden(ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:75` |
| `handleAccessDeniedException` | AccessDeniedException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("AccessDeniedException", request, ex); return ResponseEntity .status(HttpStatus.FORBIDDEN) .body(ApiResponse.forbidden("权限不足，无法访问该资源")); }` | `exception/ExceptionProxyHandler.java:87` |
| `handleBadCredentialsException` | BadCredentialsException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("BadCredentialsException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized("用户名或密码错误")); }` | `exception/ExceptionProxyHandler.java:99` |
| `handleUsernameNotFoundException` | UsernameNotFoundException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("UsernameNotFoundException", request, ex); return ResponseEntity .status(HttpStatus.NOT_FOUND) .body(ApiResponse.notFound(ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:111` |
| `handleAuthenticationException` | AuthenticationException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("AuthenticationException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized("认证失败: " + ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:123` |
| `handleJwtException` | JwtException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("JwtException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized("JWT令牌错误: " + ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:135` |
| `handleValidationExceptions` | MethodArgumentNotValidException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Map<String, String>>>` | `{ logError("MethodArgumentNotValidException", request, ex); Map<String, String> errors = new HashMap<>(); ex.getBindingResult().getAllErrors().forEach((error) -> { String fieldName = ((FieldError) error).getField(); Stri …` | `exception/ExceptionProxyHandler.java:147` |
| `handleApiGatewayException` | ApiGatewayException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("ApiGatewayException", request, ex); HttpStatus status = HttpStatus.valueOf(ex.getCode()); return ResponseEntity .status(status) .body(ApiResponse.error(ex.getCode(), ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:166` |
| `handleBusinessException` | BusinessException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("BusinessException", request, ex); return ResponseEntity .status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:179` |
| `handlePaymentException` | PaymentException ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("PaymentException", request, ex); return ResponseEntity .status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:191` |
| `handleGlobalException` | Exception ex, HttpServletRequest request | `ResponseEntity<ApiResponse<Object>>` | `{ logError("Exception", request, ex); return ResponseEntity .status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.internalServerError("系统内部错误: " + ex.getMessage())); }` | `exception/ExceptionProxyHandler.java:203` |
| `logError` | String exceptionType, HttpServletRequest request, Exception ex | `void` | `{ String requestInfo = String.format( "Request: %s %s \| IP: %s \| User-Agent: %s", request.getMethod(), request.getRequestURI(), getClientIp(request), request.getHeader("User-Agent") ); log.error("Exception occurred - T …` | `exception/ExceptionProxyHandler.java:215` |
| `getClientIp` | HttpServletRequest request | `String` | `{ String ip = request.getHeader("X-Forwarded-For"); if (ip == null \|\| ip.isEmpty() \|\| "unknown".equalsIgnoreCase(ip)) { ip = request.getHeader("Proxy-Client-IP"); } if (ip == null \|\| ip.isEmpty() \|\| "unknown".equ …` | `exception/ExceptionProxyHandler.java:230` |
| `writeErrorResponse` | HttpServletResponse response, int statusCode, String message | `void` | `{ response.setStatus(statusCode); response.setContentType("application/json"); response.setCharacterEncoding("UTF-8"); response.getWriter().write( String.format("{\"code\":%d,\"message\":\"%s\",\"data\":null}", statusCod …` | `exception/ExceptionProxyHandler.java:257` |

#### 注解、合规配置与数据模型（无业务方法，列明默认值与规模）

- `annotation/AuditOperation.java:11-52`：8 个注解成员，`type() default "OTHER"`、`:41` `recordParams() default true`、`:46` `recordResponse() default false`、`:51` `recordDiff() default false`；**全仓 0 处使用**。
- `annotation/RiskAuditLog.java:8-19`：5 个注解成员，`:18` `recordDetails() default true`；**全仓 0 处使用**。
- `compliance/config/ComplianceConfig.java:18-191`：`@ConfigurationProperties(prefix="compliance")`，4 个 getter（`:161,170,179,188`）；默认值见第 7 章。
- `compliance/` 其余仅 8 个枚举（`AuditStage/AuditStatus/DataClassification/HealthStatus/MaskingType/PetGender/QualificationType/RiskLevel`）与 10 个 `package-info.java`；**无 controller/service/impl/mapper/utils 实现**。
- `service/ComplianceService.java:11-36`：4 个接口方法声明（`checkCompliance`、`generateComplianceReport`、`getComplianceByRegion`、`updateComplianceConfig`）；实现在范围外的 `service/impl/ComplianceServiceImpl.java:17-34`，4 个方法全部 `return ApiResponse.success(null);`。
- `dto/risk/` 50 个、`dto/audit/` 14 个、`entity/risk/` 34 个、`entity/audit/` 6 个、`entity/exception/` 6 个、`service/exception/{CompensationResult,ExceptionHandleResult}.java` 2 个结果类（5 个静态工厂方法），均为 POJO/枚举/结果容器，无业务副作用。
---

## 2. 对应 Go 实现

| Go 文件 | 内容（真实源码） | 对应范围 |
|---|---|---|
| `internal/api/handler/risk_handler.go:1-348` | `RiskHandler struct{}`（`:9`）、`NewRiskHandler`（`:11`）、`riskSpec` 结构（`:13-21`）、`riskSpecs` 228 条路径查表（`:23-252`）、`Handle`（`:254-296`）、`splitBySlash`/`normalizeSegments`/`joinStrings`（`:298-348`） | `router.go:2223-2450` risk 组 228 条路由 |
| `internal/api/handler/audit_handler.go:1-217` | `AuditHandler{svc *service.AuditService}`（`:12-18`）、`queryInt`（`:20-27`）、32 个固定返回方法（`:30-217`），其中 31 个已路由；`h.svc` 从未被调用 | `router.go` audit 组 31 条路由 |
| `internal/api/handler/exception_handler.go:1-289` | `ExceptionHandler{svc *service.ExceptionService}`（`:12-18`）、32 个方法（`:20-289`），其中 27 个已路由；解析 `id`/JSON body 后转调 `ExceptionService` 桩 | `router.go:156-182` exception 组 27 条路由 |
| `internal/api/handler/compliance_handler.go:1-141` | `ComplianceHandler struct{}`（`:9-11`）、46 个固定返回方法（`:14-141`） | `router.go:541-626` compliance 组 46 条路由 |
| `internal/service/audit_service.go:1-6` | 仅 `AuditService struct{}` 与 `NewAuditService()`，**0 个业务方法** | 对应 Java `service/audit/**` → **无** |
| `internal/service/exception_service.go:1-84` | `ExceptionService struct{}`，31 个方法全为固定空列表/`true`/`nil`/`apperr.Internal(...)` | 对应 Java `service/exception/**`、`service/impl/exception/**` → **无** |
| `internal/api/middleware/error.go:1-28` | `ErrorHandler()`：仅从 `c.Errors.Last().Err` 取错并用 `response.Error` 输出；`apperr.Error` 透传 `HTTPStatus/Code/Message`，其余一律 HTTP 500 `"Internal Server Error"` | 部分对应 `ExceptionProxyHandler` |
| `pkg/apperr/errors.go:1-30` | `Error{HTTPStatus, Code, Message}` + `BadRequest/Unauthorized/Forbidden/NotFound/Internal` 构造器 | 部分对应 Java 自定义异常类型 |
| `internal/api/router.go:59,152-182,540-626,2219-2450` | `router.Use(middleware.ErrorHandler())`（`:59`）；`exc` 组挂 `JWTAuth`+`RoleByPath()`（`:153-154`）；`comp` 组挂 `JWTAuth`+`RoleByPath()`，`compAdmin` 再挂 `RequireRoles("admin")`（`:542-546`）；`risk` 组挂 `JWTAuth`+`RoleByPath()`（`:2220-2221`）；332 条路由全部指向 4 个 Handler | 路由层映射 |
| `internal/service/`（其余）、`internal/repository/`、`internal/model/` | **无** risk/audit/exception/compliance 业务实现、无实体、无 Mapper、无切面、无异常处理器链、无限流/登录失败状态机 | 522 服务方法 + 98 异常链方法 + 11 切面方法 + 17 全局异常代理方法 → **无** |

**逐项「无」声明**：Java 侧 `service/risk/impl/` 24 个类（405 方法）、`service/audit/impl/` 7 个类（45 方法）、`service/audit/` 3 个有状态服务（30 方法）、`service/exception/handler/` 5 个类（98 方法）、`service/exception/impl/` + `service/impl/exception/` 2 个类（20 方法）、`aspect/` 2 个切面（11 方法）、`exception/ExceptionProxyHandler`（17 方法）、`compliance/config/ComplianceConfig`（4 getter + 全部阈值）、34+6+6 个实体、64 个 DTO、2 个注解、8 个合规枚举 → **Go 中均无对应实现**。

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 Go 侧公共行为基准（所有端点判定的依据）

1. **`risk_handler.go:254-296` `Handle`**：读 `c.FullPath()` 与 `c.Request.Method`（`:255-256`），`splitBySlash`（`:298-318`）→ `normalizeSegments`（`:319-338`，仅把纯数字段替换为 `:id`）→ 拼 `method + " " + norm`（`:259`）→ 查 `riskSpecs[key]`（`:260`）。未命中固定 `Success("success", map[string]any{})`（`:261-263`）；`binary` 返回 HTTP 200 空 body + `Content-Type: application/octet-stream`（`:265-269`）；`status==500 && code==500` 手写 HTTP 500 `{"code":500,"message":s.message,"data":null,"success":false}`（`:270-273`）；`status==404` 手写 HTTP 404（`:274-277`）；其余按 `dataType` 把 `data` 置为 `nil`/`[]any{}`/`0`/`true`/`map[string]any{}`（`:278-290`）并用 `response.Success` 返回 HTTP 200（`:291-295`）。**全程不读 query/path/body、不校验身份业务归属、不调任何 service/repository、无 DB/IO/日志/缓存副作用** → 明确判定「无真实业务逻辑」。

2. **`audit_handler.go:30-217`**：`queryInt`（`:20-27`）仅解析 `pageNum/pageSize` 两个 query 参数；除分页包装外全部固定返回 `nil`/`[]any{}`/`map[string]any{...}` 或 HTTP 200 + code 500 `"黑名单记录不存在"`（`:104-106`）、`"限流配置不存在"`（`:177-179`）、`"告警不存在"`（`:206-208`）；`h.svc`（`*service.AuditService`）声明但未调用。

3. **`exception_handler.go:20-289`**：部分方法解析 `:id` 与 JSON body（`:25-29,38-52,61-78,80-96,98-113,214-249`），随后调用 `h.svc.*` 的桩方法；`GetDetail` 在 `ExceptionService.GetException` 返回 `apperr.Internal("异常记录不存在")` 后输出 HTTP 200 / code 500 / `"异常记录不存在"`（`:30-33`）；`RuleVersions`/`UpdateRule`/`DeleteRule` 输出 HTTP 200 / code 500（`:171-178,191-197,199-206`）。**参数绑定只是「仅签名」，无持久化/规则匹配/补偿/通知副作用**。

4. **`compliance_handler.go:14-141`**：`ComplianceHandler struct{}` 无依赖，46 个方法全为单行固定返回；18 个宠物合规方法固定 HTTP 200 / code 401 / `"未授权访问"`（`:91-141`）。

5. **`middleware/error.go:14-27`**：仅处理 `c.Errors`（`c.Next()` 之后），不捕获 handler 内部直接 `response.Error`/`response.Success` 的返回；非 `apperr.Error` 统一 HTTP 500 `"Internal Server Error"`，不区分 Java 的 13 类异常与 `"系统内部错误: " + ex.getMessage()`。

6. **鉴权前置**：`router.go:153-154` `exc` 组、`router.go:542-546` `comp` 组、`router.go:2220-2221` `risk` 组均挂 `JWTAuth` + `RoleByPath()`；Java 侧 217 个端点中 211 个带方法级 `@PreAuthorize("hasRole('ADMIN')")`，Go 侧无 `@PreAuthorize` 等价物，仅按 URL 前缀粗粒度判角色。

### 3.2 217 个对外端点逐项对照

| Java 端点（源码:行号，方法名） | 输入 | Java 输出/逻辑/副作用（真实方法体摘要） | 对应 Go（router.go 行号） | Go 输出/逻辑/副作用 | 判定 |
|---|---|---|---|---|---|
| `POST /api/v1/compliance/check` (`controller/ComplianceController.java:27`, `checkCompliance`) | @RequestBody ComplianceCheckRequest request | `{ return complianceService.checkCompliance(request); }` | `router.go:548` `complianceHandler.CheckCompliance` | `compliance_handler.go:14-14` `CheckCompliance` → response.Success(c, "success", nil) | **缺失** |
| `POST /api/v1/compliance/report` (`controller/ComplianceController.java:34`, `generateComplianceReport`) | @RequestBody ComplianceReportRequest request | `{ return complianceService.generateComplianceReport(request); }` | `router.go:549` `complianceHandler.ComplianceReport` | `compliance_handler.go:15-15` `ComplianceReport` → response.Success(c, "success", nil) | **缺失** |
| `GET /api/v1/compliance/region/{regionCode}` (`controller/ComplianceController.java:42`, `getComplianceByRegion`) | @PathVariable String regionCode | `{ return complianceService.getComplianceByRegion(regionCode); }` | `router.go:552` `complianceHandler.ComplianceRegion` | `compliance_handler.go:16-16` `ComplianceRegion` → response.Success(c, "success", nil) | **缺失** |
| `PUT /api/v1/compliance/{id}` (`controller/ComplianceController.java:50`, `updateComplianceConfig`) | @PathVariable Long id, @RequestParam String rules | `{ return complianceService.updateComplianceConfig(id, rules); }` | `router.go:550` `complianceHandler.UpdateCompliance` | `compliance_handler.go:17-17` `UpdateCompliance` → response.Success(c, "success", nil) | **缺失** |
| `GET /api/admin/operations/compliance-policies` (`controller/CompliancePolicyController.java:31`, `getAllPolicies`) | 无 | `{ try { List<CompliancePolicyDTO> policies = compliancePolicyService.getAllPolicies(); return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResp …` | `router.go:560` `complianceHandler.ListCompliancePolicies` | `compliance_handler.go:20-22` `ListCompliancePolicies` → response.Success(c, "success", []any{}) | **缺失** |
| `GET /api/admin/operations/compliance-policies/{id}` (`controller/CompliancePolicyController.java:44`, `getPolicyById`) | @PathVariable Integer id | `{ try { CompliancePolicyDTO policy = compliancePolicyService.getPolicyById(id); return ResponseEntity.ok(ApiResponse.success("获取合规政策详情成功", policy)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResponse.erro …` | `router.go:561` `complianceHandler.GetCompliancePolicy` | `compliance_handler.go:23-23` `GetCompliancePolicy` → response.Success(c, "success", nil) | **缺失** |
| `POST /api/admin/operations/compliance-policies` (`controller/CompliancePolicyController.java:58`, `createPolicy`) | @Valid @RequestBody CompliancePolicyDTO dto | `{ try { CompliancePolicyDTO policy = compliancePolicyService.createPolicy(dto); return ResponseEntity.ok(ApiResponse.success("合规政策创建成功", policy)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResponse.error( …` | `router.go:562` `complianceHandler.CreateCompliancePolicy` | `compliance_handler.go:24-26` `CreateCompliancePolicy` → response.Success(c, "合规政策创建成功", nil) | **缺失** |
| `PUT /api/admin/operations/compliance-policies/{id}` (`controller/CompliancePolicyController.java:72`, `updatePolicy`) | @PathVariable Integer id, @Valid @RequestBody CompliancePolicyDTO dto | `{ try { CompliancePolicyDTO policy = compliancePolicyService.updatePolicy(id, dto); return ResponseEntity.ok(ApiResponse.success("合规政策更新成功", policy)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResponse.er …` | `router.go:563` `complianceHandler.UpdateCompliancePolicy` | `compliance_handler.go:27-29` `UpdateCompliancePolicy` → response.Success(c, "合规政策更新成功", nil) | **缺失** |
| `DELETE /api/admin/operations/compliance-policies/{id}` (`controller/CompliancePolicyController.java:87`, `deletePolicy`) | @PathVariable Integer id | `{ try { compliancePolicyService.deletePolicy(id); return ResponseEntity.ok(ApiResponse.success("合规政策删除成功", null)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除合规政策失败：" + e.getMessage( …` | `router.go:564` `complianceHandler.DeleteCompliancePolicy` | `compliance_handler.go:30-32` `DeleteCompliancePolicy` → response.Success(c, "合规政策删除成功", nil) | **缺失** |
| `GET /api/admin/operations/compliance-policies/type/{policyType}` (`controller/CompliancePolicyController.java:101`, `getPoliciesByType`) | @PathVariable String policyType | `{ try { List<CompliancePolicyDTO> policies = compliancePolicyService.getPoliciesByType(policyType); return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies)); } catch (Exception e) { return ResponseEntity.badRequest()  …` | `router.go:565` `complianceHandler.CompliancePoliciesByType` | `compliance_handler.go:33-35` `CompliancePoliciesByType` → response.Success(c, "success", []any{}) | **缺失** |
| `POST /api/admin/operations/compliance-policies/{id}/publish` (`controller/CompliancePolicyController.java:115`, `publishPolicy`) | @PathVariable Integer id | `{ try { compliancePolicyService.publishPolicy(id); return ResponseEntity.ok(ApiResponse.success("合规政策发布成功", null)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发布合规政策失败：" + e.getMessage …` | `router.go:566` `complianceHandler.PublishCompliancePolicy` | `compliance_handler.go:36-38` `PublishCompliancePolicy` → response.Success(c, "合规政策发布成功", nil) | **缺失** |
| `GET /api/admin/operations/compliance-policies/latest/{policyType}` (`controller/CompliancePolicyController.java:129`, `getLatestPolicyByType`) | @PathVariable String policyType | `{ try { CompliancePolicyDTO policy = compliancePolicyService.getLatestPolicyByType(policyType); return ResponseEntity.ok(ApiResponse.success("获取最新合规政策成功", policy)); } catch (Exception e) { return ResponseEntity.badRequest() .body( …` | `router.go:567` `complianceHandler.LatestCompliancePolicy` | `compliance_handler.go:39-41` `LatestCompliancePolicy` → response.Success(c, "success", nil) | **缺失** |
| `DELETE /api/admin/operations/compliance-policies/batch` (`controller/CompliancePolicyController.java:142`, `batchDeletePolicies`) | @RequestBody List<Integer> ids | `{ try { compliancePolicyService.batchDeletePolicies(ids); return ResponseEntity.ok(ApiResponse.success("批量删除合规政策成功", null)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResponse.error(400, "批量删除合规政策失败：" + e …` | `router.go:568` `complianceHandler.BatchDeleteCompliancePolicies` | `compliance_handler.go:42-44` `BatchDeleteCompliancePolicies` → response.Success(c, "批量删除合规政策成功", nil) | **缺失** |
| `POST /api/admin/operations/compliance-policies/consents` (`controller/CompliancePolicyController.java:156`, `savePolicyConsent`) | @Valid @RequestBody PolicyConsentDTO dto | `{ try { compliancePolicyService.savePolicyConsent(dto); return ResponseEntity.ok(ApiResponse.success("保存政策同意成功", null)); } catch (Exception e) { return ResponseEntity.badRequest() .body(ApiResponse.error(400, "保存政策同意失败：" + e.getMe …` | `router.go:577` `complianceHandler.SaveComplianceConsent` | `compliance_handler.go:45-47` `SaveComplianceConsent` → response.Success(c, "保存政策同意成功", nil) | **缺失** |
| `GET /api/admin/operations/compliance-policies/consents/user/{userId}` (`controller/CompliancePolicyController.java:169`, `getUserPolicyConsents`) | @PathVariable Integer userId | `{ try { List<PolicyConsentDTO> consents = compliancePolicyService.getUserPolicyConsents(userId); return ResponseEntity.ok(ApiResponse.success("获取用户政策同意记录成功", consents)); } catch (Exception e) { return ResponseEntity.badRequest() . …` | `router.go:569` `complianceHandler.UserComplianceConsents` | `compliance_handler.go:48-50` `UserComplianceConsents` → response.Success(c, "success", []any{}) | **缺失** |
| `GET /api/admin/operations/compliance-policies/consents` (`controller/CompliancePolicyController.java:183`, `getAllPolicyConsents`) | 无 | `{ try { List<PolicyConsentDTO> consents = compliancePolicyService.getAllPolicyConsents(); return ResponseEntity.ok(ApiResponse.success("获取所有政策同意记录成功", consents)); } catch (Exception e) { return ResponseEntity.badRequest() .body(Ap …` | `router.go:570` `complianceHandler.AllComplianceConsents` | `compliance_handler.go:51-53` `AllComplianceConsents` → response.Success(c, "success", []any{}) | **缺失** |
| `GET /api/admin/risk/dashboard/overview` (`controller/api/risk/RiskDashboardController.java:34`, `getOverview`) | @RequestParam(defaultValue = "day") String dimension | `{ try { Map<String, Object> overview = riskDashboardService.getOverview(dimension); return ApiResponse.success(overview); } catch (Exception e) { log.error("获取风控首页统计概览失败", e); return ApiResponse.error("获取统计概览失败：" + e.getMessage()) …` | `router.go:2250` `riskHandler.Handle` | `risk_handler.go:172` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/trend` (`controller/api/risk/RiskDashboardController.java:57`, `getRiskTrend`) | @RequestParam String startTime, @RequestParam String endTime, @RequestParam(defaultValue = "day") String timeGranularity, @RequestParam(required = false) String riskType | `{ try { Map<String, Object> trend = riskDashboardService.getRiskTrend(startTime, endTime, timeGranularity, riskType); return ApiResponse.success(trend); } catch (Exception e) { log.error("获取风险趋势分析失败", e); return ApiResponse.error( …` | `router.go:2251` `riskHandler.Handle` | `risk_handler.go:173` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/distribution` (`controller/api/risk/RiskDashboardController.java:82`, `getRiskDistribution`) | @RequestParam(defaultValue = "type") String dimension, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> distribution = riskDashboardService.getRiskDistribution(dimension, startTime, endTime); return ApiResponse.success(distribution); } catch (Exception e) { log.error("获取风险分布统计失败", e); return ApiResponse.e …` | `router.go:2252` `riskHandler.Handle` | `risk_handler.go:174` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/pending-list` (`controller/api/risk/RiskDashboardController.java:106`, `getPendingRiskList`) | @RequestParam(defaultValue = "10") Integer limit, @RequestParam(required = false) String riskType | `{ try { List<Map<String, Object>> pendingList = riskDashboardService.getPendingRiskList(limit, riskType); return ApiResponse.success(pendingList); } catch (Exception e) { log.error("获取待处理风险列表失败", e); return ApiResponse.error("获取待处 …` | `router.go:2253` `riskHandler.Handle` | `risk_handler.go:175` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/transaction-stats` (`controller/api/risk/RiskDashboardController.java:129`, `getTransactionStats`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> stats = riskDashboardService.getTransactionStats(startTime, endTime); return ApiResponse.success(stats); } catch (Exception e) { log.error("获取交易风控统计失败", e); return ApiResponse.error("获取交易风控统计失败：" + e.ge …` | `router.go:2254` `riskHandler.Handle` | `risk_handler.go:176` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/content-stats` (`controller/api/risk/RiskDashboardController.java:152`, `getContentStats`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> stats = riskDashboardService.getContentStats(startTime, endTime); return ApiResponse.success(stats); } catch (Exception e) { log.error("获取内容风控统计失败", e); return ApiResponse.error("获取内容风控统计失败：" + e.getMes …` | `router.go:2255` `riskHandler.Handle` | `risk_handler.go:177` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/qualification-stats` (`controller/api/risk/RiskDashboardController.java:175`, `getQualificationStats`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> stats = riskDashboardService.getQualificationStats(startTime, endTime); return ApiResponse.success(stats); } catch (Exception e) { log.error("获取资质风控统计失败", e); return ApiResponse.error("获取资质风控统计失败：" + e. …` | `router.go:2256` `riskHandler.Handle` | `risk_handler.go:178` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/data-stats` (`controller/api/risk/RiskDashboardController.java:198`, `getDataStats`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> stats = riskDashboardService.getDataStats(startTime, endTime); return ApiResponse.success(stats); } catch (Exception e) { log.error("获取数据风控统计失败", e); return ApiResponse.error("获取数据风控统计失败：" + e.getMessag …` | `router.go:2257` `riskHandler.Handle` | `risk_handler.go:179` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/security-stats` (`controller/api/risk/RiskDashboardController.java:221`, `getSecurityStats`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> stats = riskDashboardService.getSecurityStats(startTime, endTime); return ApiResponse.success(stats); } catch (Exception e) { log.error("获取安全风控统计失败", e); return ApiResponse.error("获取安全风控统计失败：" + e.getMe …` | `router.go:2258` `riskHandler.Handle` | `risk_handler.go:180` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/warning-stats` (`controller/api/risk/RiskDashboardController.java:244`, `getWarningStats`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> stats = riskDashboardService.getWarningStats(startTime, endTime); return ApiResponse.success(stats); } catch (Exception e) { log.error("获取预警统计失败", e); return ApiResponse.error("获取预警统计失败：" + e.getMessage …` | `router.go:2259` `riskHandler.Handle` | `risk_handler.go:181` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/level-distribution` (`controller/api/risk/RiskDashboardController.java:267`, `getLevelDistribution`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> distribution = riskDashboardService.getLevelDistribution(startTime, endTime); return ApiResponse.success(distribution); } catch (Exception e) { log.error("获取风险等级分布失败", e); return ApiResponse.error("获取风险 …` | `router.go:2260` `riskHandler.Handle` | `risk_handler.go:182` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/handle-efficiency` (`controller/api/risk/RiskDashboardController.java:290`, `getHandleEfficiency`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> efficiency = riskDashboardService.getHandleEfficiency(startTime, endTime); return ApiResponse.success(efficiency); } catch (Exception e) { log.error("获取处理时效统计失败", e); return ApiResponse.error("获取处理时效统计失 …` | `router.go:2261` `riskHandler.Handle` | `risk_handler.go:183` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/top-sources` (`controller/api/risk/RiskDashboardController.java:313`, `getTopSources`) | @RequestParam(defaultValue = "10") Integer limit, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { List<Map<String, Object>> topSources = riskDashboardService.getTopSources(limit, startTime, endTime); return ApiResponse.success(topSources); } catch (Exception e) { log.error("获取 Top 风险来源统计失败", e); return ApiResponse.erro …` | `router.go:2262` `riskHandler.Handle` | `risk_handler.go:184` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/admin/risk/dashboard/realtime-activities` (`controller/api/risk/RiskDashboardController.java:337`, `getRealtimeActivities`) | @RequestParam(defaultValue = "20") Integer limit | `{ try { List<Map<String, Object>> activities = riskDashboardService.getRealtimeActivities(limit); return ApiResponse.success(activities); } catch (Exception e) { log.error("获取实时风险动态失败", e); return ApiResponse.error("获取实时风险动态失败：" + …` | `router.go:2263` `riskHandler.Handle` | `risk_handler.go:185` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/admin/risk/qualification/audit-list` (`controller/api/risk/RiskQualificationController.java:37`, `getAuditList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String qualificationType, @RequestParam(required = false) String auditStatus, @RequestParam(required = false) Long merchantId, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<MerchantQualification> result = merchantQualificationService.getAuditList(page, size, qualificationType, auditStatus, merchantId, startTime, endTime); return ApiResponse.success(result); } catch (Exception e) {  …` | `router.go:2264` `riskHandler.Handle` | `risk_handler.go:186` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/qualification/{id}` (`controller/api/risk/RiskQualificationController.java:66`, `getDetail`) | @PathVariable Long id | `{ try { MerchantQualification qualification = merchantQualificationService.getDetail(id); if (qualification == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(qualification); } catch (Exception e) { log.err …` | `router.go:2265` `riskHandler.Handle` | `risk_handler.go:187` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/qualification/audit` (`controller/api/risk/RiskQualificationController.java:92`, `auditQualification`) | @Valid @RequestBody QualificationAuditRequest request | `{ try { merchantQualificationService.auditQualification(request); return ApiResponse.success("审核成功"); } catch (Exception e) { log.error("审核资质失败", e); return ApiResponse.error("审核失败：" + e.getMessage()); } }` | `router.go:2266` `riskHandler.Handle` | `risk_handler.go:188` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "审核成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/qualification/expiring-list` (`controller/api/risk/RiskQualificationController.java:115`, `getExpiringList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(defaultValue = "30") Integer days | `{ try { PageResult<MerchantQualification> result = merchantQualificationService.getExpiringList(page, size, days); return ApiResponse.success(result); } catch (Exception e) { log.error("获取资质到期提醒列表失败", e); return ApiResponse.error( …` | `router.go:2267` `riskHandler.Handle` | `risk_handler.go:189` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/qualification/expired-list` (`controller/api/risk/RiskQualificationController.java:139`, `getExpiredList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) Long merchantId | `{ try { PageResult<MerchantQualification> result = merchantQualificationService.getExpiredList(page, size, merchantId); return ApiResponse.success(result); } catch (Exception e) { log.error("获取已过期资质列表失败", e); return ApiResponse.er …` | `router.go:2268` `riskHandler.Handle` | `risk_handler.go:190` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/qualification/fake-list` (`controller/api/risk/RiskQualificationController.java:163`, `getFakeList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) Long merchantId, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<MerchantQualification> result = merchantQualificationService.getFakeList(page, size, merchantId, startTime, endTime); return ApiResponse.success(result); } catch (Exception e) { log.error("获取虚假资质列表失败", e); retur …` | `router.go:2269` `riskHandler.Handle` | `risk_handler.go:191` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/admin/risk/qualification/mark-fake` (`controller/api/risk/RiskQualificationController.java:189`, `markFakeQualification`) | @RequestParam Long id, @RequestParam String reason, @RequestParam(required = false) String remark | `{ try { merchantQualificationService.markFakeQualification(id, reason, remark); return ApiResponse.success("标记成功"); } catch (Exception e) { log.error("标记虚假资质失败", e); return ApiResponse.error("标记失败：" + e.getMessage()); } }` | `router.go:2270` `riskHandler.Handle` | `risk_handler.go:192` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "标记成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/qualification/cancel-fake` (`controller/api/risk/RiskQualificationController.java:214`, `cancelFakeQualification`) | @RequestParam Long id, @RequestParam(required = false) String reason | `{ try { merchantQualificationService.cancelFakeQualification(id, reason); return ApiResponse.success("取消成功"); } catch (Exception e) { log.error("取消虚假资质标记失败", e); return ApiResponse.error("取消失败：" + e.getMessage()); } }` | `router.go:2271` `riskHandler.Handle` | `risk_handler.go:193` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "取消成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/qualification/statistics` (`controller/api/risk/RiskQualificationController.java:238`, `getStatistics`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> statistics = merchantQualificationService.getStatistics(startTime, endTime); return ApiResponse.success(statistics); } catch (Exception e) { log.error("获取资质统计失败", e); return ApiResponse.error("获取资质统计失败： …` | `router.go:2272` `riskHandler.Handle` | `risk_handler.go:194` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/admin/risk/qualification/batch-audit` (`controller/api/risk/RiskQualificationController.java:261`, `batchAuditQualification`) | @RequestBody List<Long> ids, @RequestParam String auditResult, @RequestParam(required = false) String auditRemark | `{ try { merchantQualificationService.batchAuditQualification(ids, auditResult, auditRemark); return ApiResponse.success("批量审核成功"); } catch (Exception e) { log.error("批量审核资质失败", e); return ApiResponse.error("批量审核失败：" + e.getMessage …` | `router.go:2273` `riskHandler.Handle` | `risk_handler.go:195` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "批量审核成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/qualification/send-expire-notice` (`controller/api/risk/RiskQualificationController.java:286`, `sendExpireNotice`) | @RequestParam Long id | `{ try { merchantQualificationService.sendExpireNotice(id); return ApiResponse.success("发送成功"); } catch (Exception e) { log.error("发送到期提醒通知失败", e); return ApiResponse.error("发送失败：" + e.getMessage()); } }` | `router.go:2274` `riskHandler.Handle` | `risk_handler.go:196` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "发送成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/rules/list` (`controller/api/risk/RiskRuleController.java:41`, `getRiskRuleList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String ruleType, @RequestParam(required = false) String ruleLevel, @RequestParam(required = false) String status, @RequestParam(required = false) String keyword | `{ try { Page<RiskRule> mpPage = new Page<>(page, size); Boolean enabled = "enabled".equals(status) ? true : ("disabled".equals(status) ? false : null); Page<RiskRule> result = riskRuleService.getRules(mpPage, ruleType, enabled); P …` | `router.go:2275` `riskHandler.Handle` | `risk_handler.go:197` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "获取风控规则列表失败：Cannot invoke \\"java.lang.Boolean.booleanValue()\\"" / null（固定） | **偏差** |
| `GET /api/admin/risk/rules/{id}` (`controller/api/risk/RiskRuleController.java:74`, `getRiskRuleDetail`) | @PathVariable Long id | `{ try { RiskRule rule = riskRuleService.getById(id.intValue()); if (rule == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(rule); } catch (Exception e) { log.error("获取风控规则详情失败，ID: {}", id, e); return ApiRe …` | `router.go:2276` `riskHandler.Handle` | `risk_handler.go:198` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/rules` (`controller/api/risk/RiskRuleController.java:97`, `createRiskRule`) | @Valid @RequestBody RiskRuleRequest request | `{ try { boolean success = riskRuleService.createRule( request.getRuleCode(), request.getRuleName(), request.getRuleType(), request.getExpression(), request.getAction(), request.getPriority() != null ? request.getPriority() : 0, re …` | `router.go:2277` `riskHandler.Handle` | `risk_handler.go:199` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "创建失败" / null（固定） | **偏差** |
| `PUT /api/admin/risk/rules/{id}` (`controller/api/risk/RiskRuleController.java:128`, `updateRiskRule`) | @PathVariable Long id, @Valid @RequestBody RiskRuleRequest request | `{ try { boolean success = riskRuleService.updateRule( id.intValue(), request.getRuleName(), request.getRuleExpression(), request.getAction(), request.getPriority() != null ? request.getPriority() : 0, request.getEnabled() != null  …` | `router.go:2278` `riskHandler.Handle` | `risk_handler.go:200` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "更新失败" / null（固定） | **偏差** |
| `DELETE /api/admin/risk/rules/{id}` (`controller/api/risk/RiskRuleController.java:160`, `deleteRiskRule`) | @PathVariable Long id | `{ try { riskRuleService.deleteRule(id.intValue()); return ApiResponse.success("删除成功"); } catch (Exception e) { log.error("删除风控规则失败，ID: {}", id, e); return ApiResponse.error("删除失败：" + e.getMessage()); } }` | `router.go:2279` `riskHandler.Handle` | `risk_handler.go:201` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "删除成功" / null（固定） | **缺失** |
| `DELETE /api/admin/risk/rules/batch` (`controller/api/risk/RiskRuleController.java:180`, `batchDeleteRiskRule`) | @RequestBody List<Long> ids | `{ try { for (Long id : ids) { riskRuleService.deleteRule(id.intValue()); } return ApiResponse.success("批量删除成功"); } catch (Exception e) { log.error("批量删除风控规则失败", e); return ApiResponse.error("批量删除失败：" + e.getMessage()); } }` | `router.go:2280` `riskHandler.Handle` | `risk_handler.go:202` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "批量删除成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/rules/{id}/enable` (`controller/api/risk/RiskRuleController.java:202`, `enableRiskRule`) | @PathVariable Long id | `{ try { riskRuleService.toggleRule(id.intValue(), true); return ApiResponse.success("启用成功"); } catch (Exception e) { log.error("启用风控规则失败，ID: {}", id, e); return ApiResponse.error("启用失败：" + e.getMessage()); } }` | `router.go:2281` `riskHandler.Handle` | `risk_handler.go:203` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "启用成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/rules/{id}/disable` (`controller/api/risk/RiskRuleController.java:222`, `disableRiskRule`) | @PathVariable Long id | `{ try { riskRuleService.toggleRule(id.intValue(), false); return ApiResponse.success("禁用成功"); } catch (Exception e) { log.error("禁用风控规则失败，ID: {}", id, e); return ApiResponse.error("禁用失败：" + e.getMessage()); } }` | `router.go:2282` `riskHandler.Handle` | `risk_handler.go:204` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "禁用成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/rules/model/list` (`controller/api/risk/RiskRuleController.java:242`, `getRiskModelList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String modelType, @RequestParam(required = false) String status | `{ try { com.petshop.dto.risk.RiskRuleRequest modelRequest = new com.petshop.dto.risk.RiskRuleRequest(); modelRequest.setPageNum(page); modelRequest.setPageSize(size); modelRequest.setRuleType(modelType); modelRequest.setStatus(sta …` | `router.go:2283` `riskHandler.Handle` | `risk_handler.go:205` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/rules/model/{id}` (`controller/api/risk/RiskRuleController.java:270`, `getRiskModelDetail`) | @PathVariable Long id | `{ try { RiskModel model = riskModelService.getById(id); if (model == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(model); } catch (Exception e) { log.error("获取风控模型详情失败，ID: {}", id, e); return ApiResponse …` | `router.go:2284` `riskHandler.Handle` | `risk_handler.go:206` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/rules/model` (`controller/api/risk/RiskRuleController.java:293`, `createRiskModel`) | @Valid @RequestBody RiskModel model | `{ try { riskModelService.create(model); return ApiResponse.success("创建成功"); } catch (Exception e) { log.error("创建风控模型失败", e); return ApiResponse.error("创建失败：" + e.getMessage()); } }` | `router.go:2285` `riskHandler.Handle` | `risk_handler.go:207` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "创建成功" / null（固定） | **缺失** |
| `PUT /api/admin/risk/rules/model/{id}` (`controller/api/risk/RiskRuleController.java:313`, `updateRiskModel`) | @PathVariable Long id, @Valid @RequestBody RiskModel model | `{ try { model.setId(id); riskModelService.update(model); return ApiResponse.success("更新成功"); } catch (Exception e) { log.error("更新风控模型失败，ID: {}", id, e); return ApiResponse.error("更新失败：" + e.getMessage()); } }` | `router.go:2286` `riskHandler.Handle` | `risk_handler.go:208` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "更新成功" / null（固定） | **缺失** |
| `DELETE /api/admin/risk/rules/model/{id}` (`controller/api/risk/RiskRuleController.java:336`, `deleteRiskModel`) | @PathVariable Long id | `{ try { riskModelService.delete(id); return ApiResponse.success("删除成功"); } catch (Exception e) { log.error("删除风控模型失败，ID: {}", id, e); return ApiResponse.error("删除失败：" + e.getMessage()); } }` | `router.go:2287` `riskHandler.Handle` | `risk_handler.go:209` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "删除成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/rules/model/{id}/train` (`controller/api/risk/RiskRuleController.java:356`, `trainRiskModel`) | @PathVariable Long id | `{ try { riskModelService.trainModel(id); return ApiResponse.success("训练成功"); } catch (Exception e) { log.error("训练风控模型失败，ID: {}", id, e); return ApiResponse.error("训练失败：" + e.getMessage()); } }` | `router.go:2288` `riskHandler.Handle` | `risk_handler.go:210` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "训练成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/rules/model/{id}/deploy` (`controller/api/risk/RiskRuleController.java:376`, `deployRiskModel`) | @PathVariable Long id | `{ try { riskModelService.deployModel(id); return ApiResponse.success("部署成功"); } catch (Exception e) { log.error("部署风控模型失败，ID: {}", id, e); return ApiResponse.error("部署失败：" + e.getMessage()); } }` | `router.go:2289` `riskHandler.Handle` | `risk_handler.go:211` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "部署成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/rules/statistics` (`controller/api/risk/RiskRuleController.java:396`, `getStatistics`) | 无 | `{ try { List<RiskRule> allRules = riskRuleService.list(); Map<String, Object> statistics = new HashMap<>(); statistics.put("totalRules", allRules.size()); statistics.put("enabledRules", allRules.stream().filter(r -> Boolean.TRUE.e …` | `router.go:2290` `riskHandler.Handle` | `risk_handler.go:212` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/admin/risk/rules/{id}/test` (`controller/api/risk/RiskRuleController.java:422`, `testRiskRule`) | @PathVariable Long id, @RequestBody Map<String, Object> testData | `{ try { Map<String, Object> result = new HashMap<>(); result.put("ruleId", id); result.put("testData", testData); result.put("matched", true); result.put("message", "规则测试成功"); return ApiResponse.success(result); } catch (Exception …` | `router.go:2291` `riskHandler.Handle` | `risk_handler.go:213` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/admin/risk/security/event/list` (`controller/api/risk/RiskSecurityController.java:46`, `getSecurityEventList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String eventType, @RequestParam(required = false) String eventLevel, @RequestParam(required = false) String handleStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<SecurityEvent> result = securityEventService.getList(page, size, eventType, eventLevel, handleStatus, startTime, endTime); return ApiResponse.success(result); } catch (Exception e) { log.error("获取安全事件列表失败", e);  …` | `router.go:2292` `riskHandler.Handle` | `risk_handler.go:214` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/event/{id}` (`controller/api/risk/RiskSecurityController.java:75`, `getSecurityEventDetail`) | @PathVariable Long id | `{ try { SecurityEvent event = securityEventService.getDetail(id); if (event == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(event); } catch (Exception e) { log.error("获取安全事件详情失败，ID: {}", id, e); return A …` | `router.go:2293` `riskHandler.Handle` | `risk_handler.go:215` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/security/event/handle` (`controller/api/risk/RiskSecurityController.java:101`, `handleSecurityEvent`) | @RequestParam Long id, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `{ try { securityEventService.handleSecurityEvent(id, handleType, handleRemark); return ApiResponse.success("处理成功"); } catch (Exception e) { log.error("处理安全事件失败", e); return ApiResponse.error("处理失败：" + e.getMessage()); } }` | `router.go:2294` `riskHandler.Handle` | `risk_handler.go:216` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "处理成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/login-log/list` (`controller/api/risk/RiskSecurityController.java:126`, `getLoginLogList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) Long userId, @RequestParam(required = false) String username, @RequestParam(required = false) String loginStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime, @RequestParam(required = false) String ipAddress | `{ try { PageResult<LoginLog> result = loginLogService.getList(page, size, userId, username, loginStatus, startTime, endTime, ipAddress); return ApiResponse.success(result); } catch (Exception e) { log.error("获取登录记录列表失败", e); retur …` | `router.go:2295` `riskHandler.Handle` | `risk_handler.go:217` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/login-log/abnormal-list` (`controller/api/risk/RiskSecurityController.java:155`, `getAbnormalLoginLogList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String abnormalType, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<LoginLog> result = loginLogService.getAbnormalList(page, size, abnormalType, startTime, endTime); return ApiResponse.success(result); } catch (Exception e) { log.error("获取异常登录记录列表失败", e); return ApiResponse.erro …` | `router.go:2296` `riskHandler.Handle` | `risk_handler.go:218` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/attack/list` (`controller/api/risk/RiskSecurityController.java:181`, `getAttackRecordList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String attackType, @RequestParam(required = false) String interceptStatus, @RequestParam(required = false) String riskLevel, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<AttackRecord> result = attackRecordService.getList(page, size, attackType, interceptStatus, riskLevel, startTime, endTime); return ApiResponse.success(result); } catch (Exception e) { log.error("获取攻击记录列表失败", e); …` | `router.go:2297` `riskHandler.Handle` | `risk_handler.go:219` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/attack/{id}` (`controller/api/risk/RiskSecurityController.java:209`, `getAttackRecordDetail`) | @PathVariable Long id | `{ try { AttackRecord attackRecord = attackRecordService.getDetail(id); if (attackRecord == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(attackRecord); } catch (Exception e) { log.error("获取攻击记录详情失败，ID: {} …` | `router.go:2298` `riskHandler.Handle` | `risk_handler.go:220` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/security/attack/block-ip` (`controller/api/risk/RiskSecurityController.java:235`, `blockIp`) | @RequestParam String ipAddress, @RequestParam Integer blockDuration, @RequestParam(required = false) String reason | `{ try { attackRecordService.blockIp(ipAddress, blockDuration, reason); return ApiResponse.success("添加成功"); } catch (Exception e) { log.error("添加 IP 黑名单失败", e); return ApiResponse.error("添加失败：" + e.getMessage()); } }` | `router.go:2299` `riskHandler.Handle` | `risk_handler.go:221` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "添加成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/vulnerability/list` (`controller/api/risk/RiskSecurityController.java:260`, `getVulnerabilityRecordList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String severityLevel, @RequestParam(required = false) String fixStatus, @RequestParam(required = false) String vulnerabilityType | `{ try { PageResult<VulnerabilityRecord> result = vulnerabilityRecordService.getList(page, size, severityLevel, fixStatus, vulnerabilityType); return ApiResponse.success(result); } catch (Exception e) { log.error("获取漏洞记录列表失败", e);  …` | `router.go:2300` `riskHandler.Handle` | `risk_handler.go:222` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/vulnerability/{id}` (`controller/api/risk/RiskSecurityController.java:286`, `getVulnerabilityRecordDetail`) | @PathVariable Long id | `{ try { VulnerabilityRecord vulnerability = vulnerabilityRecordService.getDetail(id); if (vulnerability == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(vulnerability); } catch (Exception e) { log.error(" …` | `router.go:2301` `riskHandler.Handle` | `risk_handler.go:223` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/security/vulnerability/fix` (`controller/api/risk/RiskSecurityController.java:312`, `fixVulnerability`) | @RequestParam Long id, @RequestParam String fixStatus, @RequestParam(required = false) String fixRemark | `{ try { vulnerabilityRecordService.fixVulnerability(id, fixStatus, fixRemark); return ApiResponse.success("更新成功"); } catch (Exception e) { log.error("更新漏洞修复状态失败", e); return ApiResponse.error("更新失败：" + e.getMessage()); } }` | `router.go:2302` `riskHandler.Handle` | `risk_handler.go:224` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "更新成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/security/vulnerability/scan` (`controller/api/risk/RiskSecurityController.java:337`, `executeVulnerabilityScan`) | @RequestParam String scanType, @RequestParam(required = false) String scanScope | `{ try { vulnerabilityRecordService.executeVulnerabilityScan(scanType, scanScope); return ApiResponse.success("扫描已启动"); } catch (Exception e) { log.error("执行漏洞扫描失败", e); return ApiResponse.error("扫描失败：" + e.getMessage()); } }` | `router.go:2303` `riskHandler.Handle` | `risk_handler.go:225` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "扫描已启动" / null（固定） | **缺失** |
| `GET /api/admin/risk/security/statistics` (`controller/api/risk/RiskSecurityController.java:361`, `getStatistics`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> statistics = securityEventService.getStatistics(startTime, endTime); return ApiResponse.success(statistics); } catch (Exception e) { log.error("获取安全统计失败", e); return ApiResponse.error("获取安全统计失败：" + e.ge …` | `router.go:2304` `riskHandler.Handle` | `risk_handler.go:226` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/admin/risk/security/event/batch-handle` (`controller/api/risk/RiskSecurityController.java:384`, `batchHandleSecurityEvent`) | @RequestBody List<Long> ids, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `{ try { securityEventService.batchHandleSecurityEvent(ids, handleType, handleRemark); return ApiResponse.success("批量处理成功"); } catch (Exception e) { log.error("批量处理安全事件失败", e); return ApiResponse.error("批量处理失败：" + e.getMessage());  …` | `router.go:2305` `riskHandler.Handle` | `risk_handler.go:227` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "批量处理成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/transactions/list` (`controller/api/risk/RiskTransactionController.java:39`, `getList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String riskType, @RequestParam(required = false) String riskLevel, @RequestParam(required = false) String handleStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime, @RequestParam(required = false) String keyword | `{ try { RiskTransactionQueryRequest queryRequest = new RiskTransactionQueryRequest(); queryRequest.setPage(page); queryRequest.setSize(size); queryRequest.setRiskType(riskType); queryRequest.setRiskLevel(riskLevel); queryRequest.s …` | `router.go:2306` `riskHandler.Handle` | `risk_handler.go:228` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/transactions/{id}` (`controller/api/risk/RiskTransactionController.java:79`, `getDetail`) | @PathVariable Long id | `{ try { RiskTransactionRecord riskTransaction = riskTransactionService.getDetail(id); if (riskTransaction == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(riskTransaction); } catch (Exception e) { log.err …` | `router.go:2307` `riskHandler.Handle` | `risk_handler.go:229` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/transactions/handle` (`controller/api/risk/RiskTransactionController.java:105`, `handleRisk`) | @Valid @RequestBody RiskTransactionHandleRequest request | `{ try { riskTransactionService.handleRisk(request.getId(), request.getHandleType(), request.getHandleResult(), request.getHandleRemark(), request.getHandlerId()); return ApiResponse.success("处理成功"); } catch (Exception e) { log.err …` | `router.go:2308` `riskHandler.Handle` | `risk_handler.go:230` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "处理成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/transactions/brush-list` (`controller/api/risk/RiskTransactionController.java:128`, `getBrushList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String detectStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<RiskTransactionRecord> result = riskTransactionService.getBrushList(page, size, detectStatus, startTime, endTime); return ApiResponse.success(result); } catch (Exception e) { log.error("获取刷单检测列表失败", e); return A …` | `router.go:2309` `riskHandler.Handle` | `risk_handler.go:231` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/transactions/malicious-list` (`controller/api/risk/RiskTransactionController.java:154`, `getMaliciousList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String maliciousType, @RequestParam(required = false) String handleStatus | `{ try { PageResult<RiskTransactionRecord> result = riskTransactionService.getMaliciousList(page, size, maliciousType, handleStatus); return ApiResponse.success(result); } catch (Exception e) { log.error("获取恶意订单列表失败", e); return Ap …` | `router.go:2310` `riskHandler.Handle` | `risk_handler.go:232` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/transactions/warning-list` (`controller/api/risk/RiskTransactionController.java:179`, `getWarningList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String warningLevel, @RequestParam(required = false) String warningType | `{ try { PageResult<RiskTransactionRecord> result = riskTransactionService.getWarningList(page, size, warningLevel, warningType); return ApiResponse.success(result); } catch (Exception e) { log.error("获取交易预警列表失败", e); return ApiRes …` | `router.go:2311` `riskHandler.Handle` | `risk_handler.go:233` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/transactions/statistics` (`controller/api/risk/RiskTransactionController.java:204`, `getStatistics`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> statistics = riskTransactionService.getStatistics(startTime, endTime); return ApiResponse.success(statistics); } catch (Exception e) { log.error("获取交易风险统计失败", e); return ApiResponse.error("获取交易风险统计失败："  …` | `router.go:2312` `riskHandler.Handle` | `risk_handler.go:234` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/admin/risk/transactions/batch-handle` (`controller/api/risk/RiskTransactionController.java:227`, `batchHandleRisk`) | @RequestBody List<Long> ids, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `{ try { riskTransactionService.batchHandleRisk(ids, handleType, handleRemark); return ApiResponse.success("批量处理成功"); } catch (Exception e) { log.error("批量处理交易风险失败", e); return ApiResponse.error("批量处理失败：" + e.getMessage()); } }` | `router.go:2313` `riskHandler.Handle` | `risk_handler.go:235` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "批量处理成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/warnings/config/list` (`controller/api/risk/RiskWarningController.java:41`, `getWarningConfigList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String warningType, @RequestParam(required = false) String warningLevel, @RequestParam(required = false) String status | `{ try { PageResult<WarningConfig> result = warningConfigService.getPage(new WarningConfigRequest()); return ApiResponse.success(result); } catch (Exception e) { log.error("获取预警配置列表失败", e); return ApiResponse.error("获取预警配置列表失败：" +  …` | `router.go:2314` `riskHandler.Handle` | `risk_handler.go:236` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/warnings/config/{id}` (`controller/api/risk/RiskWarningController.java:68`, `getWarningConfigDetail`) | @PathVariable Long id | `{ try { WarningConfig config = warningConfigService.getById(id); if (config == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(config); } catch (Exception e) { log.error("获取预警配置详情失败，ID: {}", id, e); return  …` | `router.go:2315` `riskHandler.Handle` | `risk_handler.go:237` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/warnings/config` (`controller/api/risk/RiskWarningController.java:94`, `createWarningConfig`) | @Valid @RequestBody WarningConfigRequest request | `{ try { warningConfigService.create(request); return ApiResponse.success("创建成功"); } catch (Exception e) { log.error("创建预警配置失败", e); return ApiResponse.error("创建失败：" + e.getMessage()); } }` | `router.go:2316` `riskHandler.Handle` | `risk_handler.go:238` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "创建成功" / null（固定） | **缺失** |
| `PUT /api/admin/risk/warnings/config/{id}` (`controller/api/risk/RiskWarningController.java:117`, `updateWarningConfig`) | @PathVariable Long id, @Valid @RequestBody WarningConfigRequest request | `{ try { warningConfigService.update(request); return ApiResponse.success("更新成功"); } catch (Exception e) { log.error("更新预警配置失败，ID: {}", id, e); return ApiResponse.error("更新失败：" + e.getMessage()); } }` | `router.go:2317` `riskHandler.Handle` | `risk_handler.go:239` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "更新成功" / null（固定） | **缺失** |
| `DELETE /api/admin/risk/warnings/config/{id}` (`controller/api/risk/RiskWarningController.java:142`, `deleteWarningConfig`) | @PathVariable Long id | `{ try { warningConfigService.delete(id); return ApiResponse.success("删除成功"); } catch (Exception e) { log.error("删除预警配置失败，ID: {}", id, e); return ApiResponse.error("删除失败：" + e.getMessage()); } }` | `router.go:2318` `riskHandler.Handle` | `risk_handler.go:240` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "删除成功" / null（固定） | **缺失** |
| `DELETE /api/admin/risk/warnings/config/batch` (`controller/api/risk/RiskWarningController.java:165`, `batchDeleteWarningConfig`) | @RequestBody List<Long> ids | `{ try { for (Long id : ids) { warningConfigService.delete(id); } return ApiResponse.success("批量删除成功"); } catch (Exception e) { log.error("批量删除预警配置失败", e); return ApiResponse.error("批量删除失败：" + e.getMessage()); } }` | `router.go:2319` `riskHandler.Handle` | `risk_handler.go:241` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "批量删除成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/warnings/config/{id}/enable` (`controller/api/risk/RiskWarningController.java:190`, `enableWarningConfig`) | @PathVariable Long id | `{ try { warningConfigService.toggleStatus(id, true); return ApiResponse.success("启用成功"); } catch (Exception e) { log.error("启用预警配置失败，ID: {}", id, e); return ApiResponse.error("启用失败：" + e.getMessage()); } }` | `router.go:2320` `riskHandler.Handle` | `risk_handler.go:242` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "启用成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/warnings/config/{id}/disable` (`controller/api/risk/RiskWarningController.java:213`, `disableWarningConfig`) | @PathVariable Long id | `{ try { warningConfigService.toggleStatus(id, false); return ApiResponse.success("禁用成功"); } catch (Exception e) { log.error("禁用预警配置失败，ID: {}", id, e); return ApiResponse.error("禁用失败：" + e.getMessage()); } }` | `router.go:2321` `riskHandler.Handle` | `risk_handler.go:243` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "禁用成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/warnings/record/list` (`controller/api/risk/RiskWarningController.java:236`, `getWarningRecordList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String warningType, @RequestParam(required = false) String warningLevel, @RequestParam(required = false) String handleStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<WarningRecord> result = warningRecordService.getPage(page, size, warningType, handleStatus); return ApiResponse.success(result); } catch (Exception e) { log.error("获取预警记录列表失败", e); return ApiResponse.error("获取预警 …` | `router.go:2322` `riskHandler.Handle` | `risk_handler.go:244` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/admin/risk/warnings/record/{id}` (`controller/api/risk/RiskWarningController.java:264`, `getWarningRecordDetail`) | @PathVariable Long id | `{ try { WarningRecord record = warningRecordService.getById(id); if (record == null) { return ApiResponse.error("记录不存在"); } return ApiResponse.success(record); } catch (Exception e) { log.error("获取预警记录详情失败，ID: {}", id, e); return  …` | `router.go:2323` `riskHandler.Handle` | `risk_handler.go:245` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "记录不存在" / null（固定） | **偏差** |
| `POST /api/admin/risk/warnings/record/handle` (`controller/api/risk/RiskWarningController.java:290`, `handleWarningRecord`) | @RequestParam Long id, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `{ try { warningRecordService.handleWarning(id, handleType); return ApiResponse.success("处理成功"); } catch (Exception e) { log.error("处理预警记录失败", e); return ApiResponse.error("处理失败：" + e.getMessage()); } }` | `router.go:2324` `riskHandler.Handle` | `risk_handler.go:246` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "处理成功" / null（固定） | **缺失** |
| `POST /api/admin/risk/warnings/record/batch-handle` (`controller/api/risk/RiskWarningController.java:315`, `batchHandleWarningRecord`) | @RequestBody List<Long> ids, @RequestParam String handleType, @RequestParam(required = false) String handleRemark | `{ try { for (Long id : ids) { warningRecordService.handleWarning(id, handleType); } return ApiResponse.success("批量处理成功"); } catch (Exception e) { log.error("批量处理预警记录失败", e); return ApiResponse.error("批量处理失败：" + e.getMessage()); }  …` | `router.go:2325` `riskHandler.Handle` | `risk_handler.go:247` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "批量处理成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/warnings/notification/list` (`controller/api/risk/RiskWarningController.java:342`, `getWarningNotificationList`) | @RequestParam(defaultValue = "1") Integer page, @RequestParam(defaultValue = "10") Integer size, @RequestParam(required = false) String notificationType, @RequestParam(required = false) String sendStatus, @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { PageResult<Map<String, Object>> result = warningRecordService.getNotificationList(page, size, notificationType, sendStatus, startTime, endTime); return ApiResponse.success(result); } catch (Exception e) { log.error("获取预警通知 …` | `router.go:2326` `riskHandler.Handle` | `risk_handler.go:248` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/admin/risk/warnings/notification/resend/{id}` (`controller/api/risk/RiskWarningController.java:369`, `resendWarningNotification`) | @PathVariable Long id | `{ try { warningRecordService.resendNotification(id); return ApiResponse.success("发送成功"); } catch (Exception e) { log.error("重新发送预警通知失败", e); return ApiResponse.error("发送失败：" + e.getMessage()); } }` | `router.go:2327` `riskHandler.Handle` | `risk_handler.go:249` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "发送成功" / null（固定） | **缺失** |
| `GET /api/admin/risk/warnings/statistics` (`controller/api/risk/RiskWarningController.java:392`, `getStatistics`) | @RequestParam(required = false) String startTime, @RequestParam(required = false) String endTime | `{ try { Map<String, Object> statistics = warningRecordService.getStatistics(startTime, endTime); return ApiResponse.success(statistics); } catch (Exception e) { log.error("获取预警统计失败", e); return ApiResponse.error("获取预警统计失败：" + e.ge …` | `router.go:2328` `riskHandler.Handle` | `risk_handler.go:250` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/admin/risk/warnings/config/{id}/test` (`controller/api/risk/RiskWarningController.java:415`, `testWarningConfig`) | @PathVariable Long id, @RequestBody Map<String, Object> testData | `{ try { Map<String, Object> result = warningConfigService.testConfig(id, testData); return ApiResponse.success(result); } catch (Exception e) { log.error("测试预警配置失败", e); return ApiResponse.error("测试失败：" + e.getMessage()); } }` | `router.go:2329` `riskHandler.Handle` | `risk_handler.go:251` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/brush-order` (`controller/risk/BrushOrderDetectionController.java:43`, `create`) | @Validated @RequestBody BrushOrderDetectionRequest.CreateRequest request | `{ RiskBrushOrderDetection detection = brushOrderDetectionService.create(request); return ApiResponse.success(convertToDTO(detection)); }` | `router.go:2330` `riskHandler.Handle` | `risk_handler.go:51` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `PUT /api/risk/brush-order/{id}` (`controller/risk/BrushOrderDetectionController.java:55`, `update`) | @PathVariable Long id, @Validated @RequestBody BrushOrderDetectionRequest.UpdateRequest request | `{ request.setId(id); RiskBrushOrderDetection detection = brushOrderDetectionService.update(request); return ApiResponse.success(convertToDTO(detection)); }` | `router.go:2331` `riskHandler.Handle` | `risk_handler.go:52` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `DELETE /api/risk/brush-order/{id}` (`controller/risk/BrushOrderDetectionController.java:69`, `delete`) | @PathVariable Long id | `{ brushOrderDetectionService.delete(id); return ApiResponse.success(); }` | `router.go:2332` `riskHandler.Handle` | `risk_handler.go:53` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/brush-order/batch-audit` (`controller/risk/BrushOrderDetectionController.java:81`, `batchAudit`) | @Validated @RequestBody BrushOrderDetectionRequest.BatchAuditRequest request | `{ brushOrderDetectionService.batchAudit(request); return ApiResponse.success(); }` | `router.go:2333` `riskHandler.Handle` | `risk_handler.go:54` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/brush-order/{id}` (`controller/risk/BrushOrderDetectionController.java:93`, `getById`) | @PathVariable Long id | `{ RiskBrushOrderDetection detection = brushOrderDetectionService.getById(id); if (detection == null) { return ApiResponse.error("刷单检测记录不存在"); } return ApiResponse.success(convertToDTO(detection)); }` | `router.go:2334` `riskHandler.Handle` | `risk_handler.go:55` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "刷单检测记录不存在" / null（固定） | **偏差** |
| `GET /api/risk/brush-order/page` (`controller/risk/BrushOrderDetectionController.java:108`, `getPage`) | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) String orderId, @RequestParam(required = false) Integer userId, @RequestParam(required = false) String deviceId, @RequestParam(required = false) String ipAddress, @RequestParam(required = false) String detectionType, @RequestParam(required = false) BigDecimal minConfidenceScore, @RequestParam(required = false) BigDecimal maxConfidenceScore, @RequestParam(required = false) String status | `{ BrushOrderDetectionRequest request = BrushOrderDetectionRequest.builder() .pageNum(pageNum) .pageSize(pageSize) .orderId(orderId) .userId(userId) .deviceId(deviceId) .ipAddress(ipAddress) .detectionType(detectionType) .minConfid …` | `router.go:2335` `riskHandler.Handle` | `risk_handler.go:56` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\\" because \\"page\\" is null" / null（固定） | **偏差** |
| `GET /api/risk/brush-order/pending` (`controller/risk/BrushOrderDetectionController.java:145`, `getPendingDetections`) | 无 | `{ List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getPendingDetections(); List<BrushOrderDetectionDTO> dtos = detections.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.suc …` | `router.go:2336` `riskHandler.Handle` | `risk_handler.go:57` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/brush-order/high-risk` (`controller/risk/BrushOrderDetectionController.java:159`, `getHighRiskDetections`) | 无 | `{ List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getHighRiskDetections(); List<BrushOrderDetectionDTO> dtos = detections.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.su …` | `router.go:2337` `riskHandler.Handle` | `risk_handler.go:58` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/brush-order/ip/{ipAddress}` (`controller/risk/BrushOrderDetectionController.java:173`, `getByIpAddress`) | @PathVariable String ipAddress | `{ List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByIpAddress(ipAddress); List<BrushOrderDetectionDTO> dtos = detections.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse. …` | `router.go:2338` `riskHandler.Handle` | `risk_handler.go:59` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/brush-order/device/{deviceId}` (`controller/risk/BrushOrderDetectionController.java:188`, `getByDeviceId`) | @PathVariable String deviceId | `{ List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByDeviceId(deviceId); List<BrushOrderDetectionDTO> dtos = detections.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.su …` | `router.go:2339` `riskHandler.Handle` | `risk_handler.go:60` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/brush-order/user/{userId}` (`controller/risk/BrushOrderDetectionController.java:203`, `getByUserId`) | @PathVariable Integer userId | `{ List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByUserId(userId); List<BrushOrderDetectionDTO> dtos = detections.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.succes …` | `router.go:2340` `riskHandler.Handle` | `risk_handler.go:61` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `POST /api/risk/brush-order/{id}/confirm` (`controller/risk/BrushOrderDetectionController.java:218`, `confirmBrushOrder`) | @PathVariable Long id, @RequestParam Integer handlerId, @RequestParam(required = false) String handleOpinion | `{ brushOrderDetectionService.confirmBrushOrder(id, handlerId, handleOpinion); return ApiResponse.success(); }` | `router.go:2341` `riskHandler.Handle` | `risk_handler.go:62` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/brush-order/{id}/false-positive` (`controller/risk/BrushOrderDetectionController.java:232`, `markAsFalsePositive`) | @PathVariable Long id, @RequestParam Integer handlerId, @RequestParam(required = false) String handleOpinion | `{ brushOrderDetectionService.markAsFalsePositive(id, handlerId, handleOpinion); return ApiResponse.success(); }` | `router.go:2342` `riskHandler.Handle` | `risk_handler.go:63` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/brush-order/{id}/ignore` (`controller/risk/BrushOrderDetectionController.java:246`, `ignoreDetection`) | @PathVariable Long id, @RequestParam Integer handlerId, @RequestParam(required = false) String handleOpinion | `{ brushOrderDetectionService.ignoreDetection(id, handlerId, handleOpinion); return ApiResponse.success(); }` | `router.go:2343` `riskHandler.Handle` | `risk_handler.go:64` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/brush-order/stats/type` (`controller/risk/BrushOrderDetectionController.java:260`, `countByDetectionType`) | 无 | `{ return ApiResponse.success(brushOrderDetectionService.countByDetectionType()); }` | `router.go:2344` `riskHandler.Handle` | `risk_handler.go:65` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/brush-order/stats/status` (`controller/risk/BrushOrderDetectionController.java:270`, `countByStatus`) | 无 | `{ return ApiResponse.success(brushOrderDetectionService.countByStatus()); }` | `router.go:2345` `riskHandler.Handle` | `risk_handler.go:66` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `POST /api/risk/brush-order/detect/ip` (`controller/risk/BrushOrderDetectionController.java:280`, `detectIpRisk`) | @RequestParam String ipAddress, @RequestParam Integer userId, @RequestParam(required = false) String deviceId, @RequestParam String orderId | `{ BigDecimal confidence = brushOrderDetectionService.detectIpRisk(ipAddress, userId, deviceId, orderId); Map<String, Object> result = new HashMap<>(); result.put("ipAddress", ipAddress); result.put("confidence", confidence); resul …` | `router.go:2346` `riskHandler.Handle` | `risk_handler.go:67` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"java.math.BigDecimal.compareTo(java.math.BigDecimal)\\" because \\"confidence\\" is null" / null（固定） | **偏差** |
| `POST /api/risk/brush-order/detect/device` (`controller/risk/BrushOrderDetectionController.java:302`, `detectDeviceRisk`) | @RequestParam String deviceId, @RequestParam Integer userId, @RequestParam String orderId | `{ BigDecimal confidence = brushOrderDetectionService.detectDeviceRisk(deviceId, userId, orderId); Map<String, Object> result = new HashMap<>(); result.put("deviceId", deviceId); result.put("confidence", confidence); result.put("is …` | `router.go:2347` `riskHandler.Handle` | `risk_handler.go:68` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"java.math.BigDecimal.compareTo(java.math.BigDecimal)\\" because \\"confidence\\" is null" / null（固定） | **偏差** |
| `POST /api/risk/brush-order/detect/frequency` (`controller/risk/BrushOrderDetectionController.java:323`, `detectFrequencyRisk`) | @RequestParam Integer userId, @RequestParam String orderId | `{ BigDecimal confidence = brushOrderDetectionService.detectFrequencyRisk(userId, orderId); Map<String, Object> result = new HashMap<>(); result.put("userId", userId); result.put("confidence", confidence); result.put("isRisk", conf …` | `router.go:2348` `riskHandler.Handle` | `risk_handler.go:69` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"java.math.BigDecimal.compareTo(java.math.BigDecimal)\\" because \\"confidence\\" is null" / null（固定） | **偏差** |
| `GET /api/risk/brush-order/user/{userId}/risk-score` (`controller/risk/BrushOrderDetectionController.java:343`, `calculateRiskScore`) | @PathVariable Integer userId | `{ BigDecimal riskScore = brushOrderDetectionService.calculateRiskScore(userId); String riskLevel = brushOrderDetectionService.assessRiskLevel(riskScore); Map<String, Object> result = new HashMap<>(); result.put("userId", userId);  …` | `router.go:2349` `riskHandler.Handle` | `risk_handler.go:70` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/brush-order/user/{userId}/blacklist` (`controller/risk/BrushOrderDetectionController.java:363`, `blacklistUser`) | @PathVariable Integer userId, @RequestParam String reason | `{ brushOrderDetectionService.blacklistUser(userId, reason); return ApiResponse.success(); }` | `router.go:2350` `riskHandler.Handle` | `risk_handler.go:71` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/brush-order/user/{userId}/remove-blacklist` (`controller/risk/BrushOrderDetectionController.java:376`, `removeFromBlacklist`) | @PathVariable Integer userId | `{ brushOrderDetectionService.removeFromBlacklist(userId); return ApiResponse.success(); }` | `router.go:2351` `riskHandler.Handle` | `risk_handler.go:72` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/image-audit` (`controller/risk/ImageAuditController.java:41`, `create`) | @Validated @RequestBody ImageAuditRequest.CreateRequest request | `{ RiskImageAudit imageAudit = imageAuditService.create(request); return ApiResponse.success(convertToDTO(imageAudit)); }` | `router.go:2352` `riskHandler.Handle` | `risk_handler.go:73` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `PUT /api/risk/image-audit/{id}` (`controller/risk/ImageAuditController.java:53`, `update`) | @PathVariable Long id, @Validated @RequestBody ImageAuditRequest.UpdateRequest request | `{ request.setId(id); RiskImageAudit imageAudit = imageAuditService.update(request); return ApiResponse.success(convertToDTO(imageAudit)); }` | `router.go:2353` `riskHandler.Handle` | `risk_handler.go:74` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `DELETE /api/risk/image-audit/{id}` (`controller/risk/ImageAuditController.java:67`, `delete`) | @PathVariable Long id | `{ imageAuditService.delete(id); return ApiResponse.success(); }` | `router.go:2354` `riskHandler.Handle` | `risk_handler.go:75` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/image-audit/batch` (`controller/risk/ImageAuditController.java:79`, `batchOperation`) | @Validated @RequestBody ImageAuditRequest.BatchOperationRequest request | `{ imageAuditService.batchOperation(request); return ApiResponse.success(); }` | `router.go:2355` `riskHandler.Handle` | `risk_handler.go:76` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/image-audit/{id}` (`controller/risk/ImageAuditController.java:91`, `getById`) | @PathVariable Long id | `{ RiskImageAudit imageAudit = imageAuditService.getById(id); return ApiResponse.success(convertToDTO(imageAudit)); }` | `router.go:2356` `riskHandler.Handle` | `risk_handler.go:77` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/image-audit/page` (`controller/risk/ImageAuditController.java:103`, `getPage`) | ImageAuditRequest request | `{ Page<RiskImageAudit> page = imageAuditService.getPage(request); Page<ImageAuditDTO> dtoPage = (Page<ImageAuditDTO>) page.convert(this::convertToDTO); return ApiResponse.success(dtoPage); }` | `router.go:2357` `riskHandler.Handle` | `risk_handler.go:78` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\\" because \\"page\\" is null" / null（固定） | **偏差** |
| `GET /api/risk/image-audit/all` (`controller/risk/ImageAuditController.java:115`, `getAll`) | 无 | `{ List<RiskImageAudit> list = imageAuditService.getAll(); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2358` `riskHandler.Handle` | `risk_handler.go:79` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/result/{auditResult}` (`controller/risk/ImageAuditController.java:126`, `getByAuditResult`) | @PathVariable String auditResult | `{ List<RiskImageAudit> list = imageAuditService.getByAuditResult(auditResult); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2359` `riskHandler.Handle` | `risk_handler.go:80` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/status/{status}` (`controller/risk/ImageAuditController.java:138`, `getByStatus`) | @PathVariable String status | `{ List<RiskImageAudit> list = imageAuditService.getByStatus(status); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2360` `riskHandler.Handle` | `risk_handler.go:81` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/type/{imageType}` (`controller/risk/ImageAuditController.java:150`, `getByImageType`) | @PathVariable String imageType | `{ List<RiskImageAudit> list = imageAuditService.getByImageType(imageType); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2361` `riskHandler.Handle` | `risk_handler.go:82` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/pending` (`controller/risk/ImageAuditController.java:162`, `getPending`) | 无 | `{ List<RiskImageAudit> list = imageAuditService.getPending(); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2362` `riskHandler.Handle` | `risk_handler.go:83` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/manual-review` (`controller/risk/ImageAuditController.java:173`, `getNeedsManualReview`) | 无 | `{ List<RiskImageAudit> list = imageAuditService.getNeedsManualReview(); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2363` `riskHandler.Handle` | `risk_handler.go:84` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `POST /api/risk/image-audit/manual-review` (`controller/risk/ImageAuditController.java:184`, `manualReview`) | @Validated @RequestBody ImageAuditRequest.ManualReviewRequest request | `{ RiskImageAudit imageAudit = imageAuditService.manualReview(request); return ApiResponse.success(convertToDTO(imageAudit)); }` | `router.go:2364` `riskHandler.Handle` | `risk_handler.go:85` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/image-audit/{id}/blacklist` (`controller/risk/ImageAuditController.java:196`, `addToBlacklist`) | @PathVariable Long id, @Validated @RequestBody ImageAuditRequest.AddToBlacklistRequest request | `{ request.setId(id); imageAuditService.addToBlacklist(request); return ApiResponse.success(); }` | `router.go:2365` `riskHandler.Handle` | `risk_handler.go:86` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `DELETE /api/risk/image-audit/{id}/blacklist` (`controller/risk/ImageAuditController.java:210`, `removeFromBlacklist`) | @PathVariable Long id | `{ imageAuditService.removeFromBlacklist(id); return ApiResponse.success(); }` | `router.go:2366` `riskHandler.Handle` | `risk_handler.go:87` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/image-audit/blacklist/check` (`controller/risk/ImageAuditController.java:222`, `isBlacklisted`) | @RequestParam String imageUrl | `{ boolean blacklisted = imageAuditService.isBlacklisted(imageUrl); Map<String, Boolean> result = Map.of("blacklisted", blacklisted); return ApiResponse.success(result); }` | `router.go:2367` `riskHandler.Handle` | `risk_handler.go:88` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/risk/image-audit/stats/audit-result` (`controller/risk/ImageAuditController.java:234`, `countByAuditResult`) | 无 | `{ return ApiResponse.success(imageAuditService.countByAuditResult()); }` | `router.go:2368` `riskHandler.Handle` | `risk_handler.go:89` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/stats/status` (`controller/risk/ImageAuditController.java:244`, `countByStatus`) | 无 | `{ return ApiResponse.success(imageAuditService.countByStatus()); }` | `router.go:2369` `riskHandler.Handle` | `risk_handler.go:90` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/stats/image-type` (`controller/risk/ImageAuditController.java:254`, `countByImageType`) | 无 | `{ return ApiResponse.success(imageAuditService.countByImageType()); }` | `router.go:2370` `riskHandler.Handle` | `risk_handler.go:91` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-audit/stats/blacklisted` (`controller/risk/ImageAuditController.java:264`, `countBlacklisted`) | 无 | `{ return ApiResponse.success(imageAuditService.countBlacklisted()); }` | `router.go:2371` `riskHandler.Handle` | `risk_handler.go:92` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / int（固定） | **缺失** |
| `GET /api/risk/image-audit/stats/total` (`controller/risk/ImageAuditController.java:274`, `countTotal`) | 无 | `{ return ApiResponse.success(imageAuditService.countTotal()); }` | `router.go:2372` `riskHandler.Handle` | `risk_handler.go:93` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / int（固定） | **缺失** |
| `GET /api/risk/image-audit/stats/overview` (`controller/risk/ImageAuditController.java:284`, `getOverview`) | 无 | `{ Map<String, Object> overview = new HashMap<>(); overview.put("total", imageAuditService.countTotal()); overview.put("blacklisted", imageAuditService.countBlacklisted()); overview.put("pending", imageAuditService.countByStatus(). …` | `router.go:2373` `riskHandler.Handle` | `risk_handler.go:94` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/image-audit/{id}/simulate-ai` (`controller/risk/ImageAuditController.java:303`, `simulateAiAudit`) | @PathVariable Long id | `{ RiskImageAudit imageAudit = imageAuditService.simulateAiAudit(id); return ApiResponse.success(convertToDTO(imageAudit)); }` | `router.go:2374` `riskHandler.Handle` | `risk_handler.go:95` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/image-blacklist` (`controller/risk/ImageBlacklistController.java:41`, `create`) | @Validated @RequestBody ImageBlacklistRequest.CreateRequest request | `{ RiskImageBlacklist blacklist = blacklistService.create(request); return ApiResponse.success(convertToDTO(blacklist)); }` | `router.go:2375` `riskHandler.Handle` | `risk_handler.go:96` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `PUT /api/risk/image-blacklist/{id}` (`controller/risk/ImageBlacklistController.java:53`, `update`) | @PathVariable Long id, @Validated @RequestBody ImageBlacklistRequest.UpdateRequest request | `{ request.setId(id); RiskImageBlacklist blacklist = blacklistService.update(request); return ApiResponse.success(convertToDTO(blacklist)); }` | `router.go:2376` `riskHandler.Handle` | `risk_handler.go:97` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `DELETE /api/risk/image-blacklist/{id}` (`controller/risk/ImageBlacklistController.java:67`, `delete`) | @PathVariable Long id | `{ blacklistService.delete(id); return ApiResponse.success(); }` | `router.go:2377` `riskHandler.Handle` | `risk_handler.go:98` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/image-blacklist/batch` (`controller/risk/ImageBlacklistController.java:79`, `batchOperation`) | @Validated @RequestBody ImageBlacklistRequest.BatchOperationRequest request | `{ blacklistService.batchOperation(request); return ApiResponse.success(); }` | `router.go:2378` `riskHandler.Handle` | `risk_handler.go:99` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/image-blacklist/{id}` (`controller/risk/ImageBlacklistController.java:91`, `getById`) | @PathVariable Long id | `{ RiskImageBlacklist blacklist = blacklistService.getById(id); return ApiResponse.success(convertToDTO(blacklist)); }` | `router.go:2379` `riskHandler.Handle` | `risk_handler.go:100` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/image-blacklist/page` (`controller/risk/ImageBlacklistController.java:103`, `getPage`) | ImageBlacklistRequest request | `{ Page<RiskImageBlacklist> page = blacklistService.getPage(request); Page<ImageBlacklistDTO> dtoPage = new Page<>(page.getCurrent(), page.getSize(), page.getTotal()); dtoPage.setRecords(page.getRecords().stream().map(this::convert …` | `router.go:2380` `riskHandler.Handle` | `risk_handler.go:101` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()\\" because \\"page\\" is null" / null（固定） | **偏差** |
| `GET /api/risk/image-blacklist/all` (`controller/risk/ImageBlacklistController.java:116`, `getAll`) | 无 | `{ List<RiskImageBlacklist> list = blacklistService.getAll(); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2381` `riskHandler.Handle` | `risk_handler.go:102` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-blacklist/type/{blacklistType}` (`controller/risk/ImageBlacklistController.java:127`, `getByBlacklistType`) | @PathVariable String blacklistType | `{ List<RiskImageBlacklist> list = blacklistService.getByBlacklistType(blacklistType); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2382` `riskHandler.Handle` | `risk_handler.go:103` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-blacklist/status/{status}` (`controller/risk/ImageBlacklistController.java:139`, `getByStatus`) | @PathVariable String status | `{ List<RiskImageBlacklist> list = blacklistService.getByStatus(status); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2383` `riskHandler.Handle` | `risk_handler.go:104` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-blacklist/active` (`controller/risk/ImageBlacklistController.java:151`, `getActive`) | 无 | `{ List<RiskImageBlacklist> list = blacklistService.getActive(); return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList())); }` | `router.go:2384` `riskHandler.Handle` | `risk_handler.go:105` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-blacklist/check` (`controller/risk/ImageBlacklistController.java:162`, `isInBlacklist`) | @RequestParam String imageHash | `{ boolean inBlacklist = blacklistService.isInBlacklist(imageHash); Map<String, Boolean> result = Map.of("inBlacklist", inBlacklist); return ApiResponse.success(result); }` | `router.go:2385` `riskHandler.Handle` | `risk_handler.go:106` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/risk/image-blacklist/stats/blacklist-type` (`controller/risk/ImageBlacklistController.java:174`, `countByBlacklistType`) | 无 | `{ return ApiResponse.success(blacklistService.countByBlacklistType()); }` | `router.go:2386` `riskHandler.Handle` | `risk_handler.go:107` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-blacklist/stats/status` (`controller/risk/ImageBlacklistController.java:184`, `countByStatus`) | 无 | `{ return ApiResponse.success(blacklistService.countByStatus()); }` | `router.go:2387` `riskHandler.Handle` | `risk_handler.go:108` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-blacklist/stats/entity-type` (`controller/risk/ImageBlacklistController.java:194`, `countByEntityType`) | 无 | `{ return ApiResponse.success(blacklistService.countByEntityType()); }` | `router.go:2388` `riskHandler.Handle` | `risk_handler.go:109` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/image-blacklist/stats/active` (`controller/risk/ImageBlacklistController.java:204`, `countActive`) | 无 | `{ return ApiResponse.success(blacklistService.countActive()); }` | `router.go:2389` `riskHandler.Handle` | `risk_handler.go:110` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / int（固定） | **缺失** |
| `GET /api/risk/image-blacklist/stats/total` (`controller/risk/ImageBlacklistController.java:214`, `countTotal`) | 无 | `{ return ApiResponse.success(blacklistService.countTotal()); }` | `router.go:2390` `riskHandler.Handle` | `risk_handler.go:111` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / int（固定） | **缺失** |
| `GET /api/risk/image-blacklist/stats/overview` (`controller/risk/ImageBlacklistController.java:224`, `getOverview`) | 无 | `{ Map<String, Object> overview = new HashMap<>(); overview.put("total", blacklistService.countTotal()); overview.put("active", blacklistService.countActive()); overview.put("byBlacklistType", blacklistService.countByBlacklistType( …` | `router.go:2391` `riskHandler.Handle` | `risk_handler.go:112` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/price-baseline` (`controller/risk/PriceBaselineController.java:42`, `create`) | @Validated @RequestBody PriceBaselineRequest.CreateRequest request | `{ RiskPriceBaseline baseline = priceBaselineService.create(request); return ApiResponse.success(convertToDTO(baseline)); }` | `router.go:2392` `riskHandler.Handle` | `risk_handler.go:113` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `PUT /api/risk/price-baseline/{id}` (`controller/risk/PriceBaselineController.java:54`, `update`) | @PathVariable Long id, @Validated @RequestBody PriceBaselineRequest.UpdateRequest request | `{ request.setId(id); RiskPriceBaseline baseline = priceBaselineService.update(request); return ApiResponse.success(convertToDTO(baseline)); }` | `router.go:2393` `riskHandler.Handle` | `risk_handler.go:114` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `DELETE /api/risk/price-baseline/{id}` (`controller/risk/PriceBaselineController.java:68`, `delete`) | @PathVariable Long id | `{ priceBaselineService.delete(id); return ApiResponse.success(); }` | `router.go:2394` `riskHandler.Handle` | `risk_handler.go:115` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/price-baseline/batch` (`controller/risk/PriceBaselineController.java:80`, `batchImport`) | @Validated @RequestBody PriceBaselineRequest.BatchImportRequest request | `{ priceBaselineService.batchImport(request); return ApiResponse.success(); }` | `router.go:2395` `riskHandler.Handle` | `risk_handler.go:116` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/price-baseline/batch-operation` (`controller/risk/PriceBaselineController.java:92`, `batchOperation`) | @Validated @RequestBody PriceBaselineRequest.BatchOperationRequest request | `{ priceBaselineService.batchOperation(request); return ApiResponse.success(); }` | `router.go:2396` `riskHandler.Handle` | `risk_handler.go:117` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/price-baseline/{id}` (`controller/risk/PriceBaselineController.java:104`, `getById`) | @PathVariable Long id | `{ RiskPriceBaseline baseline = priceBaselineService.getById(id); if (baseline == null) { return ApiResponse.error("价格基准不存在"); } return ApiResponse.success(convertToDTO(baseline)); }` | `router.go:2397` `riskHandler.Handle` | `risk_handler.go:118` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "价格基准不存在" / null（固定） | **偏差** |
| `GET /api/risk/price-baseline/page` (`controller/risk/PriceBaselineController.java:119`, `getPage`) | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) String productType, @RequestParam(required = false) Integer categoryId, @RequestParam(required = false) String baselineType, @RequestParam(required = false) String keyword, @RequestParam(required = false) String status | `{ PriceBaselineRequest request = PriceBaselineRequest.builder() .pageNum(pageNum) .pageSize(pageSize) .productType(productType) .categoryId(categoryId) .baselineType(baselineType) .keyword(keyword) .status(status) .build(); IPage< …` | `router.go:2398` `riskHandler.Handle` | `risk_handler.go:119` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\\" because the return value of \\"com.petshop.service.risk.PriceBaselineService.getPage(com.petshop.dto.risk.PriceBaselineRequest)\\" is null" / null（固定） | **偏差** |
| `GET /api/risk/price-baseline/product-type` (`controller/risk/PriceBaselineController.java:149`, `getByProductType`) | @RequestParam String productType, @RequestParam(defaultValue = "average") String baselineType | `{ RiskPriceBaseline baseline = priceBaselineService.getByProductType(productType, baselineType); if (baseline == null) { return ApiResponse.error("价格基准不存在"); } return ApiResponse.success(convertToDTO(baseline)); }` | `router.go:2399` `riskHandler.Handle` | `risk_handler.go:120` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "价格基准不存在" / null（固定） | **偏差** |
| `GET /api/risk/price-baseline/enabled` (`controller/risk/PriceBaselineController.java:165`, `getAllEnabled`) | 无 | `{ List<RiskPriceBaseline> baselines = priceBaselineService.getAllEnabled(); List<PriceBaselineDTO> dtos = baselines.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2400` `riskHandler.Handle` | `risk_handler.go:121` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-baseline/product-type/{productType}` (`controller/risk/PriceBaselineController.java:179`, `getByProductType`) | @PathVariable String productType | `{ List<RiskPriceBaseline> baselines = priceBaselineService.getByProductType(productType); List<PriceBaselineDTO> dtos = baselines.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2401` `riskHandler.Handle` | `risk_handler.go:122` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-baseline/search` (`controller/risk/PriceBaselineController.java:194`, `searchByKeyword`) | @RequestParam String keyword | `{ List<RiskPriceBaseline> baselines = priceBaselineService.searchByKeyword(keyword); List<PriceBaselineDTO> dtos = baselines.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2402` `riskHandler.Handle` | `risk_handler.go:123` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-baseline/stats/product-type` (`controller/risk/PriceBaselineController.java:209`, `countByProductType`) | 无 | `{ return ApiResponse.success(priceBaselineService.countByProductType()); }` | `router.go:2403` `riskHandler.Handle` | `risk_handler.go:124` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-baseline/stats/status` (`controller/risk/PriceBaselineController.java:219`, `countByStatus`) | 无 | `{ return ApiResponse.success(priceBaselineService.countByStatus()); }` | `router.go:2404` `riskHandler.Handle` | `risk_handler.go:125` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-baseline/stats/baseline-type` (`controller/risk/PriceBaselineController.java:229`, `countByBaselineType`) | 无 | `{ return ApiResponse.success(priceBaselineService.countByBaselineType()); }` | `router.go:2405` `riskHandler.Handle` | `risk_handler.go:126` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-baseline/stats/data-source` (`controller/risk/PriceBaselineController.java:239`, `countByDataSource`) | 无 | `{ return ApiResponse.success(priceBaselineService.countByDataSource()); }` | `router.go:2406` `riskHandler.Handle` | `risk_handler.go:127` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-baseline/price-range` (`controller/risk/PriceBaselineController.java:249`, `getPriceRange`) | @RequestParam String productType | `{ return ApiResponse.success(priceBaselineService.getPriceRange(productType)); }` | `router.go:2407` `riskHandler.Handle` | `risk_handler.go:128` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/price-baseline/check` (`controller/risk/PriceBaselineController.java:260`, `checkPriceAbnormal`) | @RequestParam String productType, @RequestParam BigDecimal price | `{ return ApiResponse.success(priceBaselineService.checkPriceAbnormal(productType, price)); }` | `router.go:2408` `riskHandler.Handle` | `risk_handler.go:129` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/risk/price-baseline/baseline-price` (`controller/risk/PriceBaselineController.java:272`, `getBaselinePrice`) | @RequestParam String productType | `{ BigDecimal baselinePrice = priceBaselineService.getBaselinePrice(productType); if (baselinePrice == null) { return ApiResponse.error("价格基准不存在"); } return ApiResponse.success(baselinePrice); }` | `router.go:2409` `riskHandler.Handle` | `risk_handler.go:130` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "价格基准不存在" / null（固定） | **偏差** |
| `PUT /api/risk/price-baseline/{id}/status` (`controller/risk/PriceBaselineController.java:287`, `toggleStatus`) | @PathVariable Long id, @RequestParam boolean enabled | `{ priceBaselineService.toggleStatus(id, enabled); return ApiResponse.success(); }` | `router.go:2410` `riskHandler.Handle` | `risk_handler.go:131` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/price-monitor/{id}` (`controller/risk/PriceMonitorController.java:41`, `getById`) | @PathVariable Long id | `{ RiskPriceMonitor monitor = priceMonitorService.getById(id); if (monitor == null) { return ApiResponse.error("监控记录不存在"); } return ApiResponse.success(convertToDTO(monitor)); }` | `router.go:2411` `riskHandler.Handle` | `risk_handler.go:132` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "监控记录不存在" / null（固定） | **偏差** |
| `GET /api/risk/price-monitor/page` (`controller/risk/PriceMonitorController.java:56`, `getPage`) | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) Integer productId, @RequestParam(required = false) Integer merchantId, @RequestParam(required = false) String abnormalType, @RequestParam(required = false) String abnormalLevel, @RequestParam(required = false) String status, @RequestParam(required = false) Boolean autoBlocked, @RequestParam(required = false) java.time.LocalDateTime startTime, @RequestParam(required = false) java.time.LocalDateTime endTime, @RequestParam(required = false) String keyword | `{ PriceMonitorRequest request = PriceMonitorRequest.builder() .pageNum(pageNum) .pageSize(pageSize) .productId(productId) .merchantId(merchantId) .abnormalType(abnormalType) .abnormalLevel(abnormalLevel) .status(status) .autoBlock …` | `router.go:2412` `riskHandler.Handle` | `risk_handler.go:133` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getRecords()\\" because \\"page\\" is null" / null（固定） | **偏差** |
| `GET /api/risk/price-monitor/product/{productId}` (`controller/risk/PriceMonitorController.java:100`, `getByProductId`) | @PathVariable Integer productId | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getByProductId(productId); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2413` `riskHandler.Handle` | `risk_handler.go:134` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/merchant/{merchantId}` (`controller/risk/PriceMonitorController.java:115`, `getByMerchantId`) | @PathVariable Integer merchantId | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getByMerchantId(merchantId); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2414` `riskHandler.Handle` | `risk_handler.go:135` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/pending` (`controller/risk/PriceMonitorController.java:130`, `getPendingRecords`) | 无 | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getPendingRecords(); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2415` `riskHandler.Handle` | `risk_handler.go:136` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/auto-blocked` (`controller/risk/PriceMonitorController.java:144`, `getAutoBlockedRecords`) | 无 | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getAutoBlockedRecords(); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2416` `riskHandler.Handle` | `risk_handler.go:137` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/critical` (`controller/risk/PriceMonitorController.java:158`, `getCriticalRecords`) | 无 | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getCriticalRecords(); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2417` `riskHandler.Handle` | `risk_handler.go:138` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `PUT /api/risk/price-monitor/{id}/handle` (`controller/risk/PriceMonitorController.java:172`, `handleRecord`) | @PathVariable Long id, @Validated @RequestBody PriceMonitorRequest.HandleRequest request | `{ request.setId(id); priceMonitorService.handleRecord(request); return ApiResponse.success(); }` | `router.go:2418` `riskHandler.Handle` | `risk_handler.go:139` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/price-monitor/batch-operation` (`controller/risk/PriceMonitorController.java:186`, `batchOperation`) | @Validated @RequestBody PriceMonitorRequest.BatchOperationRequest request | `{ priceMonitorService.batchOperation(request); return ApiResponse.success(); }` | `router.go:2419` `riskHandler.Handle` | `risk_handler.go:140` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/price-monitor/detect` (`controller/risk/PriceMonitorController.java:198`, `detectPrice`) | @RequestParam Integer productId, @RequestParam Integer merchantId, @RequestParam String productName, @RequestParam BigDecimal price, @RequestParam String productType | `{ Map<String, Object> result = priceMonitorService.detectPrice( productId, merchantId, productName, price, productType); return ApiResponse.success(result); }` | `router.go:2420` `riskHandler.Handle` | `risk_handler.go:141` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/price-monitor/check-too-low` (`controller/risk/PriceMonitorController.java:216`, `checkTooLowPrice`) | @RequestParam BigDecimal price, @RequestParam BigDecimal baselinePrice, @RequestParam(defaultValue = "50") BigDecimal threshold | `{ boolean isTooLow = priceMonitorService.isTooLowPrice(price, baselinePrice, threshold); Map<String, Boolean> result = Map.of("isTooLow", isTooLow); return ApiResponse.success(result); }` | `router.go:2421` `riskHandler.Handle` | `risk_handler.go:142` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/price-monitor/check-too-high` (`controller/risk/PriceMonitorController.java:232`, `checkTooHighPrice`) | @RequestParam BigDecimal price, @RequestParam BigDecimal baselinePrice, @RequestParam(defaultValue = "200") BigDecimal threshold | `{ boolean isTooHigh = priceMonitorService.isTooHighPrice(price, baselinePrice, threshold); Map<String, Boolean> result = Map.of("isTooHigh", isTooHigh); return ApiResponse.success(result); }` | `router.go:2422` `riskHandler.Handle` | `risk_handler.go:143` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/price-monitor/check-flash-sale` (`controller/risk/PriceMonitorController.java:248`, `checkFlashSale`) | @RequestParam BigDecimal price, @RequestParam String productType | `{ boolean isFlashSale = priceMonitorService.isFlashSale(price, productType); Map<String, Boolean> result = Map.of("isFlashSale", isFlashSale); return ApiResponse.success(result); }` | `router.go:2423` `riskHandler.Handle` | `risk_handler.go:144` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `GET /api/risk/price-monitor/stats/abnormal-level` (`controller/risk/PriceMonitorController.java:263`, `countByAbnormalLevel`) | 无 | `{ return ApiResponse.success(priceMonitorService.countByAbnormalLevel()); }` | `router.go:2424` `riskHandler.Handle` | `risk_handler.go:145` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/stats/abnormal-type` (`controller/risk/PriceMonitorController.java:273`, `countByAbnormalType`) | 无 | `{ return ApiResponse.success(priceMonitorService.countByAbnormalType()); }` | `router.go:2425` `riskHandler.Handle` | `risk_handler.go:146` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/stats/status` (`controller/risk/PriceMonitorController.java:283`, `countByStatus`) | 无 | `{ return ApiResponse.success(priceMonitorService.countByStatus()); }` | `router.go:2426` `riskHandler.Handle` | `risk_handler.go:147` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/stats/merchant` (`controller/risk/PriceMonitorController.java:293`, `countByMerchant`) | @RequestParam(defaultValue = "7") Integer days | `{ return ApiResponse.success(priceMonitorService.countByMerchant(days)); }` | `router.go:2427` `riskHandler.Handle` | `risk_handler.go:148` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/top-deviation` (`controller/risk/PriceMonitorController.java:304`, `getTopDeviationRecords`) | @RequestParam(defaultValue = "20") Integer limit | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getTopDeviationRecords(limit); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2428` `riskHandler.Handle` | `risk_handler.go:149` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/flash-sale` (`controller/risk/PriceMonitorController.java:319`, `getFlashSaleRecords`) | 无 | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getFlashSaleRecords(); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2429` `riskHandler.Handle` | `risk_handler.go:150` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/price-fraud` (`controller/risk/PriceMonitorController.java:333`, `getPriceFraudRecords`) | 无 | `{ List<RiskPriceMonitor> monitors = priceMonitorService.getPriceFraudRecords(); List<PriceMonitorDTO> dtos = monitors.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2430` `riskHandler.Handle` | `risk_handler.go:151` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/price-monitor/stats/today/records` (`controller/risk/PriceMonitorController.java:347`, `countTodayRecords`) | 无 | `{ return ApiResponse.success(priceMonitorService.countTodayRecords()); }` | `router.go:2431` `riskHandler.Handle` | `risk_handler.go:152` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / int（固定） | **缺失** |
| `GET /api/risk/price-monitor/stats/today/blocked` (`controller/risk/PriceMonitorController.java:357`, `countTodayBlocked`) | 无 | `{ return ApiResponse.success(priceMonitorService.countTodayBlocked()); }` | `router.go:2432` `riskHandler.Handle` | `risk_handler.go:153` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / int（固定） | **缺失** |
| `GET /api/risk/price-monitor/calculate-deviation` (`controller/risk/PriceMonitorController.java:367`, `calculatePriceDeviation`) | @RequestParam BigDecimal currentPrice, @RequestParam BigDecimal baselinePrice | `{ BigDecimal deviation = priceMonitorService.calculatePriceDeviation(currentPrice, baselinePrice); return ApiResponse.success(deviation); }` | `router.go:2433` `riskHandler.Handle` | `risk_handler.go:154` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/sensitive-word` (`controller/risk/SensitiveWordController.java:40`, `create`) | @Validated @RequestBody SensitiveWordRequest.CreateRequest request | `{ RiskSensitiveWord sensitiveWord = sensitiveWordService.create(request); return ApiResponse.success(convertToDTO(sensitiveWord)); }` | `router.go:2434` `riskHandler.Handle` | `risk_handler.go:155` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `PUT /api/risk/sensitive-word/{id}` (`controller/risk/SensitiveWordController.java:52`, `update`) | @PathVariable Long id, @Validated @RequestBody SensitiveWordRequest.UpdateRequest request | `{ request.setId(id); RiskSensitiveWord sensitiveWord = sensitiveWordService.update(request); return ApiResponse.success(convertToDTO(sensitiveWord)); }` | `router.go:2435` `riskHandler.Handle` | `risk_handler.go:156` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `DELETE /api/risk/sensitive-word/{id}` (`controller/risk/SensitiveWordController.java:66`, `delete`) | @PathVariable Long id | `{ sensitiveWordService.delete(id); return ApiResponse.success(); }` | `router.go:2436` `riskHandler.Handle` | `risk_handler.go:157` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/sensitive-word/batch` (`controller/risk/SensitiveWordController.java:78`, `batchImport`) | @Validated @RequestBody SensitiveWordRequest.BatchImportRequest request | `{ sensitiveWordService.batchImport(request); return ApiResponse.success(); }` | `router.go:2437` `riskHandler.Handle` | `risk_handler.go:158` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `POST /api/risk/sensitive-word/batch-operation` (`controller/risk/SensitiveWordController.java:90`, `batchOperation`) | @Validated @RequestBody SensitiveWordRequest.BatchOperationRequest request | `{ sensitiveWordService.batchOperation(request); return ApiResponse.success(); }` | `router.go:2438` `riskHandler.Handle` | `risk_handler.go:159` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |
| `GET /api/risk/sensitive-word/{id}` (`controller/risk/SensitiveWordController.java:102`, `getById`) | @PathVariable Long id | `{ RiskSensitiveWord sensitiveWord = sensitiveWordService.getById(id); if (sensitiveWord == null) { return ApiResponse.error("敏感词不存在"); } return ApiResponse.success(convertToDTO(sensitiveWord)); }` | `router.go:2439` `riskHandler.Handle` | `risk_handler.go:160` `Handle` 查 `riskSpecs` → HTTP 200 / code 500 / "敏感词不存在" / null（固定） | **偏差** |
| `GET /api/risk/sensitive-word/page` (`controller/risk/SensitiveWordController.java:117`, `getPage`) | @RequestParam(defaultValue = "1") Integer pageNum, @RequestParam(defaultValue = "10") Integer pageSize, @RequestParam(required = false) String keyword, @RequestParam(required = false) String wordType, @RequestParam(required = false) String sensitivityLevel, @RequestParam(required = false) Boolean enabled | `{ SensitiveWordRequest request = SensitiveWordRequest.builder() .pageNum(pageNum) .pageSize(pageSize) .keyword(keyword) .wordType(wordType) .sensitivityLevel(sensitivityLevel) .status(enabled != null ? (enabled ? "enabled" : "disa …` | `router.go:2440` `riskHandler.Handle` | `risk_handler.go:161` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: Cannot invoke \\"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()\\" because \\"page\\" is null" / null（固定） | **偏差** |
| `POST /api/risk/sensitive-word/detect` (`controller/risk/SensitiveWordController.java:149`, `detect`) | @RequestParam String text | `{ boolean contains = sensitiveWordService.containsSensitiveWord(text); List<RiskSensitiveWord> detectedWords = sensitiveWordService.detectSensitiveWords(text); List<String> wordList = detectedWords.stream() .map(RiskSensitiveWord: …` | `router.go:2441` `riskHandler.Handle` | `risk_handler.go:162` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / dict（固定） | **缺失** |
| `POST /api/risk/sensitive-word/filter` (`controller/risk/SensitiveWordController.java:173`, `filter`) | @RequestParam String text | `{ String filteredText = sensitiveWordService.filterSensitiveWord(text); Map<String, String> result = Map.of( "original", text, "filtered", filteredText ); return ApiResponse.success(result); }` | `router.go:2442` `riskHandler.Handle` | `risk_handler.go:163` `Handle` 查 `riskSpecs` → HTTP 500 / code 500 / "系统内部错误: null" / null（固定） | **偏差** |
| `GET /api/risk/sensitive-word/enabled` (`controller/risk/SensitiveWordController.java:191`, `getAllEnabled`) | 无 | `{ List<RiskSensitiveWord> enabledWords = sensitiveWordService.getAllEnabled(); List<SensitiveWordDTO> dtos = enabledWords.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2443` `riskHandler.Handle` | `risk_handler.go:164` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/sensitive-word/high-risk` (`controller/risk/SensitiveWordController.java:205`, `getHighRiskWords`) | 无 | `{ List<RiskSensitiveWord> highRiskWords = sensitiveWordService.getHighRiskWords(); List<SensitiveWordDTO> dtos = highRiskWords.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2444` `riskHandler.Handle` | `risk_handler.go:165` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/sensitive-word/category/{category}` (`controller/risk/SensitiveWordController.java:219`, `getByCategory`) | @PathVariable String category | `{ List<RiskSensitiveWord> words = sensitiveWordService.getByCategory(category); List<SensitiveWordDTO> dtos = words.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2445` `riskHandler.Handle` | `risk_handler.go:166` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/sensitive-word/search` (`controller/risk/SensitiveWordController.java:234`, `searchByKeyword`) | @RequestParam String keyword | `{ List<RiskSensitiveWord> words = sensitiveWordService.searchByKeyword(keyword); List<SensitiveWordDTO> dtos = words.stream() .map(this::convertToDTO) .collect(Collectors.toList()); return ApiResponse.success(dtos); }` | `router.go:2446` `riskHandler.Handle` | `risk_handler.go:167` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/sensitive-word/stats/category` (`controller/risk/SensitiveWordController.java:249`, `countByCategory`) | 无 | `{ return ApiResponse.success(sensitiveWordService.countByCategory()); }` | `router.go:2447` `riskHandler.Handle` | `risk_handler.go:168` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/sensitive-word/stats/level` (`controller/risk/SensitiveWordController.java:259`, `countByLevel`) | 无 | `{ return ApiResponse.success(sensitiveWordService.countByLevel()); }` | `router.go:2448` `riskHandler.Handle` | `risk_handler.go:169` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `GET /api/risk/sensitive-word/stats/status` (`controller/risk/SensitiveWordController.java:269`, `countByStatus`) | 无 | `{ return ApiResponse.success(sensitiveWordService.countByStatus()); }` | `router.go:2449` `riskHandler.Handle` | `risk_handler.go:170` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / list（固定） | **缺失** |
| `PUT /api/risk/sensitive-word/{id}/status` (`controller/risk/SensitiveWordController.java:279`, `toggleStatus`) | @PathVariable Long id, @RequestParam boolean enabled | `{ sensitiveWordService.toggleStatus(id, enabled); return ApiResponse.success(); }` | `router.go:2450` `riskHandler.Handle` | `risk_handler.go:171` `Handle` 查 `riskSpecs` → HTTP 200 / code 200 / "success" / null（固定） | **缺失** |

### 3.3 内部业务方法逐项对照（服务 522 + 异常链 98 + 切面 11 + 全局异常代理 17 = 648）

Go 侧对以上 648 个 Java 内部业务方法**均无对应实现**（`audit_service.go` 0 方法；`exception_service.go` 31 个固定桩已在 5.4 列出；`middleware/error.go` 仅做错误包装）。判定统一为 **缺失**（`ExceptionService` 中仅存在同名空壳的方法另标注「仅签名」）。

| Java 类 | 方法（源码:行号） | Java 真实逻辑/副作用摘要 | 分类 | Go 对应 | 判定 |
|---|---|---|---|---|---|
| `service/audit/AbnormalLoginDetectionService.java` | `isLoginAllowed` (`service/audit/AbnormalLoginDetectionService.java:26`) | `{ if (isIPBlacklisted(ipAddress)) { log.warn("Login blocked - IP is blacklisted: {}", ipAddress); return false; } String key = username + ":" + ipAddr …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `recordLoginSuccess` (`service/audit/AbnormalLoginDetectionService.java:49`) | `{ String key = username + ":" + ipAddress; loginFailCount.remove(key); lastFailTime.remove(key); log.info("Login success recorded for: {}", key); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `recordLoginFailure` (`service/audit/AbnormalLoginDetectionService.java:56`) | `{ String key = username + ":" + ipAddress; loginFailCount.merge(key, 1, Integer::sum); lastFailTime.put(key, System.currentTimeMillis()); Integer fail …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `addToIPBlacklist` (`service/audit/AbnormalLoginDetectionService.java:69`) | `{ ipBlacklist.put(ipAddress, true); blacklistTime.put(ipAddress, LocalDateTime.now()); log.warn("IP added to blacklist: {}, reason: {}", ipAddress, re …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `removeFromIPBlacklist` (`service/audit/AbnormalLoginDetectionService.java:75`) | `{ ipBlacklist.remove(ipAddress); blacklistTime.remove(ipAddress); log.info("IP removed from blacklist: {}", ipAddress); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `isIPBlacklisted` (`service/audit/AbnormalLoginDetectionService.java:81`) | `{ Boolean blacklisted = ipBlacklist.get(ipAddress); if (blacklisted != null && blacklisted) { LocalDateTime blacklistedAt = blacklistTime.get(ipAddres …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `getLoginStats` (`service/audit/AbnormalLoginDetectionService.java:97`) | `{ Map<String, Object> stats = new ConcurrentHashMap<>(); String key = username + ":" + ipAddress; stats.put("key", key); stats.put("failCount", loginF …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `clearLoginFailCount` (`service/audit/AbnormalLoginDetectionService.java:106`) | `{ String key = username + ":" + ipAddress; loginFailCount.remove(key); lastFailTime.remove(key); log.info("Login fail count cleared for: {}", key); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `isAbnormalLogin` (`service/audit/AbnormalLoginDetectionService.java:113`) | `{ String lastIp = userLastLoginIp.get(userId); if (lastIp != null && !lastIp.equals(currentIp)) { log.warn("Abnormal login detected - user {} logged i …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/AbnormalLoginDetectionService.java` | `recordLoginLocation` (`service/audit/AbnormalLoginDetectionService.java:122`) | `{ userLastLoginIp.put(userId, ipAddress); userLoginHistory.computeIfAbsent(userId, k -> new java.util.ArrayList<>()).add(ipAddress); log.info("Login l …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/IpLocationService.java` | `parseIpLocation` (`service/audit/IpLocationService.java:19`) | `{ if (ipAddress == null \|\| ipAddress.isEmpty()) { return "未知"; } // 本地地址 if ("127.0.0.1".equals(ipAddress) \|\| "0:0:0:0:0:0:0:1".equals(ipAddress)) …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/IpLocationService.java` | `getIpLocationFromApi` (`service/audit/IpLocationService.java:40`) | `{ // TODO: 实际实现应调用淘宝 IP 库或其他第三方服务 // 示例：http://ip.taobao.com/outGetIpInfo?ip={ip}&accessKey=alibaba-inc // 这里返回模拟数据 return "中国"; }` | TODO | 无 | **缺失** |
| `service/audit/IpLocationService.java` | `batchParseLocation` (`service/audit/IpLocationService.java:51`) | `{ Map<String, String> result = new HashMap<>(); for (String ip : ipAddresses) { result.put(ip, parseIpLocation(ip)); } return result; }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `tryAcquire` (`service/audit/MemoryRateLimiterService.java:17`) | `{ return tryAcquire(key, 1); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `tryAcquire` (`service/audit/MemoryRateLimiterService.java:21`) | `{ RateLimiter rateLimiter = rateLimiters.computeIfAbsent(key, k -> { RateLimitConfig config = configs.getOrDefault(k, new RateLimitConfig(100.0, 1));  …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `tryAcquire` (`service/audit/MemoryRateLimiterService.java:34`) | `{ RateLimiter rateLimiter = rateLimiters.computeIfAbsent(key, k -> { RateLimitConfig config = configs.getOrDefault(k, new RateLimitConfig(100.0, 1));  …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `setRateLimit` (`service/audit/MemoryRateLimiterService.java:47`) | `{ log.info("Setting rate limit for key: {}, permitsPerSecond: {}", key, permitsPerSecond); configs.put(key, new RateLimitConfig(permitsPerSecond, 1)); …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `setRateLimit` (`service/audit/MemoryRateLimiterService.java:58`) | `{ log.info("Setting rate limit for key: {}, permitsPerSecond: {}, warmupPeriod: {} {}", key, permitsPerSecond, warmupPeriod, unit); int warmupSeconds  …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `removeRateLimit` (`service/audit/MemoryRateLimiterService.java:66`) | `{ log.info("Removing rate limit for key: {}", key); rateLimiters.remove(key); configs.remove(key); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `getRate` (`service/audit/MemoryRateLimiterService.java:72`) | `{ RateLimiter rateLimiter = rateLimiters.get(key); return rateLimiter != null ? rateLimiter.getRate() : 0.0; }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `getStats` (`service/audit/MemoryRateLimiterService.java:77`) | `{ Map<String, Object> stats = new ConcurrentHashMap<>(); stats.put("key", key); stats.put("rate", getRate(key)); RateLimitConfig config = configs.get( …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `clearAll` (`service/audit/MemoryRateLimiterService.java:89`) | `{ log.info("Clearing all rate limiters"); rateLimiters.clear(); configs.clear(); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `getQps` (`service/audit/MemoryRateLimiterService.java:104`) | `{ return qps; }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/MemoryRateLimiterService.java` | `getWarmupPeriod` (`service/audit/MemoryRateLimiterService.java:108`) | `{ return warmupPeriod; }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `allowRequest` (`service/audit/RateLimitService.java:19`) | `{ return allowRequest(key, DEFAULT_LIMIT); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `allowRequest` (`service/audit/RateLimitService.java:23`) | `{ long currentTime = System.currentTimeMillis(); Long lastReset = lastResetTime.get(key); if (lastReset == null \|\| currentTime - lastReset > RESET_I …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `getCurrentCount` (`service/audit/RateLimitService.java:47`) | `{ AtomicLong count = requestCounts.get(key); return count != null ? count.get() : 0; }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `resetCount` (`service/audit/RateLimitService.java:52`) | `{ requestCounts.remove(key); lastResetTime.remove(key); log.info("Rate limit count reset for key: {}", key); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `resetAllCounts` (`service/audit/RateLimitService.java:58`) | `{ requestCounts.clear(); lastResetTime.clear(); log.info("All rate limit counts reset"); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `getStats` (`service/audit/RateLimitService.java:64`) | `{ Map<String, Object> stats = new ConcurrentHashMap<>(); stats.put("key", key); stats.put("currentCount", getCurrentCount(key)); stats.put("limit", DE …` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `setLimit` (`service/audit/RateLimitService.java:73`) | `{ log.info("Rate limit set for key: {}, limit: {}", key, limit); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/RateLimitService.java` | `removeLimit` (`service/audit/RateLimitService.java:77`) | `{ log.info("Rate limit removed for key: {}", key); }` | 真实逻辑 | 无 | **缺失** |
| `service/audit/impl/ApiAuditServiceImpl.java` | `logApiAccess` (`service/audit/impl/ApiAuditServiceImpl.java:8`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditApiLogServiceImpl.java` | `pageQuery` (`service/audit/impl/AuditApiLogServiceImpl.java:16`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditApiLogServiceImpl.java` | `countQuery` (`service/audit/impl/AuditApiLogServiceImpl.java:21`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditApiLogServiceImpl.java` | `getStats` (`service/audit/impl/AuditApiLogServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditApiLogServiceImpl.java` | `exportList` (`service/audit/impl/AuditApiLogServiceImpl.java:31`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditApiLogServiceImpl.java` | `logApi` (`service/audit/impl/AuditApiLogServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditApiLogServiceImpl.java` | `checkRateLimit` (`service/audit/impl/AuditApiLogServiceImpl.java:41`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditIpBlacklistServiceImpl.java` | `pageQuery` (`service/audit/impl/AuditIpBlacklistServiceImpl.java:17`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditIpBlacklistServiceImpl.java` | `countQuery` (`service/audit/impl/AuditIpBlacklistServiceImpl.java:22`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditIpBlacklistServiceImpl.java` | `addToBlacklist` (`service/audit/impl/AuditIpBlacklistServiceImpl.java:27`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditIpBlacklistServiceImpl.java` | `removeFromBlacklist` (`service/audit/impl/AuditIpBlacklistServiceImpl.java:32`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditIpBlacklistServiceImpl.java` | `isBlacklisted` (`service/audit/impl/AuditIpBlacklistServiceImpl.java:37`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditIpBlacklistServiceImpl.java` | `updateBlacklist` (`service/audit/impl/AuditIpBlacklistServiceImpl.java:42`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditIpBlacklistServiceImpl.java` | `toggleBlacklist` (`service/audit/impl/AuditIpBlacklistServiceImpl.java:47`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditLoginLogServiceImpl.java` | `pageQuery` (`service/audit/impl/AuditLoginLogServiceImpl.java:16`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditLoginLogServiceImpl.java` | `countQuery` (`service/audit/impl/AuditLoginLogServiceImpl.java:21`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditLoginLogServiceImpl.java` | `getStats` (`service/audit/impl/AuditLoginLogServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditLoginLogServiceImpl.java` | `exportList` (`service/audit/impl/AuditLoginLogServiceImpl.java:31`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditLoginLogServiceImpl.java` | `logLogin` (`service/audit/impl/AuditLoginLogServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditLoginLogServiceImpl.java` | `detectAbnormalLocation` (`service/audit/impl/AuditLoginLogServiceImpl.java:41`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditOperationLogServiceImpl.java` | `pageQuery` (`service/audit/impl/AuditOperationLogServiceImpl.java:16`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditOperationLogServiceImpl.java` | `countQuery` (`service/audit/impl/AuditOperationLogServiceImpl.java:21`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditOperationLogServiceImpl.java` | `getStats` (`service/audit/impl/AuditOperationLogServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditOperationLogServiceImpl.java` | `exportList` (`service/audit/impl/AuditOperationLogServiceImpl.java:31`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditOperationLogServiceImpl.java` | `logOperation` (`service/audit/impl/AuditOperationLogServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditRateLimitConfigServiceImpl.java` | `pageQuery` (`service/audit/impl/AuditRateLimitConfigServiceImpl.java:16`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditRateLimitConfigServiceImpl.java` | `countQuery` (`service/audit/impl/AuditRateLimitConfigServiceImpl.java:21`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditRateLimitConfigServiceImpl.java` | `createConfig` (`service/audit/impl/AuditRateLimitConfigServiceImpl.java:26`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditRateLimitConfigServiceImpl.java` | `updateConfig` (`service/audit/impl/AuditRateLimitConfigServiceImpl.java:31`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditRateLimitConfigServiceImpl.java` | `deleteConfig` (`service/audit/impl/AuditRateLimitConfigServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditRateLimitConfigServiceImpl.java` | `toggleConfig` (`service/audit/impl/AuditRateLimitConfigServiceImpl.java:41`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditRateLimitConfigServiceImpl.java` | `getEnabledConfigs` (`service/audit/impl/AuditRateLimitConfigServiceImpl.java:46`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditSecurityAlertServiceImpl.java` | `pageQuery` (`service/audit/impl/AuditSecurityAlertServiceImpl.java:16`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditSecurityAlertServiceImpl.java` | `countQuery` (`service/audit/impl/AuditSecurityAlertServiceImpl.java:21`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditSecurityAlertServiceImpl.java` | `getStats` (`service/audit/impl/AuditSecurityAlertServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/audit/impl/AuditSecurityAlertServiceImpl.java` | `createAlert` (`service/audit/impl/AuditSecurityAlertServiceImpl.java:31`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditSecurityAlertServiceImpl.java` | `handleAlert` (`service/audit/impl/AuditSecurityAlertServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditSecurityAlertServiceImpl.java` | `ignoreAlert` (`service/audit/impl/AuditSecurityAlertServiceImpl.java:41`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/audit/impl/AuditSecurityAlertServiceImpl.java` | `sendNotification` (`service/audit/impl/AuditSecurityAlertServiceImpl.java:46`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `handleException` (`service/exception/impl/ExceptionHandlerServiceImpl.java:16`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `handleException` (`service/exception/impl/ExceptionHandlerServiceImpl.java:21`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `handleExceptionAsync` (`service/exception/impl/ExceptionHandlerServiceImpl.java:26`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `compensate` (`service/exception/impl/ExceptionHandlerServiceImpl.java:31`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `sendNotification` (`service/exception/impl/ExceptionHandlerServiceImpl.java:38`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `escalate` (`service/exception/impl/ExceptionHandlerServiceImpl.java:45`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `resolve` (`service/exception/impl/ExceptionHandlerServiceImpl.java:50`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `close` (`service/exception/impl/ExceptionHandlerServiceImpl.java:58`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `assign` (`service/exception/impl/ExceptionHandlerServiceImpl.java:63`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/exception/impl/ExceptionHandlerServiceImpl.java` | `getProcessProgress` (`service/exception/impl/ExceptionHandlerServiceImpl.java:68`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `handleException` (`service/impl/exception/ExceptionHandlerServiceImpl.java:14`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `handleException` (`service/impl/exception/ExceptionHandlerServiceImpl.java:19`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `handleExceptionAsync` (`service/impl/exception/ExceptionHandlerServiceImpl.java:24`) | `{ // TODO: implement }` | TODO | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `compensate` (`service/impl/exception/ExceptionHandlerServiceImpl.java:29`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `sendNotification` (`service/impl/exception/ExceptionHandlerServiceImpl.java:34`) | `{ // TODO: implement }` | TODO | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `escalate` (`service/impl/exception/ExceptionHandlerServiceImpl.java:39`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `resolve` (`service/impl/exception/ExceptionHandlerServiceImpl.java:44`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `close` (`service/impl/exception/ExceptionHandlerServiceImpl.java:49`) | `{ // TODO: implement }` | TODO | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `assign` (`service/impl/exception/ExceptionHandlerServiceImpl.java:54`) | `{ // TODO: implement }` | TODO | 无 | **缺失** |
| `service/impl/exception/ExceptionHandlerServiceImpl.java` | `getProcessProgress` (`service/impl/exception/ExceptionHandlerServiceImpl.java:59`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `create` (`service/risk/impl/AttackRecordServiceImpl.java:15`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `update` (`service/risk/impl/AttackRecordServiceImpl.java:20`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `delete` (`service/risk/impl/AttackRecordServiceImpl.java:25`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getById` (`service/risk/impl/AttackRecordServiceImpl.java:30`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getPage` (`service/risk/impl/AttackRecordServiceImpl.java:35`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getAll` (`service/risk/impl/AttackRecordServiceImpl.java:40`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getByType` (`service/risk/impl/AttackRecordServiceImpl.java:45`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getByIp` (`service/risk/impl/AttackRecordServiceImpl.java:50`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getByStatus` (`service/risk/impl/AttackRecordServiceImpl.java:55`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `blockIp` (`service/risk/impl/AttackRecordServiceImpl.java:60`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `unblockIp` (`service/risk/impl/AttackRecordServiceImpl.java:65`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `countByType` (`service/risk/impl/AttackRecordServiceImpl.java:70`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `countTotal` (`service/risk/impl/AttackRecordServiceImpl.java:75`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getList` (`service/risk/impl/AttackRecordServiceImpl.java:80`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `getDetail` (`service/risk/impl/AttackRecordServiceImpl.java:85`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/AttackRecordServiceImpl.java` | `blockIp` (`service/risk/impl/AttackRecordServiceImpl.java:90`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `create` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:16`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `update` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:21`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `delete` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:26`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `batchAudit` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:31`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getById` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:36`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getPage` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:41`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getPendingDetections` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:46`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getHighRiskDetections` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:51`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getByIpAddress` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:56`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getByDeviceId` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:61`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getByUserId` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:66`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `getByConfidenceScore` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:71`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `countByDetectionType` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:76`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `countByStatus` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:81`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `confirmBrushOrder` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:86`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `markAsFalsePositive` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:91`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `ignoreDetection` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:96`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `detectIpRisk` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:101`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `detectDeviceRisk` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:106`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `detectFrequencyRisk` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:111`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `calculateRiskScore` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:116`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `assessRiskLevel` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:121`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `blacklistUser` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:126`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/BrushOrderDetectionServiceImpl.java` | `removeFromBlacklist` (`service/risk/impl/BrushOrderDetectionServiceImpl.java:131`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `createAccessLog` (`service/risk/impl/DataAccessLogServiceImpl.java:16`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `getPage` (`service/risk/impl/DataAccessLogServiceImpl.java:21`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `getById` (`service/risk/impl/DataAccessLogServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `markAsCompliant` (`service/risk/impl/DataAccessLogServiceImpl.java:31`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `markAsNonCompliant` (`service/risk/impl/DataAccessLogServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `countAccess` (`service/risk/impl/DataAccessLogServiceImpl.java:41`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `getAbnormalAccessList` (`service/risk/impl/DataAccessLogServiceImpl.java:46`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `getList` (`service/risk/impl/DataAccessLogServiceImpl.java:51`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `getDetail` (`service/risk/impl/DataAccessLogServiceImpl.java:56`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAccessLogServiceImpl.java` | `getStatistics` (`service/risk/impl/DataAccessLogServiceImpl.java:61`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `createAnomaly` (`service/risk/impl/DataAnomalyServiceImpl.java:16`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `getPage` (`service/risk/impl/DataAnomalyServiceImpl.java:21`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `getById` (`service/risk/impl/DataAnomalyServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `handleAnomaly` (`service/risk/impl/DataAnomalyServiceImpl.java:31`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `ignoreAnomaly` (`service/risk/impl/DataAnomalyServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `getPendingAnomalies` (`service/risk/impl/DataAnomalyServiceImpl.java:41`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `countAnomalies` (`service/risk/impl/DataAnomalyServiceImpl.java:46`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `getList` (`service/risk/impl/DataAnomalyServiceImpl.java:51`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `getDetail` (`service/risk/impl/DataAnomalyServiceImpl.java:56`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `handleAnomaly` (`service/risk/impl/DataAnomalyServiceImpl.java:61`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `applyDataExport` (`service/risk/impl/DataAnomalyServiceImpl.java:66`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `getExportList` (`service/risk/impl/DataAnomalyServiceImpl.java:71`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `approveDataExport` (`service/risk/impl/DataAnomalyServiceImpl.java:76`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `getComplianceList` (`service/risk/impl/DataAnomalyServiceImpl.java:81`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `executeComplianceCheck` (`service/risk/impl/DataAnomalyServiceImpl.java:86`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/DataAnomalyServiceImpl.java` | `batchHandleAnomaly` (`service/risk/impl/DataAnomalyServiceImpl.java:91`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `create` (`service/risk/impl/ImageAuditServiceImpl.java:14`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `update` (`service/risk/impl/ImageAuditServiceImpl.java:19`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `delete` (`service/risk/impl/ImageAuditServiceImpl.java:24`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `batchOperation` (`service/risk/impl/ImageAuditServiceImpl.java:29`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getById` (`service/risk/impl/ImageAuditServiceImpl.java:34`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getPage` (`service/risk/impl/ImageAuditServiceImpl.java:39`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getAll` (`service/risk/impl/ImageAuditServiceImpl.java:44`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getByAuditResult` (`service/risk/impl/ImageAuditServiceImpl.java:49`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getByStatus` (`service/risk/impl/ImageAuditServiceImpl.java:54`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getByImageType` (`service/risk/impl/ImageAuditServiceImpl.java:59`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getByEntity` (`service/risk/impl/ImageAuditServiceImpl.java:64`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getByImageUrl` (`service/risk/impl/ImageAuditServiceImpl.java:69`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getPending` (`service/risk/impl/ImageAuditServiceImpl.java:74`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `getNeedsManualReview` (`service/risk/impl/ImageAuditServiceImpl.java:79`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `manualReview` (`service/risk/impl/ImageAuditServiceImpl.java:84`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `addToBlacklist` (`service/risk/impl/ImageAuditServiceImpl.java:89`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `removeFromBlacklist` (`service/risk/impl/ImageAuditServiceImpl.java:94`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `isBlacklisted` (`service/risk/impl/ImageAuditServiceImpl.java:99`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `countByAuditResult` (`service/risk/impl/ImageAuditServiceImpl.java:104`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `countByStatus` (`service/risk/impl/ImageAuditServiceImpl.java:109`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `countByImageType` (`service/risk/impl/ImageAuditServiceImpl.java:114`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `countBlacklisted` (`service/risk/impl/ImageAuditServiceImpl.java:119`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `countTotal` (`service/risk/impl/ImageAuditServiceImpl.java:124`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageAuditServiceImpl.java` | `simulateAiAudit` (`service/risk/impl/ImageAuditServiceImpl.java:129`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `create` (`service/risk/impl/ImageBlacklistServiceImpl.java:14`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `update` (`service/risk/impl/ImageBlacklistServiceImpl.java:19`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `delete` (`service/risk/impl/ImageBlacklistServiceImpl.java:24`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `batchOperation` (`service/risk/impl/ImageBlacklistServiceImpl.java:29`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getById` (`service/risk/impl/ImageBlacklistServiceImpl.java:34`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getPage` (`service/risk/impl/ImageBlacklistServiceImpl.java:39`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getAll` (`service/risk/impl/ImageBlacklistServiceImpl.java:44`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getByBlacklistType` (`service/risk/impl/ImageBlacklistServiceImpl.java:49`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getByStatus` (`service/risk/impl/ImageBlacklistServiceImpl.java:54`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getByEntity` (`service/risk/impl/ImageBlacklistServiceImpl.java:59`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getByImageHash` (`service/risk/impl/ImageBlacklistServiceImpl.java:64`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `getActive` (`service/risk/impl/ImageBlacklistServiceImpl.java:69`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `isInBlacklist` (`service/risk/impl/ImageBlacklistServiceImpl.java:74`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `countByBlacklistType` (`service/risk/impl/ImageBlacklistServiceImpl.java:79`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `countByStatus` (`service/risk/impl/ImageBlacklistServiceImpl.java:84`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `countByEntityType` (`service/risk/impl/ImageBlacklistServiceImpl.java:89`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `countActive` (`service/risk/impl/ImageBlacklistServiceImpl.java:94`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `countTotal` (`service/risk/impl/ImageBlacklistServiceImpl.java:99`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/ImageBlacklistServiceImpl.java` | `expireOverdueBlacklist` (`service/risk/impl/ImageBlacklistServiceImpl.java:104`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `create` (`service/risk/impl/LoginLogServiceImpl.java:15`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getById` (`service/risk/impl/LoginLogServiceImpl.java:20`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getPage` (`service/risk/impl/LoginLogServiceImpl.java:25`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getAll` (`service/risk/impl/LoginLogServiceImpl.java:30`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getByUserId` (`service/risk/impl/LoginLogServiceImpl.java:35`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getByIp` (`service/risk/impl/LoginLogServiceImpl.java:40`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getFailedLogins` (`service/risk/impl/LoginLogServiceImpl.java:45`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `countByStatus` (`service/risk/impl/LoginLogServiceImpl.java:50`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `countTotal` (`service/risk/impl/LoginLogServiceImpl.java:55`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `countFailed` (`service/risk/impl/LoginLogServiceImpl.java:60`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getList` (`service/risk/impl/LoginLogServiceImpl.java:65`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/LoginLogServiceImpl.java` | `getAbnormalList` (`service/risk/impl/LoginLogServiceImpl.java:70`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `createQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:16`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `updateQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:21`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `deleteQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:26`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getPage` (`service/risk/impl/MerchantQualificationServiceImpl.java:31`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getById` (`service/risk/impl/MerchantQualificationServiceImpl.java:36`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `auditQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:41`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `auditQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:46`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getPendingQualifications` (`service/risk/impl/MerchantQualificationServiceImpl.java:51`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getExpiringQualifications` (`service/risk/impl/MerchantQualificationServiceImpl.java:56`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getStatistics` (`service/risk/impl/MerchantQualificationServiceImpl.java:61`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getAuditList` (`service/risk/impl/MerchantQualificationServiceImpl.java:66`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getDetail` (`service/risk/impl/MerchantQualificationServiceImpl.java:71`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getExpiringList` (`service/risk/impl/MerchantQualificationServiceImpl.java:76`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getExpiredList` (`service/risk/impl/MerchantQualificationServiceImpl.java:81`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getFakeList` (`service/risk/impl/MerchantQualificationServiceImpl.java:86`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `markFakeQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:91`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `cancelFakeQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:96`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `getStatistics` (`service/risk/impl/MerchantQualificationServiceImpl.java:101`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `batchAuditQualification` (`service/risk/impl/MerchantQualificationServiceImpl.java:106`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/MerchantQualificationServiceImpl.java` | `sendExpireNotice` (`service/risk/impl/MerchantQualificationServiceImpl.java:111`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `create` (`service/risk/impl/PriceBaselineServiceImpl.java:16`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `update` (`service/risk/impl/PriceBaselineServiceImpl.java:21`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `delete` (`service/risk/impl/PriceBaselineServiceImpl.java:26`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `batchImport` (`service/risk/impl/PriceBaselineServiceImpl.java:31`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `batchOperation` (`service/risk/impl/PriceBaselineServiceImpl.java:36`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getById` (`service/risk/impl/PriceBaselineServiceImpl.java:41`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getPage` (`service/risk/impl/PriceBaselineServiceImpl.java:46`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getByProductType` (`service/risk/impl/PriceBaselineServiceImpl.java:51`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getByCategoryId` (`service/risk/impl/PriceBaselineServiceImpl.java:56`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getAllEnabled` (`service/risk/impl/PriceBaselineServiceImpl.java:61`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getByProductType` (`service/risk/impl/PriceBaselineServiceImpl.java:66`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `searchByKeyword` (`service/risk/impl/PriceBaselineServiceImpl.java:71`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `countByProductType` (`service/risk/impl/PriceBaselineServiceImpl.java:76`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `countByStatus` (`service/risk/impl/PriceBaselineServiceImpl.java:81`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `countByBaselineType` (`service/risk/impl/PriceBaselineServiceImpl.java:86`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `countByDataSource` (`service/risk/impl/PriceBaselineServiceImpl.java:91`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getPriceRange` (`service/risk/impl/PriceBaselineServiceImpl.java:96`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `toggleStatus` (`service/risk/impl/PriceBaselineServiceImpl.java:101`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `checkPriceAbnormal` (`service/risk/impl/PriceBaselineServiceImpl.java:106`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceBaselineServiceImpl.java` | `getBaselinePrice` (`service/risk/impl/PriceBaselineServiceImpl.java:111`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getById` (`service/risk/impl/PriceMonitorServiceImpl.java:16`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getPage` (`service/risk/impl/PriceMonitorServiceImpl.java:21`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getByProductId` (`service/risk/impl/PriceMonitorServiceImpl.java:26`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getByMerchantId` (`service/risk/impl/PriceMonitorServiceImpl.java:31`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getPendingRecords` (`service/risk/impl/PriceMonitorServiceImpl.java:36`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getAutoBlockedRecords` (`service/risk/impl/PriceMonitorServiceImpl.java:41`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getCriticalRecords` (`service/risk/impl/PriceMonitorServiceImpl.java:46`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `handleRecord` (`service/risk/impl/PriceMonitorServiceImpl.java:51`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `batchOperation` (`service/risk/impl/PriceMonitorServiceImpl.java:56`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `detectPrice` (`service/risk/impl/PriceMonitorServiceImpl.java:61`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `isTooLowPrice` (`service/risk/impl/PriceMonitorServiceImpl.java:70`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `isTooHighPrice` (`service/risk/impl/PriceMonitorServiceImpl.java:75`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `isFlashSale` (`service/risk/impl/PriceMonitorServiceImpl.java:80`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `autoBlock` (`service/risk/impl/PriceMonitorServiceImpl.java:85`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `createMonitorRecord` (`service/risk/impl/PriceMonitorServiceImpl.java:90`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `countByAbnormalLevel` (`service/risk/impl/PriceMonitorServiceImpl.java:102`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `countByAbnormalType` (`service/risk/impl/PriceMonitorServiceImpl.java:107`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `countByStatus` (`service/risk/impl/PriceMonitorServiceImpl.java:112`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `countByMerchant` (`service/risk/impl/PriceMonitorServiceImpl.java:117`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getTopDeviationRecords` (`service/risk/impl/PriceMonitorServiceImpl.java:122`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getFlashSaleRecords` (`service/risk/impl/PriceMonitorServiceImpl.java:127`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `getPriceFraudRecords` (`service/risk/impl/PriceMonitorServiceImpl.java:132`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `countTodayRecords` (`service/risk/impl/PriceMonitorServiceImpl.java:137`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `countTodayBlocked` (`service/risk/impl/PriceMonitorServiceImpl.java:142`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/PriceMonitorServiceImpl.java` | `calculatePriceDeviation` (`service/risk/impl/PriceMonitorServiceImpl.java:147`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `auditContent` (`service/risk/impl/RiskContentServiceImpl.java:20`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `auditText` (`service/risk/impl/RiskContentServiceImpl.java:22`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `auditImage` (`service/risk/impl/RiskContentServiceImpl.java:23`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `detectSensitiveWords` (`service/risk/impl/RiskContentServiceImpl.java:24`) | `{ return java.util.Collections.emptyList(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `addSensitiveWord` (`service/risk/impl/RiskContentServiceImpl.java:25`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `batchAddSensitiveWords` (`service/risk/impl/RiskContentServiceImpl.java:26`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `deleteSensitiveWord` (`service/risk/impl/RiskContentServiceImpl.java:27`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getSensitiveWords` (`service/risk/impl/RiskContentServiceImpl.java:28`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `handleContentReport` (`service/risk/impl/RiskContentServiceImpl.java:29`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `auditContentManual` (`service/risk/impl/RiskContentServiceImpl.java:30`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getPendingAudits` (`service/risk/impl/RiskContentServiceImpl.java:31`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getAuditStatistics` (`service/risk/impl/RiskContentServiceImpl.java:32`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `countByContentType` (`service/risk/impl/RiskContentServiceImpl.java:33`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `countByAuditStatus` (`service/risk/impl/RiskContentServiceImpl.java:34`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getAuditLogs` (`service/risk/impl/RiskContentServiceImpl.java:35`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `batchAuditContents` (`service/risk/impl/RiskContentServiceImpl.java:36`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `resetSensitiveWordCounts` (`service/risk/impl/RiskContentServiceImpl.java:37`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `exportSensitiveWords` (`service/risk/impl/RiskContentServiceImpl.java:38`) | `{ return ""; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `importSensitiveWords` (`service/risk/impl/RiskContentServiceImpl.java:39`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getAuditList` (`service/risk/impl/RiskContentServiceImpl.java:40`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getAuditDetail` (`service/risk/impl/RiskContentServiceImpl.java:41`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `auditContent` (`service/risk/impl/RiskContentServiceImpl.java:42`) | `{ }` | 空实现 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getReportList` (`service/risk/impl/RiskContentServiceImpl.java:43`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `handleReport` (`service/risk/impl/RiskContentServiceImpl.java:44`) | `{ }` | 空实现 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getAuditLogList` (`service/risk/impl/RiskContentServiceImpl.java:45`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskContentServiceImpl.java` | `getStatistics` (`service/risk/impl/RiskContentServiceImpl.java:46`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getDashboardStats` (`service/risk/impl/RiskDashboardServiceImpl.java:16`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRiskTrend` (`service/risk/impl/RiskDashboardServiceImpl.java:21`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRiskDistribution` (`service/risk/impl/RiskDashboardServiceImpl.java:26`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRiskTypeStats` (`service/risk/impl/RiskDashboardServiceImpl.java:31`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getHighRiskEvents` (`service/risk/impl/RiskDashboardServiceImpl.java:36`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRealTimeWarnings` (`service/risk/impl/RiskDashboardServiceImpl.java:41`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRuleExecutionStats` (`service/risk/impl/RiskDashboardServiceImpl.java:46`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getOverview` (`service/risk/impl/RiskDashboardServiceImpl.java:51`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRiskTrend` (`service/risk/impl/RiskDashboardServiceImpl.java:56`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRiskDistribution` (`service/risk/impl/RiskDashboardServiceImpl.java:61`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getPendingRiskList` (`service/risk/impl/RiskDashboardServiceImpl.java:66`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getTransactionStats` (`service/risk/impl/RiskDashboardServiceImpl.java:71`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getContentStats` (`service/risk/impl/RiskDashboardServiceImpl.java:76`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getQualificationStats` (`service/risk/impl/RiskDashboardServiceImpl.java:81`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getDataStats` (`service/risk/impl/RiskDashboardServiceImpl.java:86`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getSecurityStats` (`service/risk/impl/RiskDashboardServiceImpl.java:91`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getWarningStats` (`service/risk/impl/RiskDashboardServiceImpl.java:96`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getLevelDistribution` (`service/risk/impl/RiskDashboardServiceImpl.java:101`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getHandleEfficiency` (`service/risk/impl/RiskDashboardServiceImpl.java:106`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getTopSources` (`service/risk/impl/RiskDashboardServiceImpl.java:111`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDashboardServiceImpl.java` | `getRealtimeActivities` (`service/risk/impl/RiskDashboardServiceImpl.java:116`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `logDataAccess` (`service/risk/impl/RiskDataServiceImpl.java:19`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `batchLogDataAccess` (`service/risk/impl/RiskDataServiceImpl.java:21`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `getDataAccessLogs` (`service/risk/impl/RiskDataServiceImpl.java:22`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `detectDataAnomaly` (`service/risk/impl/RiskDataServiceImpl.java:23`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `recordDataAnomaly` (`service/risk/impl/RiskDataServiceImpl.java:24`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `getDataAnomalies` (`service/risk/impl/RiskDataServiceImpl.java:25`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `handleDataAnomaly` (`service/risk/impl/RiskDataServiceImpl.java:26`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `auditDataExport` (`service/risk/impl/RiskDataServiceImpl.java:27`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `getDataExportAudits` (`service/risk/impl/RiskDataServiceImpl.java:28`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `checkDataCompliance` (`service/risk/impl/RiskDataServiceImpl.java:29`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `batchCheckDataCompliance` (`service/risk/impl/RiskDataServiceImpl.java:30`) | `{ return java.util.Collections.emptyList(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `getDataAccessStatistics` (`service/risk/impl/RiskDataServiceImpl.java:31`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `countAccessByUser` (`service/risk/impl/RiskDataServiceImpl.java:32`) | `{ return java.util.Collections.emptyList(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `countByDataType` (`service/risk/impl/RiskDataServiceImpl.java:33`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `countByAction` (`service/risk/impl/RiskDataServiceImpl.java:34`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `detectBatchOperation` (`service/risk/impl/RiskDataServiceImpl.java:35`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `detectOffHourAccess` (`service/risk/impl/RiskDataServiceImpl.java:36`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `exportDataAccessLogs` (`service/risk/impl/RiskDataServiceImpl.java:37`) | `{ return ""; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskDataServiceImpl.java` | `cleanupExpiredLogs` (`service/risk/impl/RiskDataServiceImpl.java:38`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `create` (`service/risk/impl/RiskModelServiceImpl.java:14`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `update` (`service/risk/impl/RiskModelServiceImpl.java:19`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `delete` (`service/risk/impl/RiskModelServiceImpl.java:24`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `getById` (`service/risk/impl/RiskModelServiceImpl.java:29`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `getPage` (`service/risk/impl/RiskModelServiceImpl.java:34`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `getAll` (`service/risk/impl/RiskModelServiceImpl.java:39`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `trainModel` (`service/risk/impl/RiskModelServiceImpl.java:44`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `deployModel` (`service/risk/impl/RiskModelServiceImpl.java:49`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/RiskModelServiceImpl.java` | `evaluateModel` (`service/risk/impl/RiskModelServiceImpl.java:54`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `auditQualification` (`service/risk/impl/RiskQualificationServiceImpl.java:19`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `batchAuditQualifications` (`service/risk/impl/RiskQualificationServiceImpl.java:21`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `getPendingAudits` (`service/risk/impl/RiskQualificationServiceImpl.java:22`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `checkExpiringQualifications` (`service/risk/impl/RiskQualificationServiceImpl.java:23`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `createExpiryReminder` (`service/risk/impl/RiskQualificationServiceImpl.java:24`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `getExpiringQualifications` (`service/risk/impl/RiskQualificationServiceImpl.java:25`) | `{ return java.util.Collections.emptyList(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `detectFakeQualification` (`service/risk/impl/RiskQualificationServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `recordFakeQualification` (`service/risk/impl/RiskQualificationServiceImpl.java:27`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `handleFakeQualification` (`service/risk/impl/RiskQualificationServiceImpl.java:28`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `getFakeQualifications` (`service/risk/impl/RiskQualificationServiceImpl.java:29`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `getQualificationStatistics` (`service/risk/impl/RiskQualificationServiceImpl.java:30`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `countByEntityType` (`service/risk/impl/RiskQualificationServiceImpl.java:31`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `countByQualificationType` (`service/risk/impl/RiskQualificationServiceImpl.java:32`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `countByStatus` (`service/risk/impl/RiskQualificationServiceImpl.java:33`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `getAuditLogs` (`service/risk/impl/RiskQualificationServiceImpl.java:34`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `validateQualification` (`service/risk/impl/RiskQualificationServiceImpl.java:35`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `updateQualificationStatus` (`service/risk/impl/RiskQualificationServiceImpl.java:36`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `revokeQualification` (`service/risk/impl/RiskQualificationServiceImpl.java:37`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `renewQualification` (`service/risk/impl/RiskQualificationServiceImpl.java:38`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `exportQualifications` (`service/risk/impl/RiskQualificationServiceImpl.java:39`) | `{ return ""; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskQualificationServiceImpl.java` | `getFakeQualificationStatistics` (`service/risk/impl/RiskQualificationServiceImpl.java:40`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `createRule` (`service/risk/impl/RiskRuleServiceImpl.java:16`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `updateRule` (`service/risk/impl/RiskRuleServiceImpl.java:18`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `deleteRule` (`service/risk/impl/RiskRuleServiceImpl.java:19`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `getRules` (`service/risk/impl/RiskRuleServiceImpl.java:20`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `toggleRule` (`service/risk/impl/RiskRuleServiceImpl.java:21`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `matchRules` (`service/risk/impl/RiskRuleServiceImpl.java:22`) | `{ return java.util.Collections.emptyList(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `executeRule` (`service/risk/impl/RiskRuleServiceImpl.java:23`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `createModel` (`service/risk/impl/RiskRuleServiceImpl.java:24`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `updateModel` (`service/risk/impl/RiskRuleServiceImpl.java:25`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `getModels` (`service/risk/impl/RiskRuleServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `assessRisk` (`service/risk/impl/RiskRuleServiceImpl.java:27`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `createRuleVersion` (`service/risk/impl/RiskRuleServiceImpl.java:28`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `rollbackRuleVersion` (`service/risk/impl/RiskRuleServiceImpl.java:29`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `testRule` (`service/risk/impl/RiskRuleServiceImpl.java:30`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `getRuleStatistics` (`service/risk/impl/RiskRuleServiceImpl.java:31`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `exportRules` (`service/risk/impl/RiskRuleServiceImpl.java:32`) | `{ return ""; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `importRules` (`service/risk/impl/RiskRuleServiceImpl.java:33`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskRuleServiceImpl.java` | `clearRuleCache` (`service/risk/impl/RiskRuleServiceImpl.java:34`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `recordSecurityEvent` (`service/risk/impl/RiskSecurityServiceImpl.java:17`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `checkLoginSecurity` (`service/risk/impl/RiskSecurityServiceImpl.java:19`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `logLoginAttempt` (`service/risk/impl/RiskSecurityServiceImpl.java:20`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `detectBruteForce` (`service/risk/impl/RiskSecurityServiceImpl.java:21`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `detectAndBlockAttack` (`service/risk/impl/RiskSecurityServiceImpl.java:22`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `getSecurityEvents` (`service/risk/impl/RiskSecurityServiceImpl.java:23`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `handleSecurityEvent` (`service/risk/impl/RiskSecurityServiceImpl.java:24`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `getSecurityStatistics` (`service/risk/impl/RiskSecurityServiceImpl.java:25`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `getVulnerabilities` (`service/risk/impl/RiskSecurityServiceImpl.java:26`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `recordVulnerability` (`service/risk/impl/RiskSecurityServiceImpl.java:27`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `fixVulnerability` (`service/risk/impl/RiskSecurityServiceImpl.java:28`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `addToIPBlacklist` (`service/risk/impl/RiskSecurityServiceImpl.java:29`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `isIPBlacklisted` (`service/risk/impl/RiskSecurityServiceImpl.java:30`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `removeFromIPBlacklist` (`service/risk/impl/RiskSecurityServiceImpl.java:31`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `getAttackStatistics` (`service/risk/impl/RiskSecurityServiceImpl.java:32`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskSecurityServiceImpl.java` | `exportSecurityEvents` (`service/risk/impl/RiskSecurityServiceImpl.java:33`) | `{ return ""; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getList` (`service/risk/impl/RiskTransactionServiceImpl.java:22`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getDetail` (`service/risk/impl/RiskTransactionServiceImpl.java:27`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `handleRisk` (`service/risk/impl/RiskTransactionServiceImpl.java:32`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getBrushList` (`service/risk/impl/RiskTransactionServiceImpl.java:37`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getMaliciousList` (`service/risk/impl/RiskTransactionServiceImpl.java:42`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getWarningList` (`service/risk/impl/RiskTransactionServiceImpl.java:47`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getStatistics` (`service/risk/impl/RiskTransactionServiceImpl.java:52`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `batchHandleRisk` (`service/risk/impl/RiskTransactionServiceImpl.java:57`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `detectTransactionRisk` (`service/risk/impl/RiskTransactionServiceImpl.java:62`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `detectFakeTransaction` (`service/risk/impl/RiskTransactionServiceImpl.java:67`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `detectMaliciousOrder` (`service/risk/impl/RiskTransactionServiceImpl.java:72`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `detectBrushOrder` (`service/risk/impl/RiskTransactionServiceImpl.java:77`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `assessTransactionRisk` (`service/risk/impl/RiskTransactionServiceImpl.java:82`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `addRiskRecord` (`service/risk/impl/RiskTransactionServiceImpl.java:87`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `updateRiskStatus` (`service/risk/impl/RiskTransactionServiceImpl.java:92`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getPendingRisks` (`service/risk/impl/RiskTransactionServiceImpl.java:97`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getRiskStatistics` (`service/risk/impl/RiskTransactionServiceImpl.java:102`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `countByRiskLevel` (`service/risk/impl/RiskTransactionServiceImpl.java:107`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `countByRiskType` (`service/risk/impl/RiskTransactionServiceImpl.java:112`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getTopRiskUsers` (`service/risk/impl/RiskTransactionServiceImpl.java:117`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `getTopRiskMerchants` (`service/risk/impl/RiskTransactionServiceImpl.java:122`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `createTransactionWarning` (`service/risk/impl/RiskTransactionServiceImpl.java:127`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskTransactionServiceImpl.java` | `batchHandleRisks` (`service/risk/impl/RiskTransactionServiceImpl.java:132`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `createWarningConfig` (`service/risk/impl/RiskWarningServiceImpl.java:17`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `updateWarningConfig` (`service/risk/impl/RiskWarningServiceImpl.java:19`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `deleteWarningConfig` (`service/risk/impl/RiskWarningServiceImpl.java:20`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `getWarningConfigs` (`service/risk/impl/RiskWarningServiceImpl.java:21`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `toggleWarningConfig` (`service/risk/impl/RiskWarningServiceImpl.java:22`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `triggerWarning` (`service/risk/impl/RiskWarningServiceImpl.java:23`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `sendWarningNotification` (`service/risk/impl/RiskWarningServiceImpl.java:24`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `getWarningRecords` (`service/risk/impl/RiskWarningServiceImpl.java:25`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `handleWarning` (`service/risk/impl/RiskWarningServiceImpl.java:26`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `batchHandleWarnings` (`service/risk/impl/RiskWarningServiceImpl.java:27`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `getPendingWarnings` (`service/risk/impl/RiskWarningServiceImpl.java:28`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `getWarningStatistics` (`service/risk/impl/RiskWarningServiceImpl.java:29`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `countByWarningType` (`service/risk/impl/RiskWarningServiceImpl.java:30`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `countByWarningLevel` (`service/risk/impl/RiskWarningServiceImpl.java:31`) | `{ return java.util.Collections.emptyMap(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `getTopWarningSources` (`service/risk/impl/RiskWarningServiceImpl.java:32`) | `{ return java.util.Collections.emptyList(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `getWarningTrend` (`service/risk/impl/RiskWarningServiceImpl.java:33`) | `{ return java.util.Collections.emptyList(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `exportWarningRecords` (`service/risk/impl/RiskWarningServiceImpl.java:34`) | `{ return ""; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `cleanupHandledWarnings` (`service/risk/impl/RiskWarningServiceImpl.java:35`) | `{ return 0; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/RiskWarningServiceImpl.java` | `testWarningNotification` (`service/risk/impl/RiskWarningServiceImpl.java:36`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `create` (`service/risk/impl/SecurityEventServiceImpl.java:15`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `update` (`service/risk/impl/SecurityEventServiceImpl.java:20`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `delete` (`service/risk/impl/SecurityEventServiceImpl.java:25`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getById` (`service/risk/impl/SecurityEventServiceImpl.java:30`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getPage` (`service/risk/impl/SecurityEventServiceImpl.java:35`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getAll` (`service/risk/impl/SecurityEventServiceImpl.java:40`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getByType` (`service/risk/impl/SecurityEventServiceImpl.java:45`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getByLevel` (`service/risk/impl/SecurityEventServiceImpl.java:50`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getByStatus` (`service/risk/impl/SecurityEventServiceImpl.java:55`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `handleEvent` (`service/risk/impl/SecurityEventServiceImpl.java:60`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `countByType` (`service/risk/impl/SecurityEventServiceImpl.java:65`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `countByLevel` (`service/risk/impl/SecurityEventServiceImpl.java:70`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `countTotal` (`service/risk/impl/SecurityEventServiceImpl.java:75`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getList` (`service/risk/impl/SecurityEventServiceImpl.java:80`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getDetail` (`service/risk/impl/SecurityEventServiceImpl.java:85`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `handleSecurityEvent` (`service/risk/impl/SecurityEventServiceImpl.java:90`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `getStatistics` (`service/risk/impl/SecurityEventServiceImpl.java:95`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SecurityEventServiceImpl.java` | `batchHandleSecurityEvent` (`service/risk/impl/SecurityEventServiceImpl.java:100`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `create` (`service/risk/impl/SensitiveWordServiceImpl.java:14`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `update` (`service/risk/impl/SensitiveWordServiceImpl.java:19`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `delete` (`service/risk/impl/SensitiveWordServiceImpl.java:24`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `batchImport` (`service/risk/impl/SensitiveWordServiceImpl.java:29`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `batchOperation` (`service/risk/impl/SensitiveWordServiceImpl.java:34`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `getById` (`service/risk/impl/SensitiveWordServiceImpl.java:39`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `getPage` (`service/risk/impl/SensitiveWordServiceImpl.java:44`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `containsSensitiveWord` (`service/risk/impl/SensitiveWordServiceImpl.java:49`) | `{ return false; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `filterSensitiveWord` (`service/risk/impl/SensitiveWordServiceImpl.java:54`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `getAllEnabled` (`service/risk/impl/SensitiveWordServiceImpl.java:59`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `getHighRiskWords` (`service/risk/impl/SensitiveWordServiceImpl.java:64`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `getByCategory` (`service/risk/impl/SensitiveWordServiceImpl.java:69`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `searchByKeyword` (`service/risk/impl/SensitiveWordServiceImpl.java:74`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `countByCategory` (`service/risk/impl/SensitiveWordServiceImpl.java:79`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `countByLevel` (`service/risk/impl/SensitiveWordServiceImpl.java:84`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `countByStatus` (`service/risk/impl/SensitiveWordServiceImpl.java:89`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `toggleStatus` (`service/risk/impl/SensitiveWordServiceImpl.java:94`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/SensitiveWordServiceImpl.java` | `detectSensitiveWords` (`service/risk/impl/SensitiveWordServiceImpl.java:99`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `create` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:15`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `update` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:20`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `delete` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:25`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `getById` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:30`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `getPage` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:35`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `getAll` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:40`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `getByLevel` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:45`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `getByStatus` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:50`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `fixVulnerability` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:55`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `countByLevel` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:60`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `countTotal` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:65`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `countUnfixed` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:70`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `getList` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:75`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `getDetail` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:80`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `fixVulnerability` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:85`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/VulnerabilityRecordServiceImpl.java` | `executeVulnerabilityScan` (`service/risk/impl/VulnerabilityRecordServiceImpl.java:90`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `create` (`service/risk/impl/WarningConfigServiceImpl.java:13`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `update` (`service/risk/impl/WarningConfigServiceImpl.java:18`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `delete` (`service/risk/impl/WarningConfigServiceImpl.java:23`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `getById` (`service/risk/impl/WarningConfigServiceImpl.java:28`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `getPage` (`service/risk/impl/WarningConfigServiceImpl.java:33`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `getAll` (`service/risk/impl/WarningConfigServiceImpl.java:38`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `getByType` (`service/risk/impl/WarningConfigServiceImpl.java:43`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `toggleStatus` (`service/risk/impl/WarningConfigServiceImpl.java:48`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/WarningConfigServiceImpl.java` | `testConfig` (`service/risk/impl/WarningConfigServiceImpl.java:53`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `getById` (`service/risk/impl/WarningRecordServiceImpl.java:13`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `getPage` (`service/risk/impl/WarningRecordServiceImpl.java:18`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `getAll` (`service/risk/impl/WarningRecordServiceImpl.java:23`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `getByType` (`service/risk/impl/WarningRecordServiceImpl.java:28`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `getByStatus` (`service/risk/impl/WarningRecordServiceImpl.java:33`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `handleWarning` (`service/risk/impl/WarningRecordServiceImpl.java:38`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `countByType` (`service/risk/impl/WarningRecordServiceImpl.java:43`) | `{ return List.of(); }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `countTotal` (`service/risk/impl/WarningRecordServiceImpl.java:48`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `countUnhandled` (`service/risk/impl/WarningRecordServiceImpl.java:53`) | `{ return 0L; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `getNotificationList` (`service/risk/impl/WarningRecordServiceImpl.java:58`) | `{ return null; }` | 固定桩 | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `resendNotification` (`service/risk/impl/WarningRecordServiceImpl.java:64`) | `{ // TODO }` | TODO | 无 | **缺失** |
| `service/risk/impl/WarningRecordServiceImpl.java` | `getStatistics` (`service/risk/impl/WarningRecordServiceImpl.java:69`) | `{ return Map.of(); }` | 固定桩 | 无 | **缺失** |

#### 3.3.2 异常处理器链、切面与全局异常代理逐方法对照

| Java 类 | 方法（源码:行号） | Java 真实逻辑/副作用摘要 | 分类 | Go 对应 | 判定 |
|---|---|---|---|---|---|
| `service/exception/handler/BaseExceptionHandler.java` | `handleException` (`service/exception/handler/BaseExceptionHandler.java:48`) | `{ log.info("开始处理异常：{}, 类型：{}", exceptionRecord.getExceptionNo(), exceptionRecord.getExceptionType()); try { // 1. 保存异常记录 exceptionRecord.setOccurTime( …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `handleException` (`service/exception/handler/BaseExceptionHandler.java:96`) | `{ log.info("根据规则处理异常：{}, 规则：{}", exceptionRecord.getExceptionNo(), rule.getRuleName()); try { // 更新异常记录的规则信息 exceptionRecord.setRuleId(rule.getId());  …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `handleExceptionAsync` (`service/exception/handler/BaseExceptionHandler.java:134`) | `{ // 异步处理，由具体实现类决定如何使用线程池 new Thread(() -> { try { handleException(exceptionRecord); } catch (Exception e) { log.error("异步处理异常失败：{}", exceptionRecord. …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `compensate` (`service/exception/handler/BaseExceptionHandler.java:146`) | `{ log.info("执行补偿：{}, 类型：{}, 金额：{}", exceptionRecord.getExceptionNo(), compensationType, compensationAmount); try { // 由具体业务处理器实现补偿逻辑 CompensationResul …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `sendNotification` (`service/exception/handler/BaseExceptionHandler.java:181`) | `{ log.info("发送通知：{}, 用户：{}, 管理员：{}", exceptionRecord.getExceptionNo(), notifyUser, notifyAdmin); try { LocalDateTime now = LocalDateTime.now(); if (no …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `escalate` (`service/exception/handler/BaseExceptionHandler.java:214`) | `{ log.info("升级异常：{}, 原因：{}", exceptionId, reason); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) { t …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `resolve` (`service/exception/handler/BaseExceptionHandler.java:263`) | `{ log.info("解决异常：{}, 处理人：{}", exceptionId, handlerName); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == nul …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `close` (`service/exception/handler/BaseExceptionHandler.java:318`) | `{ log.info("关闭异常：{}, 处理人：{}", exceptionId, handlerId); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `assign` (`service/exception/handler/BaseExceptionHandler.java:346`) | `{ log.info("分配异常：{}, 处理人：{}", exceptionId, handlerName); try { ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == nul …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `getProcessProgress` (`service/exception/handler/BaseExceptionHandler.java:378`) | `{ Map<String, Object> progress = new HashMap<>(); ExceptionRecord record = exceptionRecordService.getById(exceptionId); if (record == null) { progress …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `findMatchingRule` (`service/exception/handler/BaseExceptionHandler.java:410`) | `{ return ruleService.findMatchingRule( exceptionRecord.getExceptionType(), exceptionRecord.getBusinessType() ); }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `handleWithoutRule` (`service/exception/handler/BaseExceptionHandler.java:420`) | `{ log.info("无匹配规则，使用默认处理：{}", exceptionRecord.getExceptionNo()); // 默认处理：记录日志，通知管理员 ExceptionLevel level = ExceptionLevel.valueOfCode(exceptionRecord. …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `recordProcess` (`service/exception/handler/BaseExceptionHandler.java:499`) | `{ com.petshop.entity.exception.ExceptionProcessRecord processRecord = new com.petshop.entity.exception.ExceptionProcessRecord(); processRecord.setExce …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `recordAuditLog` (`service/exception/handler/BaseExceptionHandler.java:518`) | `{ com.petshop.entity.exception.ExceptionAuditLog auditLog = new com.petshop.entity.exception.ExceptionAuditLog(); auditLog.setExceptionId(record.getId …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/BaseExceptionHandler.java` | `supports` (`service/exception/handler/BaseExceptionHandler.java:537`) | `{ if (exceptionType == null) { return false; } for (ExceptionType supported : getSupportedExceptionTypes()) { if (supported == exceptionType) { return …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `getSupportedExceptionTypes` (`service/exception/handler/OrderExceptionHandler.java:30`) | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `getHandlerDescription` (`service/exception/handler/OrderExceptionHandler.java:35`) | `{ return "订单异常处理器 - 处理下单失败、支付失败、发货失败、收货异常等"; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `autoHandle` (`service/exception/handler/OrderExceptionHandler.java:40`) | `{ log.info("自动处理订单异常：{}", record.getExceptionNo()); try { // 解析自动处理动作 String autoActions = rule.getAutoActions(); // 根据异常类型执行不同的自动处理逻辑 ExceptionType e …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `manualHandle` (`service/exception/handler/OrderExceptionHandler.java:74`) | `{ log.info("人工处理订单异常：{}", record.getExceptionNo()); // 人工处理：分配给默认处理人 Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefault …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `mixedHandle` (`service/exception/handler/OrderExceptionHandler.java:99`) | `{ log.info("混合处理订单异常：{}", record.getExceptionNo()); // 混合处理：先执行自动补偿，然后分配人工处理 String compensationRules = rule.getCompensationRules(); // 执行自动补偿 if (com …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `executeCompensation` (`service/exception/handler/OrderExceptionHandler.java:116`) | `{ log.info("执行订单异常补偿：{}, 类型：{}, 金额：{}", record.getExceptionNo(), compensationType, compensationAmount); try { // 根据补偿类型执行不同的补偿逻辑 switch (compensationT …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `notifyUser` (`service/exception/handler/OrderExceptionHandler.java:152`) | `{ log.info("通知用户订单异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); // TODO: 实现用户通知逻辑（短信、邮件、APP 推送等） // 1. 发送短信通知 // 2. 发送邮件通知 // 3. AP …` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `notifyAdmin` (`service/exception/handler/OrderExceptionHandler.java:163`) | `{ log.info("通知管理员订单异常：{}", record.getExceptionNo()); // TODO: 实现管理员通知逻辑 // 1. 发送邮件给客服主管 // 2. 钉钉/企业微信告警 // 3. 系统内告警消息 }` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `sendEscalationNotification` (`service/exception/handler/OrderExceptionHandler.java:173`) | `{ log.info("发送升级通知：{}, 原因：{}", record.getExceptionNo(), reason); // TODO: 实现升级通知逻辑 }` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `sendResolutionNotification` (`service/exception/handler/OrderExceptionHandler.java:180`) | `{ log.info("发送解决通知：{}, 方案：{}", record.getExceptionNo(), solution); // TODO: 实现解决通知逻辑 }` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `sendAssignmentNotification` (`service/exception/handler/OrderExceptionHandler.java:187`) | `{ log.info("发送分配通知：{}, 处理人：{}", record.getExceptionNo(), handlerName); // TODO: 实现分配通知逻辑 }` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `handleOrderCreateException` (`service/exception/handler/OrderExceptionHandler.java:198`) | `{ log.info("处理下单失败异常：{}", record.getBusinessId()); // 1. 检查订单是否已创建 // 2. 检查库存状态 // 3. 检查用户账户状态 // 4. 尝试重新创建订单或补偿 // 自动补偿：发放优惠券 String compensationType …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `handleOrderPayException` (`service/exception/handler/OrderExceptionHandler.java:227`) | `{ log.info("处理支付失败异常：{}", record.getBusinessId()); // 1. 检查支付状态 // 2. 检查支付渠道状态 // 3. 尝试重新发起支付或退款 ExceptionHandleResult result = ExceptionHandleResult. …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `handleOrderDeliveryException` (`service/exception/handler/OrderExceptionHandler.java:248`) | `{ log.info("处理发货失败异常：{}", record.getBusinessId()); // 1. 检查库存状态 // 2. 检查物流信息 // 3. 联系商家重新发货或退款 ExceptionHandleResult result = ExceptionHandleResult.su …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `handleOrderReceiveException` (`service/exception/handler/OrderExceptionHandler.java:269`) | `{ log.info("处理收货异常：{}", record.getBusinessId()); // 1. 记录收货问题 // 2. 联系商家核实 // 3. 安排补发或退款 ExceptionHandleResult result = ExceptionHandleResult.success( …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `handleOrderCancelException` (`service/exception/handler/OrderExceptionHandler.java:290`) | `{ log.info("处理订单取消异常：{}", record.getBusinessId()); // 1. 检查订单状态 // 2. 执行取消操作 // 3. 安排退款 ExceptionHandleResult result = ExceptionHandleResult.success(  …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `handleOrderRefundException` (`service/exception/handler/OrderExceptionHandler.java:311`) | `{ log.info("处理订单退款异常：{}", record.getBusinessId()); // 1. 检查退款状态 // 2. 检查支付渠道状态 // 3. 重新发起退款或人工处理 ExceptionHandleResult result = ExceptionHandleResult. …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `executeRefund` (`service/exception/handler/OrderExceptionHandler.java:332`) | `{ log.info("执行退款：{}, 金额：{}", record.getBusinessId(), amount); // TODO: 调用支付接口执行退款 // 1. 创建退款单 // 2. 调用支付渠道退款接口 // 3. 更新退款状态 return CompensationResult. …` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `issueCoupon` (`service/exception/handler/OrderExceptionHandler.java:350`) | `{ log.info("发放优惠券：{}, 面额：{}", record.getUserId(), amount); // TODO: 调用优惠券接口发放优惠券 // 1. 创建优惠券实例 // 2. 关联到用户账户 // 3. 发送通知 return CompensationResult.succ …` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `compensatePoints` (`service/exception/handler/OrderExceptionHandler.java:368`) | `{ log.info("补偿积分：{}, 积分：{}", record.getUserId(), points); // TODO: 调用积分接口增加用户积分 // 1. 创建积分流水 // 2. 更新用户积分余额 // 3. 发送通知 return CompensationResult.succe …` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `cashCompensation` (`service/exception/handler/OrderExceptionHandler.java:386`) | `{ log.info("现金补偿：{}, 金额：{}", record.getUserId(), amount); // TODO: 调用支付接口执行现金补偿 // 1. 创建补偿单 // 2. 调用支付接口打款 // 3. 记录补偿流水 return CompensationResult.succ …` | TODO | 无 | **缺失** |
| `service/exception/handler/OrderExceptionHandler.java` | `executeAutoCompensation` (`service/exception/handler/OrderExceptionHandler.java:404`) | `{ log.info("执行自动补偿：{}", record.getExceptionNo()); // TODO: 解析补偿规则 JSON 并执行补偿 // 规则格式示例： // { // "type": "COUPON", // "amount": 20, // "condition": "am …` | TODO | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `getSupportedExceptionTypes` (`service/exception/handler/ProductExceptionHandler.java:30`) | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `getHandlerDescription` (`service/exception/handler/ProductExceptionHandler.java:35`) | `{ return "商品异常处理器 - 处理商品质量、临期、过期、召回等异常"; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `autoHandle` (`service/exception/handler/ProductExceptionHandler.java:40`) | `{ log.info("自动处理商品异常：{}", record.getExceptionNo()); ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType()); switch (except …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `manualHandle` (`service/exception/handler/ProductExceptionHandler.java:64`) | `{ log.info("人工处理商品异常：{}", record.getExceptionNo()); Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefaultHandlerName(); if …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `mixedHandle` (`service/exception/handler/ProductExceptionHandler.java:85`) | `{ log.info("混合处理商品异常：{}", record.getExceptionNo()); String compensationRules = rule.getCompensationRules(); if (compensationRules != null && !compensa …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `executeCompensation` (`service/exception/handler/ProductExceptionHandler.java:97`) | `{ log.info("执行商品异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType); try { switch (compensationType) { case ExceptionConstants.CompensationTyp …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `notifyUser` (`service/exception/handler/ProductExceptionHandler.java:118`) | `{ log.info("通知用户商品异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `notifyAdmin` (`service/exception/handler/ProductExceptionHandler.java:123`) | `{ log.info("通知管理员商品异常：{}", record.getExceptionNo()); }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `sendEscalationNotification` (`service/exception/handler/ProductExceptionHandler.java:128`) | `{}` | 空实现 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `sendResolutionNotification` (`service/exception/handler/ProductExceptionHandler.java:131`) | `{}` | 空实现 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `sendAssignmentNotification` (`service/exception/handler/ProductExceptionHandler.java:134`) | `{}` | 空实现 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `handleQualityException` (`service/exception/handler/ProductExceptionHandler.java:141`) | `{ log.info("处理商品质量异常：{}", record.getBusinessId()); // 1. 记录质量问题 // 2. 安排退货退款 // 3. 处罚商家 ExceptionHandleResult result = ExceptionHandleResult.success(  …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `handleExpiredException` (`service/exception/handler/ProductExceptionHandler.java:161`) | `{ log.info("处理商品过期异常：{}", record.getBusinessId()); // 1. 下架商品 // 2. 召回已售商品 // 3. 处罚商家 ExceptionHandleResult result = ExceptionHandleResult.success( re …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `handleNearExpiryException` (`service/exception/handler/ProductExceptionHandler.java:181`) | `{ log.info("处理商品临期异常：{}", record.getBusinessId()); // 1. 标记临期商品 // 2. 降价促销 // 3. 通知已购买用户 ExceptionHandleResult result = ExceptionHandleResult.success( …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `handleRecallException` (`service/exception/handler/ProductExceptionHandler.java:201`) | `{ log.info("处理商品召回异常：{}", record.getBusinessId()); // 1. 启动召回流程 // 2. 通知已购买用户 // 3. 安排退货退款 ExceptionHandleResult result = ExceptionHandleResult.succes …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `handleStockException` (`service/exception/handler/ProductExceptionHandler.java:221`) | `{ log.info("处理商品库存异常：{}", record.getBusinessId()); // 1. 通知商家补货 // 2. 联系用户协商 ExceptionHandleResult result = ExceptionHandleResult.success( record.getI …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `handleDamageException` (`service/exception/handler/ProductExceptionHandler.java:240`) | `{ log.info("处理商品破损异常：{}", record.getBusinessId()); // 1. 核实破损情况 // 2. 安排补发或退款 // 3. 追究物流责任 ExceptionHandleResult result = ExceptionHandleResult.succes …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `executeRefund` (`service/exception/handler/ProductExceptionHandler.java:256`) | `{ return CompensationResult.success( ExceptionConstants.CompensationType.REFUND, amount, "退款已发起" ); }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `issueCoupon` (`service/exception/handler/ProductExceptionHandler.java:264`) | `{ return CompensationResult.success( ExceptionConstants.CompensationType.COUPON, amount, "优惠券已发放" ); }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ProductExceptionHandler.java` | `executeAutoCompensation` (`service/exception/handler/ProductExceptionHandler.java:272`) | `{ // TODO: 解析并执行补偿规则 }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `getSupportedExceptionTypes` (`service/exception/handler/ServiceExceptionHandler.java:29`) | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `getHandlerDescription` (`service/exception/handler/ServiceExceptionHandler.java:34`) | `{ return "服务异常处理器 - 处理服务质量、人员请假、排期冲突等异常"; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `autoHandle` (`service/exception/handler/ServiceExceptionHandler.java:39`) | `{ log.info("自动处理服务异常：{}", record.getExceptionNo()); ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType()); switch (except …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `manualHandle` (`service/exception/handler/ServiceExceptionHandler.java:61`) | `{ log.info("人工处理服务异常：{}", record.getExceptionNo()); Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefaultHandlerName(); if …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `mixedHandle` (`service/exception/handler/ServiceExceptionHandler.java:83`) | `{ log.info("混合处理服务异常：{}", record.getExceptionNo()); // 先执行自动补偿 String compensationRules = rule.getCompensationRules(); if (compensationRules != null & …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `executeCompensation` (`service/exception/handler/ServiceExceptionHandler.java:97`) | `{ log.info("执行服务异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType); try { switch (compensationType) { case ExceptionConstants.CompensationTyp …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `notifyUser` (`service/exception/handler/ServiceExceptionHandler.java:120`) | `{ log.info("通知用户服务异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); // TODO: 发送通知 }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `notifyAdmin` (`service/exception/handler/ServiceExceptionHandler.java:126`) | `{ log.info("通知管理员服务异常：{}", record.getExceptionNo()); // TODO: 发送通知 }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `sendEscalationNotification` (`service/exception/handler/ServiceExceptionHandler.java:132`) | `{ // TODO: 实现 }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `sendResolutionNotification` (`service/exception/handler/ServiceExceptionHandler.java:137`) | `{ // TODO: 实现 }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `sendAssignmentNotification` (`service/exception/handler/ServiceExceptionHandler.java:142`) | `{ // TODO: 实现 }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `handleServiceQualityException` (`service/exception/handler/ServiceExceptionHandler.java:151`) | `{ log.info("处理服务质量异常：{}", record.getBusinessId()); // 1. 记录质量问题 // 2. 安排退款或重新服务 // 3. 对商家进行处罚 ExceptionHandleResult result = ExceptionHandleResult.suc …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `handleStaffLeaveException` (`service/exception/handler/ServiceExceptionHandler.java:172`) | `{ log.info("处理人员请假异常：{}", record.getBusinessId()); // 1. 查找可替换的服务人员 // 2. 重新安排服务时间 // 3. 通知用户并致歉 ExceptionHandleResult result = ExceptionHandleResult. …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `handleScheduleException` (`service/exception/handler/ServiceExceptionHandler.java:193`) | `{ log.info("处理排期冲突异常：{}", record.getBusinessId()); // 1. 检查可预约时间 // 2. 提供备选时间 // 3. 补偿优惠券 ExceptionHandleResult result = ExceptionHandleResult.success …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `handleNoShowException` (`service/exception/handler/ServiceExceptionHandler.java:214`) | `{ log.info("处理服务未履约异常：{}", record.getBusinessId()); // 1. 核实未履约情况 // 2. 全额退款 // 3. 处罚商家 // 4. 补偿用户 ExceptionHandleResult result = ExceptionHandleResul …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `handleCompletionException` (`service/exception/handler/ServiceExceptionHandler.java:236`) | `{ log.info("处理服务完成异常：{}", record.getBusinessId()); // 1. 核实服务完成情况 // 2. 确认服务费用 // 3. 处理争议 ExceptionHandleResult result = ExceptionHandleResult.success …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `executeRefund` (`service/exception/handler/ServiceExceptionHandler.java:257`) | `{ // TODO: 调用退款接口 return CompensationResult.success( ExceptionConstants.CompensationType.REFUND, amount, "退款已发起" ); }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `issueCoupon` (`service/exception/handler/ServiceExceptionHandler.java:269`) | `{ // TODO: 调用优惠券接口 return CompensationResult.success( ExceptionConstants.CompensationType.COUPON, amount, "优惠券已发放" ); }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `compensatePoints` (`service/exception/handler/ServiceExceptionHandler.java:281`) | `{ // TODO: 调用积分接口 return CompensationResult.success( ExceptionConstants.CompensationType.POINTS, null, "已补偿 " + points + " 积分" ); }` | TODO | 无 | **缺失** |
| `service/exception/handler/ServiceExceptionHandler.java` | `executeAutoCompensation` (`service/exception/handler/ServiceExceptionHandler.java:293`) | `{ // TODO: 解析并执行补偿规则 }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `getSupportedExceptionTypes` (`service/exception/handler/SystemExceptionHandler.java:31`) | `{ return SUPPORTED_TYPES; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `getHandlerDescription` (`service/exception/handler/SystemExceptionHandler.java:36`) | `{ return "系统异常处理器 - 处理系统崩溃、超时、数据库异常等"; }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `autoHandle` (`service/exception/handler/SystemExceptionHandler.java:41`) | `{ log.warn("自动处理系统异常：{}", record.getExceptionNo()); ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType()); switch (except …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `manualHandle` (`service/exception/handler/SystemExceptionHandler.java:67`) | `{ log.warn("人工处理系统异常：{}", record.getExceptionNo()); Long handlerId = rule.getDefaultHandlerId(); String handlerName = rule.getDefaultHandlerName(); if …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `mixedHandle` (`service/exception/handler/SystemExceptionHandler.java:88`) | `{ log.info("混合处理系统异常：{}", record.getExceptionNo()); // 先执行自动恢复措施 executeAutoRecovery(record, rule); // 然后通知技术团队 return manualHandle(record, rule); }` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `executeCompensation` (`service/exception/handler/SystemExceptionHandler.java:99`) | `{ log.info("执行系统异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType); try { switch (compensationType) { case ExceptionConstants.CompensationTyp …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `notifyUser` (`service/exception/handler/SystemExceptionHandler.java:120`) | `{ log.info("通知用户系统异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId()); // TODO: 发送系统维护通知 }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `notifyAdmin` (`service/exception/handler/SystemExceptionHandler.java:126`) | `{ log.error("【严重】系统异常通知管理员：{}", record.getExceptionNo()); // TODO: 立即通知技术团队（电话、短信） }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `sendEscalationNotification` (`service/exception/handler/SystemExceptionHandler.java:132`) | `{ // TODO: 通知更高级别负责人 }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `sendResolutionNotification` (`service/exception/handler/SystemExceptionHandler.java:137`) | `{ log.info("发送系统异常解决通知：{}", record.getExceptionNo()); // TODO: 发送恢复通知 }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `sendAssignmentNotification` (`service/exception/handler/SystemExceptionHandler.java:143`) | `{ // TODO: 通知处理人 }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `handleSystemCrash` (`service/exception/handler/SystemExceptionHandler.java:152`) | `{ log.error("处理系统崩溃：{}", record.getExceptionNo()); // 1. 立即告警 // 2. 启动应急预案 // 3. 通知技术团队 // 4. 数据恢复 ExceptionHandleResult result = ExceptionHandleResul …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `handleSystemTimeout` (`service/exception/handler/SystemExceptionHandler.java:175`) | `{ log.warn("处理系统超时：{}", record.getExceptionNo()); // 1. 重试请求 // 2. 降级处理 // 3. 通知用户 ExceptionHandleResult result = ExceptionHandleResult.success( recor …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `handleDatabaseException` (`service/exception/handler/SystemExceptionHandler.java:195`) | `{ log.error("处理数据库异常：{}", record.getExceptionNo()); // 1. 切换备用数据库 // 2. 通知 DBA // 3. 数据恢复 ExceptionHandleResult result = ExceptionHandleResult.success …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `handleCacheException` (`service/exception/handler/SystemExceptionHandler.java:215`) | `{ log.warn("处理缓存异常：{}", record.getExceptionNo()); // 1. 降级到数据库 // 2. 重建缓存 // 3. 通知运维 ExceptionHandleResult result = ExceptionHandleResult.success( rec …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `handleNetworkException` (`service/exception/handler/SystemExceptionHandler.java:235`) | `{ log.error("处理网络异常：{}", record.getExceptionNo()); // 1. 重试请求 // 2. 切换网络线路 // 3. 通知运维 ExceptionHandleResult result = ExceptionHandleResult.success( re …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `handleApiException` (`service/exception/handler/SystemExceptionHandler.java:255`) | `{ log.warn("处理接口异常：{}", record.getExceptionNo()); // 1. 熔断接口 // 2. 降级处理 // 3. 通知第三方 ExceptionHandleResult result = ExceptionHandleResult.success( reco …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `handleDataLossException` (`service/exception/handler/SystemExceptionHandler.java:275`) | `{ log.error("处理数据丢失异常：{}", record.getExceptionNo()); // 1. 立即告警 // 2. 从备份恢复 // 3. 数据校验 // 4. 通知用户 ExceptionHandleResult result = ExceptionHandleResult …` | 真实逻辑 | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `executeAutoRecovery` (`service/exception/handler/SystemExceptionHandler.java:297`) | `{ log.info("执行系统自动恢复：{}", record.getExceptionNo()); // TODO: 根据异常类型执行不同的恢复策略 // 1. 重试机制 // 2. 降级处理 // 3. 熔断机制 // 4. 数据恢复 }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `issueCoupon` (`service/exception/handler/SystemExceptionHandler.java:306`) | `{ // TODO: 发放优惠券 return CompensationResult.success( ExceptionConstants.CompensationType.COUPON, amount, "系统异常补偿优惠券已发放" ); }` | TODO | 无 | **缺失** |
| `service/exception/handler/SystemExceptionHandler.java` | `compensatePoints` (`service/exception/handler/SystemExceptionHandler.java:315`) | `{ // TODO: 补偿积分 return CompensationResult.success( ExceptionConstants.CompensationType.POINTS, null, "已补偿 " + points + " 积分" ); }` | TODO | 无 | **缺失** |
| `aspect/AuditOperationAspect.java` | `auditPointcut` (`aspect/AuditOperationAspect.java:43`) | `{ }` | 空实现 | 无 | **缺失** |
| `aspect/AuditOperationAspect.java` | `around` (`aspect/AuditOperationAspect.java:47`) | `{ MethodSignature signature = (MethodSignature) joinPoint.getSignature(); Method method = signature.getMethod(); AuditOperation auditOperation = metho …` | 真实逻辑 | 无 | **缺失** |
| `aspect/AuditOperationAspect.java` | `fillBasicInfo` (`aspect/AuditOperationAspect.java:94`) | `{ // 获取当前用户 Authentication authentication = SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.getPr …` | TODO | 无 | **缺失** |
| `aspect/AuditOperationAspect.java` | `getClientIp` (`aspect/AuditOperationAspect.java:141`) | `{ String ip = request.getHeader("x-forwarded-for"); if (ip == null \|\| ip.isEmpty() \|\| "unknown".equalsIgnoreCase(ip)) { ip = request.getHeader("Pr …` | 真实逻辑 | 无 | **缺失** |
| `aspect/AuditOperationAspect.java` | `saveLog` (`aspect/AuditOperationAspect.java:158`) | `{ try { if (auditOperationLogService != null) { auditOperationLogService.logOperation(log); } } catch (Exception e) { logger.error("保存操作日志失败：{}", e.ge …` | 真实逻辑 | 无 | **缺失** |
| `aspect/RiskAuditLogAspect.java` | `riskAuditLogPointcut` (`aspect/RiskAuditLogAspect.java:38`) | `{ }` | 空实现 | 无 | **缺失** |
| `aspect/RiskAuditLogAspect.java` | `around` (`aspect/RiskAuditLogAspect.java:42`) | `{ MethodSignature signature = (MethodSignature) joinPoint.getSignature(); Method method = signature.getMethod(); RiskAuditLog auditLogAnnotation = met …` | 真实逻辑 | 无 | **缺失** |
| `aspect/RiskAuditLogAspect.java` | `fillBasicInfo` (`aspect/RiskAuditLogAspect.java:62`) | `{ log.setContentType(annotation.contentType()); log.setAction(annotation.action()); log.setReason(annotation.reason()); Integer contentId = extractCon …` | 真实逻辑 | 无 | **缺失** |
| `aspect/RiskAuditLogAspect.java` | `extractContentId` (`aspect/RiskAuditLogAspect.java:103`) | `{ if (paramName == null \|\| paramName.isEmpty()) { return null; } MethodSignature signature = (MethodSignature) joinPoint.getSignature(); String[] pa …` | 真实逻辑 | 无 | **缺失** |
| `aspect/RiskAuditLogAspect.java` | `extractOperatorId` (`aspect/RiskAuditLogAspect.java:125`) | `{ if (principal instanceof com.petshop.security.model.UserDetails) { return ((com.petshop.security.model.UserDetails) principal).getUserId(); } else i …` | 真实逻辑 | 无 | **缺失** |
| `aspect/RiskAuditLogAspect.java` | `extractOperatorType` (`aspect/RiskAuditLogAspect.java:136`) | `{ if (principal instanceof com.petshop.security.model.UserDetails) { return "user"; } else if (principal instanceof com.petshop.security.model.Merchan …` | 真实逻辑 | 无 | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleResourceNotFoundException` (`exception/ExceptionProxyHandler.java:39`) | `{ logError("ResourceNotFoundException", request, ex); return ResponseEntity .status(HttpStatus.NOT_FOUND) .body(ApiResponse.notFound(ex.getMessage())) …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleBadRequestException` (`exception/ExceptionProxyHandler.java:51`) | `{ logError("BadRequestException", request, ex); return ResponseEntity .status(HttpStatus.BAD_REQUEST) .body(ApiResponse.badRequest(ex.getMessage()));  …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleUnauthorizedException` (`exception/ExceptionProxyHandler.java:63`) | `{ logError("UnauthorizedException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized(ex.getMessage( …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handlePermissionDeniedException` (`exception/ExceptionProxyHandler.java:75`) | `{ logError("PermissionDeniedException", request, ex); return ResponseEntity .status(HttpStatus.FORBIDDEN) .body(ApiResponse.forbidden(ex.getMessage()) …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleAccessDeniedException` (`exception/ExceptionProxyHandler.java:87`) | `{ logError("AccessDeniedException", request, ex); return ResponseEntity .status(HttpStatus.FORBIDDEN) .body(ApiResponse.forbidden("权限不足，无法访问该资源")); }` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleBadCredentialsException` (`exception/ExceptionProxyHandler.java:99`) | `{ logError("BadCredentialsException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized("用户名或密码错误")) …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleUsernameNotFoundException` (`exception/ExceptionProxyHandler.java:111`) | `{ logError("UsernameNotFoundException", request, ex); return ResponseEntity .status(HttpStatus.NOT_FOUND) .body(ApiResponse.notFound(ex.getMessage())) …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleAuthenticationException` (`exception/ExceptionProxyHandler.java:123`) | `{ logError("AuthenticationException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized("认证失败: " + e …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleJwtException` (`exception/ExceptionProxyHandler.java:135`) | `{ logError("JwtException", request, ex); return ResponseEntity .status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.unauthorized("JWT令牌错误: " + ex.getMes …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleValidationExceptions` (`exception/ExceptionProxyHandler.java:147`) | `{ logError("MethodArgumentNotValidException", request, ex); Map<String, String> errors = new HashMap<>(); ex.getBindingResult().getAllErrors().forEach …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleApiGatewayException` (`exception/ExceptionProxyHandler.java:166`) | `{ logError("ApiGatewayException", request, ex); HttpStatus status = HttpStatus.valueOf(ex.getCode()); return ResponseEntity .status(status) .body(ApiR …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleBusinessException` (`exception/ExceptionProxyHandler.java:179`) | `{ logError("BusinessException", request, ex); return ResponseEntity .status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, ex.getMessage())); }` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handlePaymentException` (`exception/ExceptionProxyHandler.java:191`) | `{ logError("PaymentException", request, ex); return ResponseEntity .status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(ex.getMessage())); }` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `handleGlobalException` (`exception/ExceptionProxyHandler.java:203`) | `{ logError("Exception", request, ex); return ResponseEntity .status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.internalServerError("系统内部错误: " …` | 真实逻辑 | 仅 `middleware/error.go:14-27` 通用错误包装（无 13 类细分） | **缺失** |
| `exception/ExceptionProxyHandler.java` | `logError` (`exception/ExceptionProxyHandler.java:215`) | `{ String requestInfo = String.format( "Request: %s %s \| IP: %s \| User-Agent: %s", request.getMethod(), request.getRequestURI(), getClientIp(request) …` | 真实逻辑 | 无 | **缺失** |
| `exception/ExceptionProxyHandler.java` | `getClientIp` (`exception/ExceptionProxyHandler.java:230`) | `{ String ip = request.getHeader("X-Forwarded-For"); if (ip == null \|\| ip.isEmpty() \|\| "unknown".equalsIgnoreCase(ip)) { ip = request.getHeader("Pr …` | 真实逻辑 | 无 | **缺失** |
| `exception/ExceptionProxyHandler.java` | `writeErrorResponse` (`exception/ExceptionProxyHandler.java:257`) | `{ response.setStatus(statusCode); response.setContentType("application/json"); response.setCharacterEncoding("UTF-8"); response.getWriter().write( Str …` | 真实逻辑 | 无 | **缺失** |
---

## 4. Java 有、Go 无的功能

1. **有状态异常登录检测**：`service/audit/AbnormalLoginDetectionService.java:16-25,26-47,56-67,81-95,113-120` 用 6 个 `ConcurrentHashMap` 维护失败计数/最后失败时间/黑名单/登录 IP 历史，阈值 `MAX_FAIL_COUNT=5`、`FAIL_WINDOW_MS=15*60*1000`、`BLACKLIST_DURATION_MS=30*60*1000`；Go 无对应状态或限流中间件。
2. **Guava 令牌桶限流**：`service/audit/MemoryRateLimiterService.java:15-89`（默认 QPS `100.0`、warmup `1s`，`:24-25`；带超时 `tryAcquire`、动态 `setRateLimit`/`removeRateLimit`/`getStats`/`clearAll`）与 `service/audit/RateLimitService.java:14-77`（`DEFAULT_LIMIT=100`、`RESET_INTERVAL_MS=60_000` 滑动重置）；Go `router.go` 无任何限流 middleware。
3. **审计切面与风控审计切面**：`aspect/AuditOperationAspect.java:42-167`（`@Pointcut("@annotation(...AuditOperation)")`、`@Around` 成功/异常/最终三路记日志、`fillBasicInfo`、`getClientIp`、`saveLog`）与 `aspect/RiskAuditLogAspect.java:37-146`（`@Pointcut("@annotation(...RiskAuditLog)")`、`extractContentId`/`extractOperatorId`/`extractOperatorType` 按 `UserDetails/MerchantUserDetails/AdminUserDetails` 提取操作者，默认 `"system"`）；Go 无 AOP/拦截器日志。
4. **13 类全局异常细分治理**：`exception/ExceptionProxyHandler.java:39-213` 对 `ResourceNotFoundException`(404)、`BadRequestException`(400)、`UnauthorizedException`(401)、`PermissionDeniedException`/`AccessDeniedException`(403)、`BadCredentialsException`(401)、`UsernameNotFoundException`(404)、`AuthenticationException`(401)、`JwtException`(401)、`MethodArgumentNotValidException`(400 + 字段错误 Map)、`ApiGatewayException`(按 `ex.getCode()`)、`BusinessException`(400)、`PaymentException`(400)、`Exception`(500 `"系统内部错误: " + ex.getMessage()`) 分别记为 `logError`（`:215-228`）并写响应；`writeErrorResponse`（`:257-265`）手工写 JSON。Go 只有 `middleware/error.go:14-27` 二分支包装。
5. **异常处理器链（98 方法）**：`service/exception/handler/BaseExceptionHandler.java:48-550`（`@Transactional(rollbackFor=Exception.class)` 保存异常记录 → `findMatchingRule` → AUTO/MANUAL/MIXED 分流 → `recordAuditLog` → `ExceptionUtils.needAdminNotification(level)` 判定通知；`compensate`、`escalate`、`resolve`、`close`、`assign`、`getProcessProgress`、`handleWithoutRule`、`recordProcess`）及 4 个业务子类 `OrderExceptionHandler`/`ProductExceptionHandler`/`ServiceExceptionHandler`/`SystemExceptionHandler`（按订单/商品/服务/系统异常类型分流、自动补偿退款/发券/积分/现金、升级通知、自动恢复）；Go `ExceptionService` 全为空桩。
6. **风控规则与模型引擎**：`service/risk/impl/RiskRuleServiceImpl.java:17-34`（`createRule/updateRule/deleteRule/getRules/toggleRule/matchRules/executeRule/createModel/assessRisk/createRuleVersion/rollbackRuleVersion/testRule/exportRules/importRules/clearRuleCache`）；`RiskModelServiceImpl`、`RiskDashboardServiceImpl`；Go 228 条 risk 路由都是 `riskSpecs` 静态表。
7. **风控业务域 24 个实现类的 405 个方法**：刷单检测、图片审核/黑名单、价格基准/监控、敏感词、攻击记录、数据访问日志、数据异常、登录日志、商家资质、内容审核、风控数据、安全事件、漏洞记录、预警配置/记录等；Go 无任何对应 service/repository/entity/mapper。
8. **审计日志域 7 个实现类的 45 个方法**：`AuditApiLogServiceImpl`、`AuditIpBlacklistServiceImpl`、`AuditLoginLogServiceImpl`、`AuditOperationLogServiceImpl`、`AuditRateLimitConfigServiceImpl`、`AuditSecurityAlertServiceImpl`、`ApiAuditServiceImpl`；Go `AuditService` 空 struct。
9. **合规配置与数据模型**：`compliance/config/ComplianceConfig.java:18-191` 的 4 组默认阈值（二级审核/自动通过 48h/提醒 24h/最大 3 次、脱敏手机号前 3 后 4/身份证前 6 后 4/邮箱前 3、高风险 80/中风险 50/过期 30 天、资质到期 30 天/自动下架/宽限 7 天/必传 `BUSINESS_LICENSE`+`VETERINARY`）；8 个合规枚举、34+6+6 个实体、64 个 DTO；Go 无对应配置、模型与校验。
10. **方法级权限与归属校验**：217 个端点中 211 个带 `@PreAuthorize("hasRole('ADMIN')")`（`controller/risk/**`、`controller/api/risk/**`、`CompliancePolicyController` 等），Go 仅 `RoleByPath()` + `RequireRoles("admin")`。
---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

**总计 332 条 Go 路由全部为「仅路由、无真实业务逻辑」**（`router.go:156-182` 27 条 exception + `:548-626` 46 条 compliance + audit 31 条 + `:2223-2450` 228 条 risk），对应 Java 217 个端点 100% 未实现真实业务。以下逐类给出 Go 文件:行号与返回内容。

### 5.1 `riskSpecs` 路径查表（228 条，明确判为「无真实业务逻辑」）

`risk_handler.go:23-252` 定义 228 条 `riskSpec` 静态表，`risk_handler.go:254-296` 只做 `method + " " + normalizeSegments(path)` 查表并输出固定 status/code/message/dataType。统计：HTTP 200/code 200 共 195 条，HTTP 200/code 500 共 18 条，HTTP 500/code 500 共 11 条，HTTP 404/code 404 共 4 条；`dataType` 分布 `null` 120 / `list` 53 / `dict` 42 / `int` 7 / `bool` 5 / `binary` 1。**228 条逐条清单**：

| risk_handler.go 行号 | 查表 key | HTTP / code | message | dataType | 真实业务逻辑 |
|---|---|---|---|---|---|
| `risk_handler.go:24` | `GET /api/risk/audit-logs/:id` | 404 / 404 | `日志不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:25` | `GET /api/risk/audit-logs` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:26` | `GET /api/risk/audit-logs/stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:27` | `GET /api/risk/audit-logs/dashboard` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:28` | `GET /api/risk/audit-logs/stats/action` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:29` | `GET /api/risk/audit-logs/stats/content-type` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:30` | `GET /api/risk/audit-logs/stats/operator-type` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:31` | `GET /api/risk/audit-logs/export` | 200 / 200 | `` | `binary` | **无（固定查表）** |
| `risk_handler.go:32` | `POST /api/risk/audit-logs` | 200 / 200 | `创建成功` | `dict` | **无（固定查表）** |
| `risk_handler.go:33` | `DELETE /api/risk/audit-logs/expired` | 200 / 200 | `清理完成` | `int` | **无（固定查表）** |
| `risk_handler.go:34` | `GET /api/risk/rules/:id` | 404 / 404 | `规则不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:35` | `GET /api/risk/rules/code/:id` | 404 / 404 | `error` | `null` | **无（固定查表）** |
| `risk_handler.go:36` | `GET /api/risk/rules` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:37` | `GET /api/risk/rules/enabled` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:38` | `POST /api/risk/rules` | 200 / 200 | `创建成功` | `null` | **无（固定查表）** |
| `risk_handler.go:39` | `PUT /api/risk/rules/:id` | 200 / 200 | `更新成功` | `null` | **无（固定查表）** |
| `risk_handler.go:40` | `DELETE /api/risk/rules/:id` | 200 / 200 | `删除成功` | `bool` | **无（固定查表）** |
| `risk_handler.go:41` | `PUT /api/risk/rules/:id/enable` | 200 / 200 | `启用失败` | `bool` | **无（固定查表）** |
| `risk_handler.go:42` | `PUT /api/risk/rules/:id/disable` | 200 / 200 | `禁用失败` | `bool` | **无（固定查表）** |
| `risk_handler.go:43` | `PUT /api/risk/rules/:id/version` | 200 / 200 | `版本升级失败` | `bool` | **无（固定查表）** |
| `risk_handler.go:44` | `GET /api/risk/logs/:id` | 404 / 404 | `日志不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:45` | `GET /api/risk/logs` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:46` | `GET /api/risk/logs/stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:47` | `POST /api/risk/logs` | 500 / 500 | `系统内部错误: Required request body is missing: public org.springframework.http.ResponseEntity<com.petshop.dto.ApiResponse<com.petshop.dto.RiskRuleHitLogDTO>> com.petshop.controller.api.RiskRuleHitLogController.createLog(com.petshop.entity.RiskRuleHitLog)` | `null` | **无（固定查表）** |
| `risk_handler.go:48` | `POST /api/risk/engine/execute` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:49` | `POST /api/risk/engine/execute-all` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:50` | `POST /api/risk/engine/evaluate` | 200 / 200 | `success` | `bool` | **无（固定查表）** |
| `risk_handler.go:51` | `POST /api/risk/brush-order` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:52` | `PUT /api/risk/brush-order/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:53` | `DELETE /api/risk/brush-order/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:54` | `POST /api/risk/brush-order/batch-audit` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:55` | `GET /api/risk/brush-order/:id` | 200 / 500 | `刷单检测记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:56` | `GET /api/risk/brush-order/page` | 500 / 500 | `系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\" because \"page\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:57` | `GET /api/risk/brush-order/pending` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:58` | `GET /api/risk/brush-order/high-risk` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:59` | `GET /api/risk/brush-order/ip/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:60` | `GET /api/risk/brush-order/device/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:61` | `GET /api/risk/brush-order/user/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:62` | `POST /api/risk/brush-order/:id/confirm` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:63` | `POST /api/risk/brush-order/:id/false-positive` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:64` | `POST /api/risk/brush-order/:id/ignore` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:65` | `GET /api/risk/brush-order/stats/type` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:66` | `GET /api/risk/brush-order/stats/status` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:67` | `POST /api/risk/brush-order/detect/ip` | 500 / 500 | `系统内部错误: Cannot invoke \"java.math.BigDecimal.compareTo(java.math.BigDecimal)\" because \"confidence\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:68` | `POST /api/risk/brush-order/detect/device` | 500 / 500 | `系统内部错误: Cannot invoke \"java.math.BigDecimal.compareTo(java.math.BigDecimal)\" because \"confidence\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:69` | `POST /api/risk/brush-order/detect/frequency` | 500 / 500 | `系统内部错误: Cannot invoke \"java.math.BigDecimal.compareTo(java.math.BigDecimal)\" because \"confidence\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:70` | `GET /api/risk/brush-order/user/:id/risk-score` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:71` | `POST /api/risk/brush-order/user/:id/blacklist` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:72` | `POST /api/risk/brush-order/user/:id/remove-blacklist` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:73` | `POST /api/risk/image-audit` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:74` | `PUT /api/risk/image-audit/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:75` | `DELETE /api/risk/image-audit/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:76` | `POST /api/risk/image-audit/batch` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:77` | `GET /api/risk/image-audit/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:78` | `GET /api/risk/image-audit/page` | 500 / 500 | `系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\" because \"page\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:79` | `GET /api/risk/image-audit/all` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:80` | `GET /api/risk/image-audit/result/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:81` | `GET /api/risk/image-audit/status/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:82` | `GET /api/risk/image-audit/type/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:83` | `GET /api/risk/image-audit/pending` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:84` | `GET /api/risk/image-audit/manual-review` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:85` | `POST /api/risk/image-audit/manual-review` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:86` | `POST /api/risk/image-audit/:id/blacklist` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:87` | `DELETE /api/risk/image-audit/:id/blacklist` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:88` | `GET /api/risk/image-audit/blacklist/check` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:89` | `GET /api/risk/image-audit/stats/audit-result` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:90` | `GET /api/risk/image-audit/stats/status` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:91` | `GET /api/risk/image-audit/stats/image-type` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:92` | `GET /api/risk/image-audit/stats/blacklisted` | 200 / 200 | `success` | `int` | **无（固定查表）** |
| `risk_handler.go:93` | `GET /api/risk/image-audit/stats/total` | 200 / 200 | `success` | `int` | **无（固定查表）** |
| `risk_handler.go:94` | `GET /api/risk/image-audit/stats/overview` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:95` | `POST /api/risk/image-audit/:id/simulate-ai` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:96` | `POST /api/risk/image-blacklist` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:97` | `PUT /api/risk/image-blacklist/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:98` | `DELETE /api/risk/image-blacklist/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:99` | `POST /api/risk/image-blacklist/batch` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:100` | `GET /api/risk/image-blacklist/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:101` | `GET /api/risk/image-blacklist/page` | 500 / 500 | `系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()\" because \"page\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:102` | `GET /api/risk/image-blacklist/all` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:103` | `GET /api/risk/image-blacklist/type/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:104` | `GET /api/risk/image-blacklist/status/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:105` | `GET /api/risk/image-blacklist/active` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:106` | `GET /api/risk/image-blacklist/check` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:107` | `GET /api/risk/image-blacklist/stats/blacklist-type` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:108` | `GET /api/risk/image-blacklist/stats/status` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:109` | `GET /api/risk/image-blacklist/stats/entity-type` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:110` | `GET /api/risk/image-blacklist/stats/active` | 200 / 200 | `success` | `int` | **无（固定查表）** |
| `risk_handler.go:111` | `GET /api/risk/image-blacklist/stats/total` | 200 / 200 | `success` | `int` | **无（固定查表）** |
| `risk_handler.go:112` | `GET /api/risk/image-blacklist/stats/overview` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:113` | `POST /api/risk/price-baseline` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:114` | `PUT /api/risk/price-baseline/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:115` | `DELETE /api/risk/price-baseline/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:116` | `POST /api/risk/price-baseline/batch` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:117` | `POST /api/risk/price-baseline/batch-operation` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:118` | `GET /api/risk/price-baseline/:id` | 200 / 500 | `价格基准不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:119` | `GET /api/risk/price-baseline/page` | 500 / 500 | `系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\" because the return value of \"com.petshop.service.risk.PriceBaselineService.getPage(com.petshop.dto.risk.PriceBaselineRequest)\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:120` | `GET /api/risk/price-baseline/product-type` | 200 / 500 | `价格基准不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:121` | `GET /api/risk/price-baseline/enabled` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:122` | `GET /api/risk/price-baseline/product-type/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:123` | `GET /api/risk/price-baseline/search` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:124` | `GET /api/risk/price-baseline/stats/product-type` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:125` | `GET /api/risk/price-baseline/stats/status` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:126` | `GET /api/risk/price-baseline/stats/baseline-type` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:127` | `GET /api/risk/price-baseline/stats/data-source` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:128` | `GET /api/risk/price-baseline/price-range` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:129` | `POST /api/risk/price-baseline/check` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:130` | `GET /api/risk/price-baseline/baseline-price` | 200 / 500 | `价格基准不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:131` | `PUT /api/risk/price-baseline/:id/status` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:132` | `GET /api/risk/price-monitor/:id` | 200 / 500 | `监控记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:133` | `GET /api/risk/price-monitor/page` | 500 / 500 | `系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getRecords()\" because \"page\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:134` | `GET /api/risk/price-monitor/product/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:135` | `GET /api/risk/price-monitor/merchant/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:136` | `GET /api/risk/price-monitor/pending` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:137` | `GET /api/risk/price-monitor/auto-blocked` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:138` | `GET /api/risk/price-monitor/critical` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:139` | `PUT /api/risk/price-monitor/:id/handle` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:140` | `POST /api/risk/price-monitor/batch-operation` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:141` | `POST /api/risk/price-monitor/detect` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:142` | `POST /api/risk/price-monitor/check-too-low` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:143` | `POST /api/risk/price-monitor/check-too-high` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:144` | `POST /api/risk/price-monitor/check-flash-sale` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:145` | `GET /api/risk/price-monitor/stats/abnormal-level` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:146` | `GET /api/risk/price-monitor/stats/abnormal-type` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:147` | `GET /api/risk/price-monitor/stats/status` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:148` | `GET /api/risk/price-monitor/stats/merchant` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:149` | `GET /api/risk/price-monitor/top-deviation` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:150` | `GET /api/risk/price-monitor/flash-sale` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:151` | `GET /api/risk/price-monitor/price-fraud` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:152` | `GET /api/risk/price-monitor/stats/today/records` | 200 / 200 | `success` | `int` | **无（固定查表）** |
| `risk_handler.go:153` | `GET /api/risk/price-monitor/stats/today/blocked` | 200 / 200 | `success` | `int` | **无（固定查表）** |
| `risk_handler.go:154` | `GET /api/risk/price-monitor/calculate-deviation` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:155` | `POST /api/risk/sensitive-word` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:156` | `PUT /api/risk/sensitive-word/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:157` | `DELETE /api/risk/sensitive-word/:id` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:158` | `POST /api/risk/sensitive-word/batch` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:159` | `POST /api/risk/sensitive-word/batch-operation` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:160` | `GET /api/risk/sensitive-word/:id` | 200 / 500 | `敏感词不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:161` | `GET /api/risk/sensitive-word/page` | 500 / 500 | `系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()\" because \"page\" is null` | `null` | **无（固定查表）** |
| `risk_handler.go:162` | `POST /api/risk/sensitive-word/detect` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:163` | `POST /api/risk/sensitive-word/filter` | 500 / 500 | `系统内部错误: null` | `null` | **无（固定查表）** |
| `risk_handler.go:164` | `GET /api/risk/sensitive-word/enabled` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:165` | `GET /api/risk/sensitive-word/high-risk` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:166` | `GET /api/risk/sensitive-word/category/:id` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:167` | `GET /api/risk/sensitive-word/search` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:168` | `GET /api/risk/sensitive-word/stats/category` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:169` | `GET /api/risk/sensitive-word/stats/level` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:170` | `GET /api/risk/sensitive-word/stats/status` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:171` | `PUT /api/risk/sensitive-word/:id/status` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:172` | `GET /api/admin/risk/dashboard/overview` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:173` | `GET /api/admin/risk/dashboard/trend` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:174` | `GET /api/admin/risk/dashboard/distribution` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:175` | `GET /api/admin/risk/dashboard/pending-list` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:176` | `GET /api/admin/risk/dashboard/transaction-stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:177` | `GET /api/admin/risk/dashboard/content-stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:178` | `GET /api/admin/risk/dashboard/qualification-stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:179` | `GET /api/admin/risk/dashboard/data-stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:180` | `GET /api/admin/risk/dashboard/security-stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:181` | `GET /api/admin/risk/dashboard/warning-stats` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:182` | `GET /api/admin/risk/dashboard/level-distribution` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:183` | `GET /api/admin/risk/dashboard/handle-efficiency` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:184` | `GET /api/admin/risk/dashboard/top-sources` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:185` | `GET /api/admin/risk/dashboard/realtime-activities` | 200 / 200 | `success` | `list` | **无（固定查表）** |
| `risk_handler.go:186` | `GET /api/admin/risk/qualification/audit-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:187` | `GET /api/admin/risk/qualification/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:188` | `POST /api/admin/risk/qualification/audit` | 200 / 200 | `审核成功` | `null` | **无（固定查表）** |
| `risk_handler.go:189` | `GET /api/admin/risk/qualification/expiring-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:190` | `GET /api/admin/risk/qualification/expired-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:191` | `GET /api/admin/risk/qualification/fake-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:192` | `POST /api/admin/risk/qualification/mark-fake` | 200 / 200 | `标记成功` | `null` | **无（固定查表）** |
| `risk_handler.go:193` | `POST /api/admin/risk/qualification/cancel-fake` | 200 / 200 | `取消成功` | `null` | **无（固定查表）** |
| `risk_handler.go:194` | `GET /api/admin/risk/qualification/statistics` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:195` | `POST /api/admin/risk/qualification/batch-audit` | 200 / 200 | `批量审核成功` | `null` | **无（固定查表）** |
| `risk_handler.go:196` | `POST /api/admin/risk/qualification/send-expire-notice` | 200 / 200 | `发送成功` | `null` | **无（固定查表）** |
| `risk_handler.go:197` | `GET /api/admin/risk/rules/list` | 200 / 500 | `获取风控规则列表失败：Cannot invoke \"java.lang.Boolean.booleanValue()\"` | `null` | **无（固定查表）** |
| `risk_handler.go:198` | `GET /api/admin/risk/rules/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:199` | `POST /api/admin/risk/rules` | 200 / 500 | `创建失败` | `null` | **无（固定查表）** |
| `risk_handler.go:200` | `PUT /api/admin/risk/rules/:id` | 200 / 500 | `更新失败` | `null` | **无（固定查表）** |
| `risk_handler.go:201` | `DELETE /api/admin/risk/rules/:id` | 200 / 200 | `删除成功` | `null` | **无（固定查表）** |
| `risk_handler.go:202` | `DELETE /api/admin/risk/rules/batch` | 200 / 200 | `批量删除成功` | `null` | **无（固定查表）** |
| `risk_handler.go:203` | `POST /api/admin/risk/rules/:id/enable` | 200 / 200 | `启用成功` | `null` | **无（固定查表）** |
| `risk_handler.go:204` | `POST /api/admin/risk/rules/:id/disable` | 200 / 200 | `禁用成功` | `null` | **无（固定查表）** |
| `risk_handler.go:205` | `GET /api/admin/risk/rules/model/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:206` | `GET /api/admin/risk/rules/model/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:207` | `POST /api/admin/risk/rules/model` | 200 / 200 | `创建成功` | `null` | **无（固定查表）** |
| `risk_handler.go:208` | `PUT /api/admin/risk/rules/model/:id` | 200 / 200 | `更新成功` | `null` | **无（固定查表）** |
| `risk_handler.go:209` | `DELETE /api/admin/risk/rules/model/:id` | 200 / 200 | `删除成功` | `null` | **无（固定查表）** |
| `risk_handler.go:210` | `POST /api/admin/risk/rules/model/:id/train` | 200 / 200 | `训练成功` | `null` | **无（固定查表）** |
| `risk_handler.go:211` | `POST /api/admin/risk/rules/model/:id/deploy` | 200 / 200 | `部署成功` | `null` | **无（固定查表）** |
| `risk_handler.go:212` | `GET /api/admin/risk/rules/statistics` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:213` | `POST /api/admin/risk/rules/:id/test` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:214` | `GET /api/admin/risk/security/event/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:215` | `GET /api/admin/risk/security/event/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:216` | `POST /api/admin/risk/security/event/handle` | 200 / 200 | `处理成功` | `null` | **无（固定查表）** |
| `risk_handler.go:217` | `GET /api/admin/risk/security/login-log/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:218` | `GET /api/admin/risk/security/login-log/abnormal-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:219` | `GET /api/admin/risk/security/attack/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:220` | `GET /api/admin/risk/security/attack/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:221` | `POST /api/admin/risk/security/attack/block-ip` | 200 / 200 | `添加成功` | `null` | **无（固定查表）** |
| `risk_handler.go:222` | `GET /api/admin/risk/security/vulnerability/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:223` | `GET /api/admin/risk/security/vulnerability/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:224` | `POST /api/admin/risk/security/vulnerability/fix` | 200 / 200 | `更新成功` | `null` | **无（固定查表）** |
| `risk_handler.go:225` | `POST /api/admin/risk/security/vulnerability/scan` | 200 / 200 | `扫描已启动` | `null` | **无（固定查表）** |
| `risk_handler.go:226` | `GET /api/admin/risk/security/statistics` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:227` | `POST /api/admin/risk/security/event/batch-handle` | 200 / 200 | `批量处理成功` | `null` | **无（固定查表）** |
| `risk_handler.go:228` | `GET /api/admin/risk/transactions/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:229` | `GET /api/admin/risk/transactions/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:230` | `POST /api/admin/risk/transactions/handle` | 200 / 200 | `处理成功` | `null` | **无（固定查表）** |
| `risk_handler.go:231` | `GET /api/admin/risk/transactions/brush-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:232` | `GET /api/admin/risk/transactions/malicious-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:233` | `GET /api/admin/risk/transactions/warning-list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:234` | `GET /api/admin/risk/transactions/statistics` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:235` | `POST /api/admin/risk/transactions/batch-handle` | 200 / 200 | `批量处理成功` | `null` | **无（固定查表）** |
| `risk_handler.go:236` | `GET /api/admin/risk/warnings/config/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:237` | `GET /api/admin/risk/warnings/config/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:238` | `POST /api/admin/risk/warnings/config` | 200 / 200 | `创建成功` | `null` | **无（固定查表）** |
| `risk_handler.go:239` | `PUT /api/admin/risk/warnings/config/:id` | 200 / 200 | `更新成功` | `null` | **无（固定查表）** |
| `risk_handler.go:240` | `DELETE /api/admin/risk/warnings/config/:id` | 200 / 200 | `删除成功` | `null` | **无（固定查表）** |
| `risk_handler.go:241` | `DELETE /api/admin/risk/warnings/config/batch` | 200 / 200 | `批量删除成功` | `null` | **无（固定查表）** |
| `risk_handler.go:242` | `POST /api/admin/risk/warnings/config/:id/enable` | 200 / 200 | `启用成功` | `null` | **无（固定查表）** |
| `risk_handler.go:243` | `POST /api/admin/risk/warnings/config/:id/disable` | 200 / 200 | `禁用成功` | `null` | **无（固定查表）** |
| `risk_handler.go:244` | `GET /api/admin/risk/warnings/record/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:245` | `GET /api/admin/risk/warnings/record/:id` | 200 / 500 | `记录不存在` | `null` | **无（固定查表）** |
| `risk_handler.go:246` | `POST /api/admin/risk/warnings/record/handle` | 200 / 200 | `处理成功` | `null` | **无（固定查表）** |
| `risk_handler.go:247` | `POST /api/admin/risk/warnings/record/batch-handle` | 200 / 200 | `批量处理成功` | `null` | **无（固定查表）** |
| `risk_handler.go:248` | `GET /api/admin/risk/warnings/notification/list` | 200 / 200 | `success` | `null` | **无（固定查表）** |
| `risk_handler.go:249` | `POST /api/admin/risk/warnings/notification/resend/:id` | 200 / 200 | `发送成功` | `null` | **无（固定查表）** |
| `risk_handler.go:250` | `GET /api/admin/risk/warnings/statistics` | 200 / 200 | `success` | `dict` | **无（固定查表）** |
| `risk_handler.go:251` | `POST /api/admin/risk/warnings/config/:id/test` | 200 / 200 | `success` | `dict` | **无（固定查表）** |

### 5.2 `audit_handler.go` 31 条已路由方法

`AuditHandler` 共 32 个方法（31 个路由方法 + 私有 helper `queryInt`），31 个已路由，全部固定返回；`h.svc *service.AuditService`（`:13`）从未调用。

| Go 方法（行号） | 返回内容（源码） | 真实业务逻辑 |
|---|---|---|
| `ApiLogPage` (`audit_handler.go:30-50`) | response.Success(c, "success", map[string]any{ "list": []any{}, "total": 0, "pageNum": pageNum, "pageSize": pageSize, "pages": pages, }) | 无 |
| `ApiLogStats` (`audit_handler.go:51-53`) | response.Success(c, "success", nil) | 无 |
| `ApiLogExport` (`audit_handler.go:54-56`) | response.Success(c, "success", []any{}) | 无 |
| `DashboardOverview` (`audit_handler.go:59-66`) | response.Success(c, "success", map[string]any{ "operationLog": nil, "loginLog": nil, "apiLog": nil, "securityAlert": nil, }) | 无 |
| `DashboardStats` (`audit_handler.go:67-95`) | response.Success(c, "success", out) | 无 |
| `IpBlacklistPage` (`audit_handler.go:98-103`) | response.Success(c, "success", map[string]any{ "list": []any{}, "total": 0, }) | 无 |
| `IpBlacklistDetail` (`audit_handler.go:104-106`) | response.Error(c, 200, 500, "黑名单记录不存在") | 无 |
| `IpBlacklistAdd` (`audit_handler.go:107-109`) | response.Success(c, "添加成功", nil) | 无 |
| `IpBlacklistUpdate` (`audit_handler.go:110-112`) | response.Success(c, "更新成功", nil) | 无 |
| `IpBlacklistRemove` (`audit_handler.go:113-115`) | response.Success(c, "删除成功", nil) | 无 |
| `IpBlacklistToggle` (`audit_handler.go:116-118`) | response.Success(c, "操作成功", nil) | 无 |
| `IpBlacklistCheck` (`audit_handler.go:119-121`) | response.Success(c, "success", false) | 无 |
| `LoginLogPage` (`audit_handler.go:124-141`) | response.Success(c, "success", map[string]any{ "list": []any{}, "total": 0, "pageNum": pageNum, "pageSize": pageSize, "pages": pages, }) | 无 |
| `LoginLogStats` (`audit_handler.go:142-144`) | response.Success(c, "success", nil) | 无 |
| `LoginLogExport` (`audit_handler.go:145-147`) | response.Success(c, "success", []any{}) | 无 |
| `OperationLogPage` (`audit_handler.go:150-155`) | response.Success(c, "success", map[string]any{ "list": []any{}, "total": 0, }) | 无 |
| `OperationLogStats` (`audit_handler.go:156-158`) | response.Success(c, "success", nil) | 无 |
| `OperationLogExport` (`audit_handler.go:159-161`) | response.Success(c, "success", []any{}) | 无 |
| `RateLimitPage` (`audit_handler.go:164-176`) | response.Success(c, "success", out) | 无 |
| `RateLimitDetail` (`audit_handler.go:177-179`) | response.Error(c, 200, 500, "限流配置不存在") | 无 |
| `RateLimitCreate` (`audit_handler.go:180-182`) | response.Success(c, "创建成功", nil) | 无 |
| `RateLimitUpdate` (`audit_handler.go:183-185`) | response.Success(c, "更新成功", nil) | 无 |
| `RateLimitDelete` (`audit_handler.go:186-188`) | response.Success(c, "删除成功", nil) | 无 |
| `RateLimitToggle` (`audit_handler.go:189-191`) | response.Success(c, "操作成功", nil) | 无 |
| `RateLimitEnabled` (`audit_handler.go:192-194`) | response.Success(c, "success", []any{}) | 无 |
| `SecurityAlertPage` (`audit_handler.go:197-202`) | response.Success(c, "success", map[string]any{ "list": []any{}, "total": 0, }) | 无 |
| `SecurityAlertStats` (`audit_handler.go:203-205`) | response.Success(c, "success", nil) | 无 |
| `SecurityAlertDetail` (`audit_handler.go:206-208`) | response.Error(c, 200, 500, "告警不存在") | 无 |
| `SecurityAlertHandle` (`audit_handler.go:209-211`) | response.Success(c, "处理成功", nil) | 无 |
| `SecurityAlertIgnore` (`audit_handler.go:212-214`) | response.Success(c, "忽略成功", nil) | 无 |
| `SecurityAlertCreate` (`audit_handler.go:215-217`) | response.Success(c, "创建成功", nil) | 无 |

### 5.3 `exception_handler.go` 27 条已路由方法（5 个方法未路由）

27 个已路由方法或解析 `:id` / JSON body 后转调 `ExceptionService` 桩，或固定返回；另有 5 个方法 `Assign`（`:38-59`）、`Close`（`:80-96`）、`Escalate`（`:98-113`）、`Export`（`:138-146`）、`MyOrderExceptions`（`:255-257`）未注册到 `router.go`（见第 9 章第 3 条）。

| Go 方法（行号） | 返回内容/调用（源码） | 真实业务逻辑 |
|---|---|---|
| `List` (`exception_handler.go:20-22`) | h.svc.ListExceptions(c.Request.Context()；response.Success(c, "success", h.svc.ListExceptions(c.Request.Context() | 无（桩服务） |
| `GetDetail` (`exception_handler.go:24-36`) | h.svc.GetException(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Error(c, 200, 500, err.Error()；response.Success(c, "success", data) | 无（桩服务） |
| `Assign` (`exception_handler.go:38-59`) | h.svc.Assign(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, msg, ok) | 无（桩服务） |
| `Resolve` (`exception_handler.go:61-78`) | h.svc.Resolve(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "success", res) | 无（桩服务） |
| `Close` (`exception_handler.go:80-96`) | h.svc.Close(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "关闭成功", nil) | 无（桩服务） |
| `Escalate` (`exception_handler.go:98-113`) | h.svc.Escalate(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "success", data) | 无（桩服务） |
| `GetPending` (`exception_handler.go:115-118`) | h.svc.GetPendingExceptions(c.Request.Context()；response.Success(c, "success", list) | 无（桩服务） |
| `GetOverdue` (`exception_handler.go:120-123`) | h.svc.GetOverdueExceptions(c.Request.Context()；response.Success(c, "success", list) | 无（桩服务） |
| `GetStatistics` (`exception_handler.go:125-127`) | h.svc.GetStatistics(c.Request.Context()；response.Success(c, "success", h.svc.GetStatistics(c.Request.Context() | 无（桩服务） |
| `GetProgress` (`exception_handler.go:129-136`) | h.svc.GetProgress(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "success", h.svc.GetProgress(c.Request.Context() | 无（桩服务） |
| `Export` (`exception_handler.go:138-146`) | h.svc.ExportExceptions(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "success", data) | 无（桩服务） |
| `GetRule` (`exception_handler.go:149-152`) | h.svc.GetRule(c.Request.Context()；response.Success(c, "success", h.svc.GetRule(c.Request.Context() | 无（桩服务） |
| `ListRules` (`exception_handler.go:154-156`) | h.svc.ListRules(c.Request.Context()；response.Success(c, "success", h.svc.ListRules(c.Request.Context() | 无（桩服务） |
| `ActiveRules` (`exception_handler.go:158-160`) | h.svc.ActiveRules(c.Request.Context()；response.Success(c, "success", h.svc.ActiveRules(c.Request.Context() | 无（桩服务） |
| `RuleStatistics` (`exception_handler.go:162-165`) | h.svc.RuleStatistics(c.Request.Context()；response.Success(c, "success", h.svc.RuleStatistics(c.Request.Context() | 无（桩服务） |
| `RuleRanking` (`exception_handler.go:167-169`) | h.svc.RuleRanking(c.Request.Context()；response.Success(c, "success", h.svc.RuleRanking(c.Request.Context() | 无（桩服务） |
| `RuleVersions` (`exception_handler.go:171-178`) | h.svc.RuleVersions(c.Request.Context()；response.Error(c, 200, 500, err.Error()；response.Success(c, "success", nil) | 无（桩服务） |
| `CreateRule` (`exception_handler.go:180-183`) | h.svc.CreateRule(c.Request.Context()；response.Success(c, "success", data) | 无（桩服务） |
| `UpgradeRule` (`exception_handler.go:185-189`) | h.svc.UpgradeRule(c.Request.Context()；response.Success(c, "success", data) | 无（桩服务） |
| `UpdateRule` (`exception_handler.go:191-197`) | h.svc.UpdateRule(c.Request.Context()；response.Error(c, 200, 500, err.Error()；response.Success(c, "success", nil) | 无（桩服务） |
| `DeleteRule` (`exception_handler.go:199-206`) | h.svc.DeleteRule(c.Request.Context()；response.Error(c, 200, 500, err.Error()；response.Success(c, "success", nil) | 无（桩服务） |
| `ReportOrderException` (`exception_handler.go:209-212`) | h.svc.ReportOrderException(c.Request.Context()；response.Success(c, "success", data) | 无（桩服务） |
| `HandleOrderException` (`exception_handler.go:214-231`) | h.svc.HandleOrderException(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "success", data) | 无（桩服务） |
| `CompensateOrderException` (`exception_handler.go:233-249`) | h.svc.CompensateOrderException(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "success", data) | 无（桩服务） |
| `OrderStatistics` (`exception_handler.go:251-253`) | h.svc.OrderStatistics(c.Request.Context()；response.Success(c, "success", h.svc.OrderStatistics(c.Request.Context() | 无（桩服务） |
| `MyOrderExceptions` (`exception_handler.go:255-257`) | h.svc.MyOrderExceptions(c.Request.Context()；response.Success(c, "success", h.svc.MyOrderExceptions(c.Request.Context() | 无（桩服务） |
| `AuditLogList` (`exception_handler.go:260-262`) | h.svc.ListAuditLogs(c.Request.Context()；response.Success(c, "success", h.svc.ListAuditLogs(c.Request.Context() | 无（桩服务） |
| `AuditLogDetail` (`exception_handler.go:264-267`) | h.svc.GetAuditLogDetail(c.Request.Context()；response.Success(c, "success", h.svc.GetAuditLogDetail(c.Request.Context() | 无（桩服务） |
| `AuditLogSensitive` (`exception_handler.go:269-271`) | h.svc.SensitiveLogs(c.Request.Context()；response.Success(c, "success", h.svc.SensitiveLogs(c.Request.Context() | 无（桩服务） |
| `AuditLogHighRisk` (`exception_handler.go:273-275`) | h.svc.HighRiskLogs(c.Request.Context()；response.Success(c, "success", h.svc.HighRiskLogs(c.Request.Context() | 无（桩服务） |
| `AuditLogStatistics` (`exception_handler.go:277-279`) | h.svc.AuditStatistics(c.Request.Context()；response.Success(c, "success", h.svc.AuditStatistics(c.Request.Context() | 无（桩服务） |
| `AuditLogExport` (`exception_handler.go:281-289`) | h.svc.ExportAuditLogs(c.Request.Context()；response.Error(c, 400, 400, "参数验证失败")；response.Success(c, "success", data) | 无（桩服务） |

### 5.4 `compliance_handler.go` 46 条已路由方法

| Go 方法（行号） | 返回内容（源码） | 真实业务逻辑 |
|---|---|---|
| `CheckCompliance` (`compliance_handler.go:14-14`) | response.Success(c, "success", nil) | 无 |
| `ComplianceReport` (`compliance_handler.go:15-15`) | response.Success(c, "success", nil) | 无 |
| `ComplianceRegion` (`compliance_handler.go:16-16`) | response.Success(c, "success", nil) | 无 |
| `UpdateCompliance` (`compliance_handler.go:17-17`) | response.Success(c, "success", nil) | 无 |
| `ListCompliancePolicies` (`compliance_handler.go:20-22`) | response.Success(c, "success", []any{}) | 无 |
| `GetCompliancePolicy` (`compliance_handler.go:23-23`) | response.Success(c, "success", nil) | 无 |
| `CreateCompliancePolicy` (`compliance_handler.go:24-26`) | response.Success(c, "合规政策创建成功", nil) | 无 |
| `UpdateCompliancePolicy` (`compliance_handler.go:27-29`) | response.Success(c, "合规政策更新成功", nil) | 无 |
| `DeleteCompliancePolicy` (`compliance_handler.go:30-32`) | response.Success(c, "合规政策删除成功", nil) | 无 |
| `CompliancePoliciesByType` (`compliance_handler.go:33-35`) | response.Success(c, "success", []any{}) | 无 |
| `PublishCompliancePolicy` (`compliance_handler.go:36-38`) | response.Success(c, "合规政策发布成功", nil) | 无 |
| `LatestCompliancePolicy` (`compliance_handler.go:39-41`) | response.Success(c, "success", nil) | 无 |
| `BatchDeleteCompliancePolicies` (`compliance_handler.go:42-44`) | response.Success(c, "批量删除合规政策成功", nil) | 无 |
| `SaveComplianceConsent` (`compliance_handler.go:45-47`) | response.Success(c, "保存政策同意成功", nil) | 无 |
| `UserComplianceConsents` (`compliance_handler.go:48-50`) | response.Success(c, "success", []any{}) | 无 |
| `AllComplianceConsents` (`compliance_handler.go:51-53`) | response.Success(c, "success", []any{}) | 无 |
| `ListPrivacyConfigs` (`compliance_handler.go:56-58`) | response.Success(c, "success", []any{}) | 无 |
| `GetPrivacyConfig` (`compliance_handler.go:59-59`) | response.Success(c, "success", nil) | 无 |
| `PrivacyConfigsByType` (`compliance_handler.go:60-62`) | response.Success(c, "success", []any{}) | 无 |
| `PrivacyConfigByKey` (`compliance_handler.go:63-63`) | response.Success(c, "success", nil) | 无 |
| `CreatePrivacyConfig` (`compliance_handler.go:64-66`) | response.Success(c, "隐私配置创建成功", nil) | 无 |
| `UpdatePrivacyConfig` (`compliance_handler.go:67-69`) | response.Success(c, "隐私配置更新成功", nil) | 无 |
| `DeletePrivacyConfig` (`compliance_handler.go:70-72`) | response.Success(c, "隐私配置删除成功", nil) | 无 |
| `BatchDeletePrivacyConfigs` (`compliance_handler.go:73-75`) | response.Success(c, "批量删除隐私配置成功", nil) | 无 |
| `SavePrivacyConsent` (`compliance_handler.go:76-78`) | response.Success(c, "保存同意成功", nil) | 无 |
| `WithdrawPrivacyConsent` (`compliance_handler.go:79-81`) | response.Success(c, "撤回同意成功", nil) | 无 |
| `UserPrivacyConsents` (`compliance_handler.go:82-84`) | response.Success(c, "success", []any{}) | 无 |
| `AllPrivacyConsents` (`compliance_handler.go:85-87`) | response.Success(c, "success", []any{}) | 无 |
| `PetChip` (`compliance_handler.go:90-90`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `GetPetChip` (`compliance_handler.go:91-93`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `GetPetChipByCode` (`compliance_handler.go:94-96`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `UpdatePetChip` (`compliance_handler.go:97-99`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `DeletePetChip` (`compliance_handler.go:100-102`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `CreatePetIdentity` (`compliance_handler.go:103-105`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `GetPetIdentity` (`compliance_handler.go:106-108`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `UpdatePetIdentity` (`compliance_handler.go:109-111`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `DeletePetIdentity` (`compliance_handler.go:112-114`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `SearchPetIdentity` (`compliance_handler.go:115-117`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `PetIdentityArchive` (`compliance_handler.go:118-120`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `PetIdentityLost` (`compliance_handler.go:121-123`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `PetIdentityChip` (`compliance_handler.go:124-126`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `CreatePetImmunity` (`compliance_handler.go:127-129`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `PetImmunityByPet` (`compliance_handler.go:130-132`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `PetImmunityDue` (`compliance_handler.go:133-135`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `UpdatePetImmunity` (`compliance_handler.go:136-138`) | response.Error(c, 200, 401, "未授权访问") | 无 |
| `DeletePetImmunity` (`compliance_handler.go:139-141`) | response.Error(c, 200, 401, "未授权访问") | 无 |

### 5.5 `internal/service/` 空壳服务（31 + 0 个业务方法）

- `internal/service/audit_service.go:1-6`：`type AuditService struct{}`、`func NewAuditService() *AuditService { return &AuditService{} }`，**0 个业务方法**。
- `internal/service/exception_service.go:1-84`：`ExceptionService struct{}`，31 个方法全为固定返回，逐条如下：

| Go 方法（行号） | 固定返回/错误 |
|---|---|
| `ListExceptions` (`exception_service.go:15`) | `return map[string]any{"list": []any{}, "total": 0, "pageNum": 1, "pageSize": 20}` |
| `GetException` (`exception_service.go:18`) | `return nil, apperr.Internal("异常记录不存在")` |
| `Assign` (`exception_service.go:21`) | `return true` |
| `Resolve` (`exception_service.go:24`) | `return map[string]any{"success": true, "message": "解决成功"}` |
| `Close` (`exception_service.go:27`) | `func (s *ExceptionService) Escalate(_ context.Context, id int64, reason string) any { return nil }` |
| `Escalate` (`exception_service.go:28`) | `func (s *ExceptionService) Escalate(_ context.Context, id int64, reason string) any { return nil }` |
| `GetPendingExceptions` (`exception_service.go:29`) | `return []any{}` |
| `GetOverdueExceptions` (`exception_service.go:32`) | `func (s *ExceptionService) GetOverdueExceptions(_ context.Context) []any { return []any{} }` |
| `GetStatistics` (`exception_service.go:33`) | `func (s *ExceptionService) GetStatistics(_ context.Context) map[string]any { return map[string]any{} }` |
| `GetProgress` (`exception_service.go:34`) | `return map[string]any{}` |
| `ExportExceptions` (`exception_service.go:37`) | `return nil` |
| `GetRule` (`exception_service.go:42`) | `func (s *ExceptionService) GetRule(_ context.Context, id int64) any { return nil }` |
| `ListRules` (`exception_service.go:43`) | `func (s *ExceptionService) ListRules(_ context.Context) []any { return []any{} }` |
| `ActiveRules` (`exception_service.go:44`) | `func (s *ExceptionService) ActiveRules(_ context.Context) []any { return []any{} }` |
| `RuleStatistics` (`exception_service.go:45`) | `return map[string]any{}` |
| `RuleRanking` (`exception_service.go:48`) | `func (s *ExceptionService) RuleRanking(_ context.Context) []any { return []any{} }` |
| `RuleVersions` (`exception_service.go:49`) | `return apperr.Internal("规则不存在")` |
| `CreateRule` (`exception_service.go:52`) | `func (s *ExceptionService) CreateRule(_ context.Context) any { return nil }` |
| `UpgradeRule` (`exception_service.go:53`) | `func (s *ExceptionService) UpgradeRule(_ context.Context, id int64) any { return nil }` |
| `UpdateRule` (`exception_service.go:54`) | `return apperr.Internal("更新失败")` |
| `DeleteRule` (`exception_service.go:57`) | `return apperr.Internal("删除失败")` |
| `ReportOrderException` (`exception_service.go:62`) | `func (s *ExceptionService) ReportOrderException(_ context.Context) any { return nil }` |
| `HandleOrderException` (`exception_service.go:63`) | `return nil` |
| `CompensateOrderException` (`exception_service.go:66`) | `return nil` |
| `OrderStatistics` (`exception_service.go:69`) | `return map[string]any{"totalCount": 0, "pendingCount": 0, "processingCount": 0, "resolvedCount": 0}` |
| `MyOrderExceptions` (`exception_service.go:72`) | `return []any{}` |
| `ListAuditLogs` (`exception_service.go:77`) | `func (s *ExceptionService) ListAuditLogs(_ context.Context) []any { return []any{} }` |
| `GetAuditLogDetail` (`exception_service.go:78`) | `func (s *ExceptionService) GetAuditLogDetail(_ context.Context, id int64) any { return nil }` |
| `SensitiveLogs` (`exception_service.go:79`) | `func (s *ExceptionService) SensitiveLogs(_ context.Context) []any { return []any{} }` |
| `HighRiskLogs` (`exception_service.go:80`) | `func (s *ExceptionService) HighRiskLogs(_ context.Context) []any { return []any{} }` |
| `AuditStatistics` (`exception_service.go:81`) | `func (s *ExceptionService) AuditStatistics(_ context.Context) map[string]any { return map[string]any{} }` |
| `ExportAuditLogs` (`exception_service.go:82`) | `return nil` |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

### 6.1 Go 侧（全部为硬编码固定返回或模拟错误）

- `risk_handler.go:23-252`：228 条硬编码响应规格；`:41-43` `"启用失败"`/`"禁用失败"`/`"版本升级失败"` 文案与 `status:200, code:200, success:true` 自相矛盾；`:31` `binary` 空 body；`:278-290` `dataType` 固定映射 `null/nil`、`list/[]`、`int/0`、`bool/true`、`default/{}`。
- `risk_handler.go:47` 硬编码 Java Spring 异常全文 `"系统内部错误: Required request body is missing: public org.springframework.http.ResponseEntity<com.petshop.dto.ApiResponse<com.petshop.dto.RiskRuleHitLogDTO>> com.petshop.controller.api.RiskRuleHitLogController.createLog(com.petshop.entity.RiskRuleHitLog)"`；`:56,78,101,119` 等硬编码 `"Cannot invoke "com.baomidou.mybatisplus.extension.plugins.pagination.Page..." because "page" is null"`；`:67-69` 硬编码 `"Cannot invoke java.math.BigDecimal.compareTo ... because "confidence" is null"`；`:163` `"系统内部错误: null"`；`:197` `"获取风控规则列表失败：Cannot invoke "java.lang.Boolean.booleanValue()""`；共 12 条 Spring 异常文案模拟。
- `risk_handler.go:24,34,35,44` HTTP 404 `"日志不存在"`/`"规则不存在"`/`"error"`；`:55,118,120` 等 18 条 HTTP 200 + code 500 `"刷单检测记录不存在"`/`"价格基准不存在"` 等，均为固定返回。
- `audit_handler.go:30-50` `ApiLogPage` 硬编码 `pages := 0`（`:39-42` 的 `if pageSize > 0 { pages = 0 }` 是空分支）、`list=[]`、`total=0`；`:104-106` `"黑名单记录不存在"`、`:177-179` `"限流配置不存在"`、`:206-208` `"告警不存在"` 均 HTTP 200 / code 500；`:119-121` `IpBlacklistCheck` 恒 `false`；`:59-66` `DashboardOverview` 4 个字段恒 `nil`。
- `exception_handler.go:24-36` `GetDetail` 恒 `apperr.Internal("异常记录不存在")` → HTTP 200 / code 500；`:171-178` `"规则不存在"`、`:191-197` `"更新失败"`、`:199-206` `"删除失败"` 均 HTTP 200 / code 500；`:255-257` `MyOrderExceptions` 硬编码 `h.svc.MyOrderExceptions(ctx, 1, 10)`（忽略用户与分页）。
- `exception_service.go:15-84` 31 个方法固定返回：`{"list":[],"total":0,"pageNum":1,"pageSize":20}`（`:16`）、`"异常记录不存在"`（`:19`）、`true`（`:22`）、`{"success":true,"message":"解决成功"}`（`:25`）、`"规则不存在"`/`"更新失败"`/`"删除失败"`（`:50,55,58`）、`{"totalCount":0,"pendingCount":0,"processingCount":0,"resolvedCount":0}`（`:70`）。
- `compliance_handler.go:91-141` 18 个宠物合规方法固定 HTTP 200 / code 401 `"未授权访问"`；`:14-17` 4 个 ComplianceController 方法恒 `Success("success", nil)`；`:24-26,27-29,30-32,36-38,42-44,45-47,64-66,67-69,70-72,73-75,76-78,79-81` 固定「成功」文案 + `data=nil`。
- `middleware/error.go:27` 非 `apperr.Error` 一律 HTTP 500 `"Internal Server Error"`。
### 6.2 Java 侧（自动生成桩、TODO、模拟数据与硬编码，附源码行号）

- **服务类 91 处 `// TODO`**（分布 37 个类，例如 `service/audit/impl/ApiAuditServiceImpl.java:8`、`AuditApiLogServiceImpl.java:36`、`AuditIpBlacklistServiceImpl.java:27,32,42,47`、`AuditLoginLogServiceImpl.java:36`、`AuditOperationLogServiceImpl.java:36`、`service/risk/impl/BrushOrderDetectionServiceImpl.java:26,31,86,91,96,126,131`、`RiskRuleServiceImpl.java` 等）。
- **服务类 398 处固定返回桩**：`return null`、`return false`、`return 0`、`return List.of()`、`return Map.of()`、`return ""`、`Collections.emptyList()/emptyMap()`；如 `service/risk/impl/RiskRuleServiceImpl.java:17-34`（18 个方法全桩）、`service/audit/impl/AuditApiLogServiceImpl.java:18-45`（6 方法全桩）、`service/exception/impl/ExceptionHandlerServiceImpl.java:18-70` 与 `service/impl/exception/ExceptionHandlerServiceImpl.java:16-60`（各 10 方法全桩）。
- **异常处理器链 28 处 TODO / 3 个空实现**：`service/exception/handler/OrderExceptionHandler.java:152,163,173,180,187,332,350,368,386,404` 通知/补偿全 TODO；`ProductExceptionHandler`/`ServiceExceptionHandler`/`SystemExceptionHandler` 同类方法亦为 TODO。
- **Java 模拟数据与硬编码**：`service/audit/IpLocationService.java:14,40-45` `TAOBAO_IP_API` 仅注释示例，`getIpLocationFromApi` `// TODO` 后固定 `return "中国"`；`:20-21` 空 IP `"未知"`、`:25-26` 本地 IP `"本地地址"`；`aspect/AuditOperationAspect.java:100-101` `// TODO: 根据实际用户类提取 ID 和名称` 后硬编码 `operatorId=1`；`service/impl/ComplianceServiceImpl.java:17-34` 4 方法全 `ApiResponse.success(null)`。
- **切面死代码**：`@AuditOperation` 与 `@RiskAuditLog` 在 Java 全仓 **0 处使用**，故 `AuditOperationAspect`/`RiskAuditLogAspect` 的 `@Around` 切点永不命中。
- **Java 特殊错误文案（Go 以硬编码复刻但无逻辑）**：`controller/risk/PriceBaselineController.java:149-151,272-274` `"价格基准不存在"`、`controller/risk/SensitiveWordController.java` `"敏感词不存在"`、`controller/risk/BrushOrderDetectionController.java:280-335` `confidence.compareTo(BigDecimal.ZERO)`、`exception/ExceptionProxyHandler.java:209` `"系统内部错误: " + ex.getMessage()`。
---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移

| # | Java 特殊判断 / 默认值 / 边界条件（源码:行号） | Go 现状（源码:行号） | 是否迁移 |
|---|---|---|---|
| 1 | `AbnormalLoginDetectionService.java:23-25` 连续失败 5 次、`15 分钟`窗口、黑名单 `30 分钟`；`:84-93` 黑名单自动过期 | `router.go:2220-2221` 无登录失败检测与 IP 黑名单状态机；`audit_handler.go:119-121` `IpBlacklistCheck` 恒 `false` | **未迁移** |
| 2 | `MemoryRateLimiterService.java:24-25` 默认 `100.0 QPS`、warmup `1 s`；`:22-46` `tryAcquire(permits, timeout, unit)` | Go 无限流中间件；`audit_handler.go:164-194` 限流配置 CRUD 全固定返回 | **未迁移** |
| 3 | `RateLimitService.java:17-18` `DEFAULT_LIMIT=100`、`RESET_INTERVAL_MS=60_000`；`:28` 超窗重置、`:40` `currentCount > limit` 拒绝 | 无对应实现；`audit_handler.go:192-194` `RateLimitEnabled` 恒 `[]any{}` | **未迁移** |
| 4 | `IpLocationService.java:20-26` 空 IP→`"未知"`、`127.0.0.1`/`0:0:0:0:0:0:0:1`→`"本地地址"`、异常→`"解析失败"`、`:45` 默认 `"中国"` | 无 IP 归属解析 | **未迁移** |
| 5 | `AuditOperationAspect.java:46-92` 成功/异常两路 `saveLog`，`:100-101` `operatorId=1` 硬编码；`:141-156` `X-Forwarded-For` 首段解析 | 无切面、无审计日志写入 | **未迁移** |
| 6 | `RiskAuditLogAspect.java:62-101` 按 `UserDetails`/`MerchantUserDetails`/`AdminUserDetails` 提取 `operatorId`/`operatorType`，默认 `"system"` | 无切面 | **未迁移** |
| 7 | `ExceptionProxyHandler.java:39-213` 14 类异常 → 404/400/401/403/按 `ex.getCode()`/500；`:209` `"系统内部错误: " + ex.getMessage()`；`:257-265` 手工 JSON 无 `success` 字段 | `middleware/error.go:14-27` 仅 `apperr.Error` 透传 + 其余 HTTP 500 `"Internal Server Error"`；`pkg/apperr/errors.go:19-29` 仅 5 个构造器 | **未迁移** |
| 8 | `BaseExceptionHandler.java:50-95` `@Transactional(rollbackFor=Exception.class)`；`:59` 状态 `PENDING`；`:111-115` `expectedResolveTime = now + expectedResolveMinutes`；`:118-127` AUTO/MANUAL/MIXED 分流；`:78-85` `ExceptionUtils.needAdminNotification(level)` | `exception_service.go` 无事务、无规则、无 SLA、无通知；`Assign` 恒 `true`、`Resolve` 恒成功 | **未迁移** |
| 9 | `BaseExceptionHandler.java:136-144` `handleExceptionAsync` 启新线程异步处理 | `exception_service.go` 无异步方法 | **未迁移** |
| 10 | `compliance/config/ComplianceConfig.java:48,53,58,63` 二级审核 `true`、自动通过 `48h`、提醒 `24h`、最大 3 次 | 无配置读取或默认值 | **未迁移** |
| 11 | `ComplianceConfig.java:74-96` 脱敏默认开启、手机前 3 后 4、身份证前 6 后 4、邮箱前 3、详细地址脱敏 | 无脱敏逻辑 | **未迁移** |
| 12 | `ComplianceConfig.java:107-127` 自动评估 `true`、高风险阈值 `80`、中风险 `50`、过期 `30` 天、高风险自动冻结 `false` | 无风险评估逻辑 | **未迁移** |
| 13 | `ComplianceConfig.java:138-153` 到期提醒 `30` 天、过期自动下架 `true`、宽限期 `7` 天、必传资质 `BUSINESS_LICENSE`/`VETERINARY` | 无资质校验 | **未迁移** |
| 14 | 217 个端点中 211 个 `@PreAuthorize("hasRole('ADMIN')")`（如 `controller/risk/PriceMonitorController.java:42`、`controller/CompliancePolicyController.java:32`） | `router.go:153-154,542-546,2220-2221` `RoleByPath()`/`RequireRoles("admin")` 粗粒度控制；仅 `compAdmin` 3 条明确要求 admin | **部分/偏差** |
| 15 | `controller/risk/BrushOrderDetectionController.java:108-145` `@RequestParam(defaultValue="1") pageNum`、`defaultValue="10" pageSize` 组装 `BrushOrderDetectionRequest.builder()` | `risk_handler.go:254-296` 不读任何 query 参数；`riskSpecs` 固定响应 | **未迁移** |
| 16 | `controller/risk/BrushOrderDetectionController.java:280,302,323` `confidence.compareTo(BigDecimal.ZERO)` 判风险；`confidence == null` 时 Java NPE→全局 500 | `risk_handler.go:67-69` 硬编码 `"系统内部错误: Cannot invoke java.math.BigDecimal.compareTo ... because "confidence" is null"`（HTTP 500 / code 500） | **仅模拟错误文案（偏差）** |
| 17 | `controller/risk/ImageBlacklistController.java:103` `new Page<>(page.getCurrent(), page.getSize(), page.getTotal())`；`page==null` NPE | `risk_handler.go:101` 硬编码 `"Cannot invoke ... Page.getCurrent() ... because "page" is null"` | **仅模拟错误文案（偏差）** |
| 18 | `controller/risk/PriceBaselineController.java:149-151,272-274` `baseline == null` → `ApiResponse.error("价格基准不存在")` | `risk_handler.go:118,120` HTTP 200 / code 500 `"价格基准不存在"` | **仅模拟固定文案（偏差）** |
| 19 | `controller/risk/SensitiveWordController.java:117` `status = enabled != null ? (enabled ? "enabled" : "disabled") : null` 布尔→字符串映射 | 无参数解析 | **未迁移** |
| 20 | `controller/CompliancePolicyController.java:31-33,58-60,...` `try/catch` → HTTP 400 `ApiResponse.error(400, "...失败：" + e.getMessage())` | `compliance_handler.go:24-44` 恒 HTTP 200 `"合规政策创建成功"` 等，无异常分支 | **未迁移** |
| 21 | `controller/ComplianceController.java:27-55` 4 个端点带 `@PreAuthorize("hasRole('ADMIN')")`；`:50` `updateComplianceConfig(id, rules)` | `compliance_handler.go:14-17` 4 方法恒 `Success("success", nil)`；`router.go:545-548` 仅 3 条在 `compAdmin`（`/check`,`/report`,`/:id`），`/region/:region` 不在 admin 组 | **偏差** |
| 22 | `exception_handler.go:25-29` / `GetDetail` 解析 `:id` 非数字 → HTTP 400 `"参数验证失败"` | Go 自行实现，Java 侧由 `@ExceptionHandler(MethodArgumentNotValidException)` 返回字段错误 Map（`ExceptionProxyHandler.java:147-160`） | **仅签名/偏差** |
| 23 | `exception_handler.go:61-96` `Resolve`/`Close`/`Escalate` 要求必填 JSON 字段（`solution`, `handlerId`, `remark`, `reason`） | Java 对应异常治理链 `BaseExceptionHandler.java:263-346` 有持久化、审计日志、通知、升级 | **仅签名** |
| 24 | `audit_handler.go:30-50` `pageNum` 默认 1、`pageSize` 默认 10、`pages` 固定 0，`list=[]`、`total=0` | Java `AuditApiLogServiceImpl.java:18-35` 返回 `List.of()`/`0L`/`null`；两侧同为桩，Go 额外伪造分页字段 | **偏差** |
| 25 | `exception_service.go:15-17` `pageSize` 固定 20；`:70` `OrderStatistics` 四个计数固定 0 | Java 无对应真实统计实现（侧也多为桩） | **仅固定桩** |
| 26 | `risk_handler.go:298-348` `normalizeSegments` 仅把纯数字段统一成 `:id`，`:265-269` `binary` 空 octet-stream | Java `GET /api/risk/audit-logs/export` 有文件流导出（控制器层，见 `risk_handler.go:31` 所模拟路径） | **无真实业务逻辑** |
---

## 8. 原有业务功能是否被合并、拆分或改变

1. **14 个 Java Controller 被折叠为 4 个通用处理器**：`controller/risk/` 7 类 + `controller/api/risk/` 6 类 + `ComplianceController` + `CompliancePolicyController` 的 217 个方法，在 Go 中变成 `riskHandler.Handle`（1 个方法覆盖 228 路由）、`complianceHandler.*`（46 个单行方法）、`auditHandler.*`（31 个）、`exceptionHandler.*`（27 个）。**228 条 risk 路由全部由单一函数 `risk_handler.go:254-296` 处理，是按路径字符串查表的「伪多端点」**。
2. **异常治理体系被拆分并大幅降级**：Java `ExceptionProxyHandler`（14 类 HTTP 异常）+ `service/exception/handler/`（98 方法规则引擎/补偿）+ `service/exception/impl/` 与 `service/impl/exception/`（20 方法）三部分，Go 仅保留 `middleware/error.go:14-27`（2 分支）与 `ExceptionService`（31 个固定桩）；`service/exception/handler/` 完全消失。
3. **审计与风控切面被彻底移除**：Java 2 个 `@Around` 切面 + 2 个注解 + 3 个有状态限流/检测服务，Go 侧无 AOP、无注解、无状态机；`AuditService` 退化为 6 行空 struct。
4. **合规模块被改变为「通用桩 + 401 拒绝」**：`ComplianceController`/`CompliancePolicyController` 与 `controller/api/risk/**` 中宠物芯片/身份/免疫相关端点在 Go `compliance_handler.go:91-141` 固定返回 HTTP 200 / code 401 `"未授权访问"`，与 Java 方法级 `@PreAuthorize("hasRole('ADMIN')")` 的管理员语义不同；`ComplianceConfig` 的 4 组默认阈值全部丢失。
5. **响应形态被改变**：Java 各控制器混用 `ResponseEntity<ApiResponse<...>>`、HTTP 400/404、空 body、`ApiResponse.error("...")`；Go 统一为 `response.Success`（HTTP 200 / `code:200` / `message` / `data`）或在 `risk_handler.go:270-277` 手写 `{"code":500/404,...,"success":false}`；`riskSpecs` 中出现 18 条 HTTP 200 + code 500 与 11 条 HTTP 500 固定 Spring 异常文案。
6. **新增了 Java 中不存在的 Go 路由**：332 条 Go 路由中有 115 条不在 Java 217 端点集合中（含 228 条 `riskSpecs` 中部分 `/api/risk/rules/*`、`/api/risk/engine/*`、`/api/risk/logs/*`、`/api/admin/risk/*` 等对应 Java 未在本次范围内的其他控制器或已合并路径），均为固定查表返回，无真实业务。
7. **无功能拆分到新模块**：Go 未将 Java 风控/合规/审计业务拆分至独立领域包，全部集中在 `internal/api/handler/` 的 4 个文件与 `internal/service/` 的 2 个空壳服务。
---

## 9. Go 中是否存在功能重复或调用链断裂

1. **调用链整体断裂**：`router.go` → `RiskHandler.Handle`/`AuditHandler.*`/`ExceptionHandler.*`/`ComplianceHandler.*` → `response.Success`/`Error` 或 `ExceptionService` 桩。**无一层到达 `internal/repository/`、`internal/model/` 或数据库**；`internal/service/audit_service.go` 甚至无任何方法可供调用，`audit_handler.go:13` 注入的 `h.svc` 是死字段。
2. **鉴权重复与语义冲突**：`router.go:153-154`、`router.go:542-546`、`router.go:2220-2221` 均叠加 `JWTAuth` + `RoleByPath()`，`compAdmin` 再加 `RequireRoles("admin")`；`RoleByPath()` 与 `compliance_handler.go:91-141` 固定 401 `"未授权访问"` 形成两套不一致的授权判定（后者连 admin 也返回 401 / code 401）。
3. **未路由的 Handler 方法（调用链断裂）**：`exception_handler.go` 中 5 个方法未注册到 `router.go`：`Assign`（`:38-59`）、`Close`（`:80-96`）、`Escalate`（`:98-113`）、`Export`（`:138-146`）、`MyOrderExceptions`（`:255-257`）；`CreateRule`（`:180-183`）与 `UpdateRule`（`:191-197`）虽已路由但 `ExceptionService` 返回 `nil`/`"更新失败"`。
4. **重复的固定失败文案**：`"规则不存在"` 同时出现在 `exception_handler.go:171-178`（`RuleVersions`）与 `risk_handler.go:34`（`GET /api/risk/rules/:id`）；`"日志不存在"` 出现在 `risk_handler.go:24,44`；3 个不同的 `audit_handler.go` detail 方法（`:104-106,177-179,206-208`）结构完全重复。
5. **路径规范化可能吞掉合法参数**：`risk_handler.go:319-338` `normalizeSegments` 把任何纯数字路径段替换为 `:id`，若真实业务路径含数字字面量（如 `/stats/24`）会误命中 `:id` 规格；`splitBySlash` 忽略空段（`:304-313`）。
6. **无重复业务实现**：Go 中不存在第二套风控/合规/审计真实业务逻辑；所有重复仅是固定返回模板的复制。
---

## 10. 待验证映射

| 映射 | 标记 | 原因 |
|---|---|---|
| 217 个 Java 端点 ↔ 332 条 Go 路由中按归一化路径匹配的 217 条（含 26+ 个具名路径参数差异，如 `{regionCode}`↔`:region`、`{configId}`↔`:id`、`{type}`↔`:type`） | **待验证** | 当前 Go handler 不读取路径参数，故参数名差异无行为影响；补齐业务时需逐条统一参数名与 Java `@PathVariable` 绑定 |
| `riskSpecs` 228 条中 115 条不在 Java 217 端点集合内的 `/api/risk/*` 与 `/api/admin/risk/*` 路径 | **待验证** | 可能对应本次指定范围外的 Java 控制器（如 `controller/api/RiskRuleHitLogController.java`，见 `risk_handler.go:47` 引用）或纯模拟路径；需核对全仓路由表确认来源 |
| `riskSpecs` 中 11 条 HTTP 500 + 18 条 HTTP 200/code 500 的 Spring 异常文案 | **待验证** | 疑似录制 Java 运行时异常响应生成，需确认是否为有意保留的「错误形态兼容」还是应改为正确业务实现 |
| `audit_handler.go:39-42` `if pageSize > 0 { pages = 0 }` | **待验证** | 空分支疑似生成残留，需确认原 Java 分页 DTO 的 `pages` 计算口径 |
| `compliance_handler.go:91-141` 18 个宠物合规方法固定 401 `"未授权访问"` | **待验证** | Java 对应实现在 `compliance/`（本次范围仅枚举/配置），需确认这些端点在 Java 中是否存在及预期权限 |
| `@AuditOperation`/`@RiskAuditLog` 全仓 0 处使用 | **待验证** | 需确认是否通过外部依赖/运行时织入使用；若否，则两个切面为死代码 |
| `service/impl/ComplianceServiceImpl.java`（4 方法全 `ApiResponse.success(null)`） | **待验证** | 位于本次指定 Java 目录之外，但与 `ComplianceController` 直接关联；需确认是否存在另一真实实现或配置切换 |
| `service/exception/handler/` 4 个子类中 28 处 TODO 通知/补偿 | **待验证** | Java 侧本身未完成补偿与通知通道，重写时需先确认是否要按设计补齐而非仅平移桩 |
| `middleware/error.go` 与 `pkg/apperr/errors.go` 的实际触发路径 | **待验证** | 4 个 Handler 均直接调用 `response.Success/Error`，不 `c.Error(err)`；需确认 `ErrorHandler` 是否有其他中间件注入错误 |
---

## 模块结论

- **真实实现方法数 / Java 方法总数**：Go **0 / 865**。Java 方法总数分解：217 个 Controller 端点 + 522 个服务类方法（`service/risk/impl/` 24 类、`service/audit/impl/` 7 类、`service/audit/` 3 个有状态服务、`service/exception/impl/` 与 `service/impl/exception/` 2 类）+ 98 个异常处理器链方法（`service/exception/handler/` 5 类）+ 11 个切面方法 + 17 个全局异常代理方法。Java 侧自身真实逻辑约 30 个服务方法（限流/异常登录/IP 解析）+ 66 个异常链方法 + 11 个切面（死代码）+ 17 个全局异常代理方法，其余 489 个服务方法与 32 个异常链方法为 TODO/固定桩/空实现。
- **迁移状态**：**仅路由占位 + 静态路径查表（Stub）**——217 个 Java 端点在 Go 中均有对应路由，但 332 条 Go 路由 **100% 无真实业务逻辑**；`riskSpecs`（`risk_handler.go:23-252`，228 条）明确判定为「无真实业务逻辑」，不得按名称判为已迁移。业务实现率 **0%**。
- **P0 缺陷清单**：
  1. **228 条风控路由为静态查表**：`risk_handler.go:23-252` `riskSpecs` + `:254-296` `Handle` 只做 `method + path` 查表并输出固定 status/code/message/空 data，不读参数、不调服务、无 DB/IO；`risk_handler.go:47,56,67-69,78,101,119,163,197` 等 12 条硬编码 Spring 异常文案更暴露其为录制桩，全部风控检测/规则引擎/审核/黑名单功能不可用。
  2. **31 条审计路由与 `AuditService` 空壳**：`audit_handler.go:30-217` 全部固定返回（`list=[]`、`total=0`、`pages=0`、HTTP 200/code 500 固定文案），`internal/service/audit_service.go:1-6` 仅空 struct 与构造器，无审计写入、无分页查询、无导出。
  3. **27 条异常治理路由 + 31 个 `ExceptionService` 桩**：`exception_handler.go:20-289` 仅解析参数后调用 `exception_service.go:15-84` 的固定返回；Java `service/exception/handler/` 98 方法事务链（保存记录、规则匹配、AUTO/MANUAL/MIXED 分流、补偿、升级、审计日志、通知）完全缺失。
  4. **13 类全局异常治理退化为 2 分支**：`ExceptionProxyHandler.java:39-213` 的 404/400/401/403/JWT/参数校验/网关/业务/支付/全局 500 细分处理在 Go 中仅剩 `middleware/error.go:14-27`（`apperr.Error` 透传 + 其余 HTTP 500 `"Internal Server Error"`），且 handler 直接写响应不经 `c.Error`，中间件实际几乎不生效。
  5. **46 条合规路由全固定返回**：`compliance_handler.go:14-141` 中 18 个宠物合规方法无条件 HTTP 200 / code 401 `"未授权访问"`（`:91-141`），其余恒 `"success"`/固定「成功」文案 + `nil`/`[]`；`ComplianceConfig` 4 组默认阈值与脱敏/资质校验全部未迁移。
- **P1 缺陷清单**：
  1. **有状态安全能力完全缺失**：`AbnormalLoginDetectionService.java:23-25`（5 次/15 分钟/30 分钟黑名单）、`MemoryRateLimiterService.java:24-25`（100 QPS/1s warmup）、`RateLimitService.java:17-18`（100/60s）在 Go 无对应实现。
  2. **切面与审计埋点缺失**：`AuditOperationAspect.java:42-167` 与 `RiskAuditLogAspect.java:37-146` 无对应中间件/拦截器；且 Java 侧 `@AuditOperation`/`@RiskAuditLog` 0 处使用，重写时需确认埋点策略。
  3. **权限模型降级**：Java 211 处方法级 `@PreAuthorize("hasRole('ADMIN')")` 变为 Go `RoleByPath()` + `RequireRoles("admin")` 粗粒度前缀控制；`comp` 组仅 3 条在 `compAdmin`，`/region/:region` 等管理员端点未被 `RequireRoles` 保护。
  4. **响应形态与状态码不一致**：`riskSpecs` 出现 18 条 HTTP 200 + code 500、11 条 HTTP 500 + 硬编码 Java NPE 文案、4 条 HTTP 404；`exception_handler.go:32,173,194,202` 用 HTTP 200 + code 500 表达错误；Java `ApiResponse.error(400, "...")` 与 `ExceptionProxyHandler.writeErrorResponse` 无 `success` 字段的形态未复刻。
  5. **未路由与死字段**：`exception_handler.go` 的 `Assign`/`Close`/`Escalate`/`Export`/`MyOrderExceptions` 5 个方法未注册到 `router.go`；`audit_handler.go:13` 的 `h.svc *service.AuditService` 声明后从未调用。
  6. **参数绑定与分页默认值缺失**：Java `@RequestParam(defaultValue="1"/"10")`、`@RequestBody`、`@PathVariable` 与 `enabled`→`"enabled"/"disabled"` 等映射在 `risk_handler.go`/`compliance_handler.go`/`audit_handler.go` 中基本不解析；仅 `audit_handler.go:20-27` 与 `exception_handler.go` 部分解析。
  7. **数据模型与配置缺失**：34 个 `entity/risk`、6 个 `entity/audit`、6 个 `entity/exception`、64 个 DTO、8 个合规枚举、`ComplianceConfig` 全部阈值在 Go 中无对应定义。
