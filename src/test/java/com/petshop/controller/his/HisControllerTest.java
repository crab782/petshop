package com.petshop.controller.his;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.controller.api.HisMedicalRecordController;
import com.petshop.controller.api.HisTreatmentController;
import com.petshop.controller.api.MerchantHisExaminationController;
import com.petshop.controller.api.PrescriptionController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.his.HisMedicalRecordCreateRequest;
import com.petshop.dto.his.HisMedicalRecordSearchRequest;
import com.petshop.entity.his.HisConsultationRecord;
import com.petshop.entity.his.HisMedicalRecord;
import com.petshop.entity.his.HisTreatmentFee;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.PrescriptionAuditService;
import com.petshop.service.his.HisExaminationService;
import com.petshop.service.his.HisMedicalRecordService;
import com.petshop.service.his.HisTreatmentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("HIS 控制器单元测试")
class HisControllerTest {

    @Mock
    private HisMedicalRecordService medicalRecordService;

    @Mock
    private HisTreatmentService treatmentService;

    @Mock
    private HisExaminationService examinationService;

    @Mock
    private PrescriptionAuditService prescriptionAuditService;

    private HisMedicalRecordController medicalRecordController;
    private HisTreatmentController treatmentController;
    private MerchantHisExaminationController examinationController;
    private PrescriptionController prescriptionController;
    private MerchantUserDetails userDetails;

    @BeforeEach
    void setUp() {
        medicalRecordController = new HisMedicalRecordController(medicalRecordService);
        treatmentController = new HisTreatmentController(treatmentService);
        examinationController = new MerchantHisExaminationController(examinationService);
        prescriptionController = new PrescriptionController();
        ReflectionTestUtils.setField(prescriptionController, "prescriptionAuditService", prescriptionAuditService);
        userDetails = new MerchantUserDetails();
        userDetails.setUserId(3);
        userDetails.setMerchantId(7);
    }

    @Nested
    @DisplayName("查询接口")
    class QueryTests {

        @Test
        @DisplayName("病历详情使用当前用户 ID 并返回旧版信封")
        void getMedicalRecordUsesUserIdAndLegacyEnvelope() {
            // Arrange
            HisMedicalRecord record = new HisMedicalRecord();
            record.setId(1L);
            when(medicalRecordService.getMedicalRecordById(1L, 3L)).thenReturn(record);

            // Act
            ResponseEntity<Map<String, Object>> response = medicalRecordController.getMedicalRecord(1L, userDetails);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody()).containsEntry("code", 200).containsEntry("message", "查询成功");
            assertThat(response.getBody().get("data")).isSameAs(record);
            assertThat(response.getBody()).doesNotContainKey("success");
        }

        @Test
        @DisplayName("病历搜索把分页对象展开为 data/total/pageNum/pageSize")
        void searchMedicalRecordsUnpacksPage() {
            // Arrange
            HisMedicalRecord record = new HisMedicalRecord();
            record.setId(2L);
            Page<HisMedicalRecord> page = new Page<>(1, 10);
            page.setRecords(List.of(record));
            page.setTotal(1L);
            HisMedicalRecordSearchRequest request = new HisMedicalRecordSearchRequest();
            when(medicalRecordService.searchMedicalRecords(request, 7L, 3L)).thenReturn(page);

            // Act
            ResponseEntity<Map<String, Object>> response =
                    medicalRecordController.searchMedicalRecords(request, userDetails);

            // Assert
            assertThat(response.getBody().get("data")).isEqualTo(List.of(record));
            assertThat(response.getBody()).containsEntry("total", 1L)
                    .containsEntry("pageNum", 1L).containsEntry("pageSize", 10L);
        }

        @Test
        @DisplayName("诊疗费用汇总返回空 Map 旧版信封")
        void getFeeSummaryReturnsLegacyEmptyMap() {
            // Arrange
            when(treatmentService.getFeeSummary(5L)).thenReturn(Map.of());

            // Act
            ResponseEntity<Map<String, Object>> response = treatmentController.getFeeSummary(5L);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody()).containsEntry("code", 200).containsEntry("message", "查询成功");
            assertThat(response.getBody().get("data")).isEqualTo(Map.of());
            assertThat(response.getBody()).doesNotContainKey("success");
        }

        @Test
        @DisplayName("接诊记录列表返回空列表旧版信封")
        void getConsultationsReturnsEmptyList() {
            // Arrange
            when(treatmentService.getConsultationRecords(5L)).thenReturn(List.of());

            // Act
            ResponseEntity<Map<String, Object>> response = treatmentController.getConsultations(5L);

            // Assert
            assertThat(response.getBody()).containsEntry("code", 200).containsEntry("message", "查询成功");
            assertThat((List<?>) response.getBody().get("data")).isEmpty();
        }

        @Test
        @DisplayName("检查项目按类型返回空列表且详情返回 null")
        void examinationItemsByTypeAndDetail() {
            // Arrange
            when(examinationService.getItemsByType("BLOOD_TEST")).thenReturn(List.of());
            when(examinationService.getItemDetail(1L)).thenReturn(null);

            // Act
            ResponseEntity<List<com.petshop.entity.HisExaminationItem>> listResponse =
                    examinationController.getItemsByType("BLOOD_TEST");
            ResponseEntity<com.petshop.entity.HisExaminationItem> detailResponse =
                    examinationController.getItemDetail(1L);

            // Assert
            assertThat(listResponse.getStatusCode().value()).isEqualTo(200);
            assertThat(listResponse.getBody()).isEmpty();
            assertThat(detailResponse.getStatusCode().value()).isEqualTo(200);
            assertThat(detailResponse.getBody()).isNull();
        }

        @Test
        @DisplayName("危急值统计返回裸整数")
        void countCriticalValuesReturnsRawInteger() {
            // Arrange
            when(examinationService.countCriticalValues(null, null)).thenReturn(0);

            // Act
            ResponseEntity<Integer> response = examinationController.countCriticalValues(null, null);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody()).isZero();
        }
    }

    @Nested
    @DisplayName("写入与操作接口")
    class WriteTests {

        @Test
        @DisplayName("创建病历把商家 ID 与用户 ID 传给服务")
        void createMedicalRecordPassesMerchantAndUserIds() {
            // Arrange
            HisMedicalRecordCreateRequest request = new HisMedicalRecordCreateRequest();
            HisMedicalRecord record = new HisMedicalRecord();
            record.setId(9L);
            when(medicalRecordService.createMedicalRecord(request, 7L, 3L)).thenReturn(record);

            // Act
            ResponseEntity<Map<String, Object>> response =
                    medicalRecordController.createMedicalRecord(request, userDetails);

            // Assert
            verify(medicalRecordService).createMedicalRecord(request, 7L, 3L);
            assertThat(response.getBody()).containsEntry("code", 200).containsEntry("message", "创建成功");
            assertThat(response.getBody().get("data")).isSameAs(record);
        }

        @Test
        @DisplayName("创建接诊记录使用当前用户 ID")
        void createConsultationUsesCurrentUserId() {
            // Arrange
            HisConsultationRecord request = new HisConsultationRecord();
            HisConsultationRecord saved = new HisConsultationRecord();
            saved.setId(11L);
            when(treatmentService.createConsultationRecord(request, 3L)).thenReturn(saved);

            // Act
            ResponseEntity<Map<String, Object>> response =
                    treatmentController.createConsultation(request, userDetails);

            // Assert
            verify(treatmentService).createConsultationRecord(request, 3L);
            assertThat(response.getBody()).containsEntry("message", "创建成功");
            assertThat(response.getBody().get("data")).isSameAs(saved);
        }

        @Test
        @DisplayName("取消检查申请把服务结果包装为成功/失败消息")
        void cancelApplicationWrapsServiceResult() {
            // Arrange
            when(examinationService.cancelApplication(1L, "原因")).thenReturn(false);
            when(examinationService.cancelApplication(2L, "原因")).thenReturn(true);

            // Act
            ResponseEntity<Map<String, Object>> failed = examinationController.cancelApplication(1L, "原因");
            ResponseEntity<Map<String, Object>> success = examinationController.cancelApplication(2L, "原因");

            // Assert
            assertThat(failed.getBody()).containsEntry("success", false).containsEntry("message", "取消失败");
            assertThat(success.getBody()).containsEntry("success", true).containsEntry("message", "取消成功");
        }

        @Test
        @DisplayName("处方审核失败返回 400 error，校验无效附带原因")
        void prescriptionWriteAndValidateResponses() {
            // Arrange
            when(prescriptionAuditService.auditPrescription(1, true, "ok", 2)).thenReturn(false);
            when(prescriptionAuditService.isValidPrescription(1)).thenReturn(false);

            // Act
            ResponseEntity<ApiResponse<String>> auditResponse =
                    prescriptionController.auditPrescription(1, true, "ok", 2);
            ResponseEntity<ApiResponse<Map<String, Object>>> validateResponse =
                    prescriptionController.validatePrescription(1);

            // Assert
            assertThat(auditResponse.getStatusCode().value()).isEqualTo(400);
            assertThat(auditResponse.getBody().getCode()).isEqualTo(400);
            assertThat(auditResponse.getBody().getMessage()).isEqualTo("error");
            assertThat(validateResponse.getStatusCode().value()).isEqualTo(200);
            assertThat(validateResponse.getBody().getData())
                    .containsEntry("prescriptionId", 1)
                    .containsEntry("isValid", false)
                    .containsEntry("message", "处方无效或已过期");
        }

        @Test
        @DisplayName("处方审核成功与提交审核成功返回 200 成功消息")
        void prescriptionAuditSuccessResponses() {
            // Arrange
            when(prescriptionAuditService.auditPrescription(eq(1), eq(true), eq("ok"), eq(2))).thenReturn(true);
            when(prescriptionAuditService.submitForAudit(1)).thenReturn(true);

            // Act
            ResponseEntity<ApiResponse<String>> auditResponse =
                    prescriptionController.auditPrescription(1, true, "ok", 2);
            ResponseEntity<ApiResponse<String>> submitResponse = prescriptionController.submitForAudit(1);

            // Assert
            assertThat(auditResponse.getStatusCode().value()).isEqualTo(200);
            assertThat(auditResponse.getBody().getCode()).isEqualTo(200);
            assertThat(auditResponse.getBody().getData()).isNotNull();
            assertThat(submitResponse.getStatusCode().value()).isEqualTo(200);
            assertThat(submitResponse.getBody().getCode()).isEqualTo(200);
        }
    }
}
