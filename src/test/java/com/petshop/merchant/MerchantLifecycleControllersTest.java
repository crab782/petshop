package com.petshop.merchant;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.MerchantApplication;
import com.petshop.merchant.lifecycle.controller.MerchantApplicationController;
import com.petshop.merchant.lifecycle.controller.MerchantCreditController;
import com.petshop.merchant.lifecycle.controller.MerchantKYCController;
import com.petshop.merchant.lifecycle.controller.MerchantQualificationController;
import com.petshop.merchant.lifecycle.controller.MerchantTierController;
import com.petshop.merchant.lifecycle.dto.CreditAdjustRequest;
import com.petshop.merchant.lifecycle.dto.CreditScoreLogDTO;
import com.petshop.merchant.lifecycle.dto.FaceRecognitionRequest;
import com.petshop.merchant.lifecycle.dto.IDCardOCRRequest;
import com.petshop.merchant.lifecycle.dto.KYCReviewRequest;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationDTO;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationRequest;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationReviewRequest;
import com.petshop.merchant.lifecycle.dto.MerchantCreditDTO;
import com.petshop.merchant.lifecycle.dto.MerchantKYCDTO;
import com.petshop.merchant.lifecycle.dto.MerchantKYCRequest;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationDTO;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationRequest;
import com.petshop.merchant.lifecycle.dto.MerchantTierDTO;
import com.petshop.merchant.lifecycle.dto.QualificationReviewRequest;
import com.petshop.merchant.lifecycle.dto.TierAdjustRequest;
import com.petshop.merchant.lifecycle.dto.TierBenefitsDTO;
import com.petshop.merchant.lifecycle.dto.TierChangeLogDTO;
import com.petshop.merchant.lifecycle.dto.TierStatisticsDTO;
import com.petshop.merchant.lifecycle.entity.MerchantKYC;
import com.petshop.merchant.lifecycle.service.MerchantApplicationService;
import com.petshop.merchant.lifecycle.service.MerchantCreditService;
import com.petshop.merchant.lifecycle.service.MerchantKYCService;
import com.petshop.merchant.lifecycle.service.MerchantQualificationService;
import com.petshop.merchant.lifecycle.service.MerchantTierService;
import com.petshop.merchant.lifecycle.service.QualificationTemplateService;
import com.petshop.merchant.lifecycle.service.TierBenefitsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("merchant 生命周期模块控制器单元测试")
class MerchantLifecycleControllersTest {

    @Mock
    private MerchantApplicationService merchantApplicationService;
    @Mock
    private MerchantCreditService merchantCreditService;
    @Mock
    private MerchantKYCService merchantKYCService;
    @Mock
    private MerchantQualificationService merchantQualificationService;
    @Mock
    private QualificationTemplateService qualificationTemplateService;
    @Mock
    private MerchantTierService merchantTierService;
    @Mock
    private TierBenefitsService tierBenefitsService;

    private MerchantApplicationController applicationController;
    private MerchantCreditController creditController;
    private MerchantKYCController kycController;
    private MerchantQualificationController qualificationController;
    private MerchantTierController tierController;

    @BeforeEach
    void setUp() {
        applicationController = new MerchantApplicationController();
        ReflectionTestUtils.setField(applicationController, "merchantApplicationService", merchantApplicationService);
        creditController = new MerchantCreditController(merchantCreditService);
        kycController = new MerchantKYCController(merchantKYCService);
        qualificationController = new MerchantQualificationController(
                merchantQualificationService, qualificationTemplateService);
        tierController = new MerchantTierController(merchantTierService, tierBenefitsService);
    }

    @Nested
    @DisplayName("MerchantApplicationController 入驻申请")
    class ApplicationControllerTests {

        @Test
        @DisplayName("提交申请映射商户类型与状态中文标签")
        void submitApplicationMapsEntityToDto() {
            // Arrange
            MerchantApplicationRequest request = new MerchantApplicationRequest();
            MerchantApplication application = new MerchantApplication();
            application.setId(1);
            application.setMerchantType("individual");
            application.setStatus("pending");
            application.setMerchantName("测试店铺");
            when(merchantApplicationService.submitApplication(request)).thenReturn(application);

            // Act
            ResponseEntity<ApiResponse<MerchantApplicationDTO>> response =
                    applicationController.submitApplication(request);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody().getMessage()).isEqualTo("申请提交成功");
            MerchantApplicationDTO dto = response.getBody().getData();
            assertThat(dto.getId()).isEqualTo(1);
            assertThat(dto.getMerchantTypeLabel()).isEqualTo("个体工商户");
            assertThat(dto.getStatusLabel()).isEqualTo("待审核");
            assertThat(dto.getMerchantName()).isEqualTo("测试店铺");
        }

        @Test
        @DisplayName("按 ID 与编号查询不存在返回业务错误，存在返回映射结果")
        void getByApplicationIdAndNo() {
            // Arrange
            MerchantApplication application = new MerchantApplication();
            application.setMerchantType("enterprise");
            application.setStatus("approved");
            when(merchantApplicationService.getApplicationById(999L)).thenReturn(null);
            when(merchantApplicationService.getApplicationByNo("NOPE")).thenReturn(null);
            when(merchantApplicationService.getApplicationById(1L)).thenReturn(application);
            when(merchantApplicationService.getApplicationByNo("NO1")).thenReturn(application);

            // Act
            ResponseEntity<ApiResponse<MerchantApplicationDTO>> missingId =
                    applicationController.getApplicationById(999L);
            ResponseEntity<ApiResponse<MerchantApplicationDTO>> missingNo =
                    applicationController.getApplicationByNo("NOPE");
            ResponseEntity<ApiResponse<MerchantApplicationDTO>> foundId =
                    applicationController.getApplicationById(1L);
            ResponseEntity<ApiResponse<MerchantApplicationDTO>> foundNo =
                    applicationController.getApplicationByNo("NO1");

            // Assert
            assertThat(missingId.getBody().getMessage()).isEqualTo("申请不存在");
            assertThat(missingNo.getBody().getMessage()).isEqualTo("申请不存在");
            assertThat(foundId.getBody().getData().getMerchantTypeLabel()).isEqualTo("企业");
            assertThat(foundNo.getBody().getData().getStatusLabel()).isEqualTo("已通过");
        }

        @Test
        @DisplayName("更新仅允许待审核状态并映射更新结果")
        void updateApplicationChecksStatus() {
            // Arrange
            MerchantApplicationRequest request = new MerchantApplicationRequest();
            MerchantApplication approved = new MerchantApplication();
            approved.setStatus("approved");
            MerchantApplication pending = new MerchantApplication();
            pending.setStatus("pending");
            MerchantApplication updated = new MerchantApplication();
            updated.setStatus("pending");
            updated.setMerchantType("other");
            when(merchantApplicationService.getApplicationById(1L)).thenReturn(approved);
            when(merchantApplicationService.getApplicationById(2L)).thenReturn(pending);
            when(merchantApplicationService.updateApplication(request)).thenReturn(updated);

            // Act
            ResponseEntity<ApiResponse<MerchantApplicationDTO>> rejected =
                    applicationController.updateApplication(1L, request);
            ResponseEntity<ApiResponse<MerchantApplicationDTO>> succeeded =
                    applicationController.updateApplication(2L, request);

            // Assert
            assertThat(rejected.getBody().getMessage()).isEqualTo("已审核的申请不允许修改");
            assertThat(succeeded.getBody().getMessage()).isEqualTo("更新成功");
            assertThat(succeeded.getBody().getData().getMerchantTypeLabel()).isEqualTo("其他");
            verify(merchantApplicationService, org.mockito.Mockito.times(1)).updateApplication(request);
        }

        @Test
        @DisplayName("撤回成功返回成功信封，服务非法参数转业务错误")
        void withdrawApplicationHandlesSuccessAndIllegalArgument() {
            // Arrange
            org.mockito.Mockito.lenient().doThrow(new IllegalArgumentException("已审核不可撤回"))
                    .when(merchantApplicationService).withdrawApplication(2L, "原因");

            // Act
            ResponseEntity<ApiResponse<Void>> ok = applicationController.withdrawApplication(1L, "不办了");
            ResponseEntity<ApiResponse<Void>> fail = applicationController.withdrawApplication(2L, "原因");

            // Assert
            assertThat(ok.getBody().getMessage()).isEqualTo("撤回成功");
            assertThat(ok.getBody().getData()).isNull();
            assertThat(fail.getBody().getCode()).isEqualTo(500);
            assertThat(fail.getBody().getMessage()).isEqualTo("已审核不可撤回");
        }

        @Test
        @DisplayName("申请列表与我的申请分页返回 records/total/pages/current/size")
        void listAndMyApplicationsReturnPagedMap() {
            // Arrange
            MerchantApplication application = new MerchantApplication();
            application.setMerchantType("enterprise");
            application.setStatus("pending");
            Page<MerchantApplication> page = new Page<>(1, 10);
            page.setRecords(List.of(application));
            page.setTotal(1L);
            when(merchantApplicationService.searchApplications(anyMap(), eq(1), eq(10))).thenReturn(page);

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> list =
                    applicationController.getApplicationList(Map.of("status", "pending"), 1, 10);
            ResponseEntity<ApiResponse<Map<String, Object>>> mine =
                    applicationController.getMyApplications(1, 10);

            // Assert
            Map<String, Object> listData = list.getBody().getData();
            assertThat((List<?>) listData.get("records")).hasSize(1);
            assertThat(listData.get("total")).isEqualTo(1L);
            assertThat(listData.get("pages")).isEqualTo(1L);
            assertThat(listData.get("current")).isEqualTo(1L);
            assertThat(listData.get("size")).isEqualTo(10L);
            assertThat(mine.getBody().getData().get("total")).isEqualTo(1L);
            ArgumentCaptor<Map<String, Object>> captor = ArgumentCaptor.forClass(Map.class);
            verify(merchantApplicationService, org.mockito.Mockito.times(2))
                    .searchApplications(captor.capture(), eq(1), eq(10));
            assertThat(captor.getAllValues().get(1)).containsEntry("userId", 1L);
        }

        @Test
        @DisplayName("审核成功与异常转为业务错误，并保留 ADMIN 权限注解")
        void reviewAndBatchReview() throws Exception {
            // Arrange
            MerchantApplicationReviewRequest request = new MerchantApplicationReviewRequest();
            request.setStatus("approved");
            org.mockito.Mockito.doThrow(new IllegalArgumentException("状态非法"))
                    .when(merchantApplicationService).reviewApplication(2L, "approved", null, 1L);
            when(merchantApplicationService.batchReviewApplications(List.of(1L, 2L), "approved", null, 1L))
                    .thenReturn(2);

            // Act
            ResponseEntity<ApiResponse<Void>> reviewed =
                    applicationController.reviewApplication(2L, request);
            ResponseEntity<ApiResponse<Void>> emptyIds = applicationController.batchReviewApplications(
                    Map.of("ids", List.of(), "status", "approved"));
            ResponseEntity<ApiResponse<Void>> badStatus = applicationController.batchReviewApplications(
                    Map.of("ids", List.of(1L), "status", "bad"));
            ResponseEntity<ApiResponse<Void>> rejectNoReason = applicationController.batchReviewApplications(
                    Map.of("ids", List.of(1L), "status", "rejected"));
            ResponseEntity<ApiResponse<Void>> batch = applicationController.batchReviewApplications(
                    Map.of("ids", List.of(1L, 2L), "status", "approved"));

            // Assert
            assertThat(reviewed.getBody().getCode()).isEqualTo(500);
            assertThat(reviewed.getBody().getMessage()).isEqualTo("状态非法");
            assertThat(emptyIds.getBody().getMessage()).isEqualTo("申请 ID 列表不能为空");
            assertThat(badStatus.getBody().getMessage()).isEqualTo("审核状态必须是 approved 或 rejected");
            assertThat(rejectNoReason.getBody().getMessage()).isEqualTo("审核拒绝时必须填写拒绝原因");
            assertThat(batch.getBody().getMessage()).isEqualTo("成功审核 2 条申请");
            assertThat(batch.getBody().getData()).isNull();

            PreAuthorize reviewAuth = MerchantApplicationController.class
                    .getMethod("reviewApplication", Long.class, MerchantApplicationReviewRequest.class)
                    .getAnnotation(PreAuthorize.class);
            PreAuthorize batchAuth = MerchantApplicationController.class
                    .getMethod("batchReviewApplications", Map.class)
                    .getAnnotation(PreAuthorize.class);
            PreAuthorize statsAuth = MerchantApplicationController.class
                    .getMethod("getApplicationStatistics")
                    .getAnnotation(PreAuthorize.class);
            assertThat(reviewAuth.value()).isEqualTo("hasRole('ADMIN')");
            assertThat(batchAuth.value()).isEqualTo("hasRole('ADMIN')");
            assertThat(statsAuth.value()).isEqualTo("hasRole('ADMIN')");
        }

        @Test
        @DisplayName("申请统计返回各状态数量")
        void statisticsReturnsCounts() {
            // Arrange
            when(merchantApplicationService.countApplicationsByStatus())
                    .thenReturn(Map.of("pending", 2L, "approved", 1L));

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response =
                    applicationController.getApplicationStatistics();

            // Assert
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getData())
                    .containsEntry("pending", 2L)
                    .containsEntry("approved", 1L);
        }
    }

    @Nested
    @DisplayName("MerchantCreditController 商户信用")
    class CreditControllerTests {

        @Test
        @DisplayName("信用详情与评分详情返回 data，服务返回 null 时 Map.of 抛空指针")
        void creditDetailAndScore() {
            // Arrange
            MerchantCreditDTO dto = new MerchantCreditDTO();
            dto.setMerchantId(1L);
            when(merchantCreditService.getCreditByMerchantId(1L)).thenReturn(dto);
            when(merchantCreditService.getCreditByMerchantId(999L)).thenReturn(null);
            when(merchantCreditService.getCreditScoreDetail(1L)).thenReturn(dto);
            when(merchantCreditService.getCreditScoreDetail(999L)).thenReturn(null);

            // Act
            Map<String, Object> detail = creditController.getCreditByMerchantId(1L);
            Map<String, Object> score = creditController.getCreditScoreDetail(1L);

            // Assert
            assertThat(detail).containsEntry("code", 200).containsEntry("message", "success")
                    .containsEntry("data", dto);
            assertThat(score).containsEntry("code", 200).containsEntry("data", dto);
            assertThatThrownBy(() -> creditController.getCreditByMerchantId(999L))
                    .isInstanceOf(NullPointerException.class);
            assertThatThrownBy(() -> creditController.getCreditScoreDetail(999L))
                    .isInstanceOf(NullPointerException.class);
        }

        @Test
        @DisplayName("手动调整以路径 ID 覆盖商户 ID 并返回成功，空结果抛空指针")
        void adjustCreditSetsMerchantId() {
            // Arrange
            CreditAdjustRequest request = new CreditAdjustRequest();
            request.setMerchantId(5L);
            request.setAdjustScore(10);
            MerchantCreditDTO dto = new MerchantCreditDTO();
            when(merchantCreditService.adjustCredit(request)).thenReturn(dto);
            CreditAdjustRequest nullRequest = new CreditAdjustRequest();
            when(merchantCreditService.adjustCredit(nullRequest)).thenReturn(null);

            // Act
            Map<String, Object> result = creditController.adjustCredit(9L, request);

            // Assert
            assertThat(request.getMerchantId()).isEqualTo(9L);
            assertThat(result).containsEntry("code", 200).containsEntry("message", "信用调整成功")
                    .containsEntry("data", dto);
            assertThatThrownBy(() -> creditController.adjustCredit(9L, nullRequest))
                    .isInstanceOf(NullPointerException.class);
        }

        @Test
        @DisplayName("信用列表、统计与日志返回旧式 Map，统计 null 抛空指针")
        void creditListStatisticsAndLogs() {
            // Arrange
            MerchantCreditDTO dto = new MerchantCreditDTO();
            CreditScoreLogDTO log = new CreditScoreLogDTO();
            when(merchantCreditService.getCreditList("name", "A", 1, 10)).thenReturn(List.of(dto));
            when(merchantCreditService.getCreditStatistics()).thenReturn(Map.of("total", 1));
            when(merchantCreditService.getCreditLogs(1L)).thenReturn(List.of(log));

            // Act
            Map<String, Object> list = creditController.getCreditList("name", "A", 1, 10);
            Map<String, Object> stats = creditController.getCreditStatistics();
            Map<String, Object> logs = creditController.getCreditLogs(1L);

            // Assert
            assertThat(list).containsEntry("code", 200).containsEntry("message", "success");
            assertThat((List<Object>) list.get("data")).containsExactly(dto);
            assertThat(stats.get("data")).isEqualTo(Map.of("total", 1));
            assertThat((List<Object>) logs.get("data")).containsExactly(log);
            when(merchantCreditService.getCreditStatistics()).thenReturn(null);
            assertThatThrownBy(() -> creditController.getCreditStatistics())
                    .isInstanceOf(NullPointerException.class);
        }
    }

    @Nested
    @DisplayName("MerchantTierController 商户分层")
    class TierControllerTests {

        @Test
        @DisplayName("分层详情与权益返回数据，详情 null 时 Map.of 抛空指针")
        void tierDetailAndBenefits() {
            // Arrange
            MerchantTierDTO dto = new MerchantTierDTO();
            TierBenefitsDTO benefit = new TierBenefitsDTO();
            when(merchantTierService.getTierByMerchantId(1L)).thenReturn(dto);
            when(merchantTierService.getTierByMerchantId(999L)).thenReturn(null);
            when(merchantTierService.getTierBenefits("S")).thenReturn(List.of(benefit));

            // Act
            Map<String, Object> detail = tierController.getTierByMerchantId(1L);
            Map<String, Object> benefits = tierController.getTierBenefits("S");

            // Assert
            assertThat(detail).containsEntry("code", 200).containsEntry("message", "success")
                    .containsEntry("data", dto);
            assertThat((List<Object>) benefits.get("data")).containsExactly(benefit);
            assertThatThrownBy(() -> tierController.getTierByMerchantId(999L))
                    .isInstanceOf(NullPointerException.class);
        }

        @Test
        @DisplayName("分层调整以路径 ID 覆盖商户 ID 并返回成功，空结果抛空指针")
        void adjustTierSetsMerchantId() {
            // Arrange
            TierAdjustRequest request = new TierAdjustRequest();
            request.setMerchantId(5L);
            request.setTargetTier("GOLD");
            MerchantTierDTO dto = new MerchantTierDTO();
            when(merchantTierService.adjustTier(request)).thenReturn(dto);
            TierAdjustRequest nullRequest = new TierAdjustRequest();
            when(merchantTierService.adjustTier(nullRequest)).thenReturn(null);

            // Act
            Map<String, Object> result = tierController.adjustTier(9L, request);

            // Assert
            assertThat(request.getMerchantId()).isEqualTo(9L);
            assertThat(result).containsEntry("code", 200).containsEntry("message", "分层调整成功")
                    .containsEntry("data", dto);
            assertThatThrownBy(() -> tierController.adjustTier(9L, nullRequest))
                    .isInstanceOf(NullPointerException.class);
        }

        @Test
        @DisplayName("分层列表、统计与日志返回旧式 Map，统计 null 抛空指针")
        void tierListStatisticsAndLogs() {
            // Arrange
            TierStatisticsDTO statistics = new TierStatisticsDTO();
            TierChangeLogDTO log = new TierChangeLogDTO();
            when(merchantTierService.getTierList("S", 1, 10)).thenReturn(Map.of("total", 0));
            when(merchantTierService.getTierStatistics()).thenReturn(statistics);
            when(merchantTierService.getTierChangeLogs(1L)).thenReturn(List.of(log));

            // Act
            Map<String, Object> list = tierController.getTierList("S", 1, 10);
            Map<String, Object> stats = tierController.getTierStatistics();
            Map<String, Object> logs = tierController.getTierChangeLogs(1L);

            // Assert
            assertThat(list).containsEntry("code", 200).containsEntry("message", "success");
            assertThat(list.get("data")).isEqualTo(Map.of("total", 0));
            assertThat(stats.get("data")).isSameAs(statistics);
            assertThat((List<Object>) logs.get("data")).containsExactly(log);
            when(merchantTierService.getTierStatistics()).thenReturn(null);
            assertThatThrownBy(() -> tierController.getTierStatistics())
                    .isInstanceOf(NullPointerException.class);
        }
    }

    @Nested
    @DisplayName("MerchantKYCController KYC 认证")
    class KYCControllerTests {

        @Test
        @DisplayName("OCR 与人脸识别透传服务结果")
        void ocrAndFaceRecognitionDelegate() {
            // Arrange
            IDCardOCRRequest ocrRequest = new IDCardOCRRequest();
            FaceRecognitionRequest faceRequest = new FaceRecognitionRequest();
            Map<String, String> ocr = Map.of("name", "张三");
            Map<String, Object> face = Map.of("passed", true);
            when(merchantKYCService.idCardOCR(ocrRequest)).thenReturn(ocr);
            when(merchantKYCService.faceRecognition(faceRequest)).thenReturn(face);

            // Act
            ResponseEntity<ApiResponse<Map<String, String>>> ocrResponse =
                    kycController.idCardOCR(ocrRequest);
            ResponseEntity<ApiResponse<Map<String, Object>>> faceResponse =
                    kycController.faceRecognition(faceRequest);

            // Assert
            assertThat(ocrResponse.getBody().getCode()).isEqualTo(200);
            assertThat(ocrResponse.getBody().getMessage()).isEqualTo("success");
            assertThat(ocrResponse.getBody().getData()).isEqualTo(ocr);
            assertThat(faceResponse.getBody().getData()).isEqualTo(face);
        }

        @Test
        @DisplayName("提交 KYC、审核 KYC 与查询列表返回固定消息并透传数据")
        void submitReviewAndQueryDelegate() {
            // Arrange
            MerchantKYCRequest submitRequest = new MerchantKYCRequest();
            MerchantKYC kyc = new MerchantKYC();
            kyc.setId(3);
            when(merchantKYCService.submitKYC(submitRequest)).thenReturn(kyc);

            KYCReviewRequest reviewRequest = new KYCReviewRequest();
            reviewRequest.setStatus("approved");
            MerchantKYCDTO dto = new MerchantKYCDTO();
            dto.setId(3);
            when(merchantKYCService.reviewKYC(3, reviewRequest)).thenReturn(dto);

            MerchantKYCDTO dto2 = new MerchantKYCDTO();
            when(merchantKYCService.getKYCById(3)).thenReturn(dto2);
            List<MerchantKYCDTO> list = List.of(dto2);
            when(merchantKYCService.getKYCByMerchantId(7)).thenReturn(list);
            Page<MerchantKYCDTO> page = new Page<>(1, 10);
            page.setRecords(list);
            when(merchantKYCService.getKYCList(1, 10, "pending", "legal")).thenReturn(page);

            // Act
            ResponseEntity<ApiResponse<MerchantKYC>> submitted = kycController.submitKYC(submitRequest);
            ResponseEntity<ApiResponse<MerchantKYCDTO>> reviewed = kycController.reviewKYC(3, reviewRequest);
            ResponseEntity<ApiResponse<MerchantKYCDTO>> detail = kycController.getKYCById(3);
            ResponseEntity<ApiResponse<List<MerchantKYCDTO>>> byMerchant =
                    kycController.getKYCByMerchantId(7);
            ResponseEntity<ApiResponse<Page<MerchantKYCDTO>>> paged =
                    kycController.getKYCList(1, 10, "pending", "legal");

            // Assert
            assertThat(submitted.getBody().getMessage()).isEqualTo("KYC 认证申请已提交");
            assertThat(submitted.getBody().getData()).isSameAs(kyc);
            assertThat(reviewed.getBody().getMessage()).isEqualTo("审核完成");
            assertThat(reviewed.getBody().getData()).isSameAs(dto);
            assertThat(detail.getBody().getData()).isSameAs(dto2);
            assertThat(byMerchant.getBody().getData()).isEqualTo(list);
            assertThat(paged.getBody().getData()).isSameAs(page);
        }

        @Test
        @DisplayName("查询不存在 KYC 时服务异常直接向上抛出")
        void getKYCByIdPropagatesNotFoundException() {
            // Arrange
            when(merchantKYCService.getKYCById(999)).thenThrow(new RuntimeException("KYC 认证记录不存在"));

            // Act & Assert
            assertThatThrownBy(() -> kycController.getKYCById(999))
                    .isInstanceOf(RuntimeException.class)
                    .hasMessage("KYC 认证记录不存在");
        }
    }

    @Nested
    @DisplayName("MerchantQualificationController 资质管理")
    class QualificationControllerTests {

        @Test
        @DisplayName("上传返回服务结果，OCR 字符串因重载落入 message 且 data 为 null")
        void uploadAndOcrDelegate() {
            // Arrange
            MerchantQualificationDTO dto = new MerchantQualificationDTO();
            when(merchantQualificationService.uploadQualification(1L, "file.jpg", "BUSINESS_LICENSE"))
                    .thenReturn(dto);
            when(merchantQualificationService.ocrRecognition(5L)).thenReturn("OCR 文本");

            // Act
            ApiResponse<MerchantQualificationDTO> uploaded =
                    qualificationController.uploadQualification(1L, "file.jpg", "BUSINESS_LICENSE");
            ApiResponse<String> ocr = qualificationController.ocrRecognition(5L);

            // Assert
            assertThat(uploaded.getCode()).isEqualTo(200);
            assertThat(uploaded.getData()).isSameAs(dto);
            assertThat(ocr.getCode()).isEqualTo(200);
            assertThat(ocr.getMessage()).isEqualTo("OCR 文本");
            assertThat(ocr.getData()).isNull();
        }

        @Test
        @DisplayName("提交、查询、审核与列表接口透传并返回成功信封")
        void submitQueryReviewBounds() {
            // Arrange
            MerchantQualificationRequest submitRequest = new MerchantQualificationRequest();
            MerchantQualificationDTO created = new MerchantQualificationDTO();
            when(merchantQualificationService.submitQualification(submitRequest)).thenReturn(created);
            MerchantQualificationDTO found = new MerchantQualificationDTO();
            when(merchantQualificationService.getQualificationById(1L)).thenReturn(found);
            when(merchantQualificationService.getQualificationById(2L)).thenReturn(null);

            QualificationReviewRequest reviewRequest = new QualificationReviewRequest();
            MerchantQualificationDTO reviewedDto = new MerchantQualificationDTO();
            when(merchantQualificationService.reviewQualification(reviewRequest)).thenReturn(reviewedDto);

            List<MerchantQualificationDTO> list = List.of(found);
            when(merchantQualificationService.getQualificationList(1L, "approved")).thenReturn(list);
            when(merchantQualificationService.getExpiringQualifications(15)).thenReturn(list);

            // Act
            ApiResponse<MerchantQualificationDTO> submitted =
                    qualificationController.submitQualification(submitRequest);
            ApiResponse<MerchantQualificationDTO> detail = qualificationController.getQualification(1L);
            ApiResponse<MerchantQualificationDTO> empty = qualificationController.getQualification(2L);
            ApiResponse<MerchantQualificationDTO> reviewed =
                    qualificationController.reviewQualification(9L, reviewRequest);
            ApiResponse<List<MerchantQualificationDTO>> listed =
                    qualificationController.getQualificationList(1L, "approved");
            ApiResponse<List<MerchantQualificationDTO>> expiring =
                    qualificationController.getExpiringQualifications(15);

            // Assert
            assertThat(submitted.getData()).isSameAs(created);
            assertThat(detail.getData()).isSameAs(found);
            assertThat(empty.getCode()).isEqualTo(200);
            assertThat(empty.getMessage()).isEqualTo("success");
            assertThat(empty.getData()).isNull();
            assertThat(reviewRequest.getId()).isEqualTo(9L);
            assertThat(reviewed.getData()).isSameAs(reviewedDto);
            assertThat(listed.getData()).isEqualTo(list);
            assertThat(expiring.getData()).isEqualTo(list);
            verify(merchantQualificationService).reviewQualification(reviewRequest);
        }
    }
}
