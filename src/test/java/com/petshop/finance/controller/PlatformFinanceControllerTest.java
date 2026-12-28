package com.petshop.finance.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.finance.dto.InsuranceClaimDTO;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.entity.MerchantLoanProduct;
import com.petshop.finance.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("PlatformFinanceController 单元测试")
class PlatformFinanceControllerTest {

    @Mock
    private InsurancePolicyService insurancePolicyService;

    @Mock
    private InsuranceProductService insuranceProductService;

    @Mock
    private InsuranceClaimService insuranceClaimService;

    @Mock
    private InstallmentOrderService installmentOrderService;

    @Mock
    private InstallmentPlanService installmentPlanService;

    @Mock
    private MerchantLoanApplicationService merchantLoanApplicationService;

    @Mock
    private MerchantLoanProductService merchantLoanProductService;

    @Mock
    private MerchantLoanService merchantLoanService;

    @Mock
    private CreditAssessmentService creditAssessmentService;

    @Mock
    private CollectionRecordService collectionRecordService;

    private PlatformFinanceController controller;

    @BeforeEach
    void setUp() {
        controller = new PlatformFinanceController();
        ReflectionTestUtils.setField(controller, "insurancePolicyService", insurancePolicyService);
        ReflectionTestUtils.setField(controller, "insuranceProductService", insuranceProductService);
        ReflectionTestUtils.setField(controller, "insuranceClaimService", insuranceClaimService);
        ReflectionTestUtils.setField(controller, "installmentOrderService", installmentOrderService);
        ReflectionTestUtils.setField(controller, "installmentPlanService", installmentPlanService);
        ReflectionTestUtils.setField(controller, "merchantLoanApplicationService", merchantLoanApplicationService);
        ReflectionTestUtils.setField(controller, "merchantLoanProductService", merchantLoanProductService);
        ReflectionTestUtils.setField(controller, "merchantLoanService", merchantLoanService);
        ReflectionTestUtils.setField(controller, "creditAssessmentService", creditAssessmentService);
        ReflectionTestUtils.setField(controller, "collectionRecordService", collectionRecordService);
    }

    @Nested
    @DisplayName("统计与概览查询")
    class QueryStatsTests {

        @Test
        @DisplayName("金融概览汇总保险、分期、贷款与风险指标")
        void overviewAggregatesServiceCounts() {
            // Arrange
            when(insurancePolicyService.countByStatus("active")).thenReturn(2L);
            when(insuranceClaimService.countByStatus("pending")).thenReturn(1L);
            when(installmentOrderService.countByUserIdAndStatus(null, "active")).thenReturn(4);
            when(installmentOrderService.countByUserIdAndStatus(null, "overdue")).thenReturn(1);
            when(merchantLoanApplicationService.countByStatus("disbursed")).thenReturn(0L);
            when(creditAssessmentService.getCreditStatistics()).thenReturn(Map.of("avgScore", 650));
            when(creditAssessmentService.countByRiskLevel("high")).thenReturn(1);
            when(creditAssessmentService.countByRiskLevel("very_high")).thenReturn(0);

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.getFinanceOverview();

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            Map<String, Object> data = response.getBody().getData();
            assertThat(((Map<?, ?>) data.get("insurance")).get("totalPolicies")).isEqualTo(2L);
            assertThat(((Map<?, ?>) data.get("insurance")).get("pendingClaims")).isEqualTo(1L);
            assertThat(((Map<?, ?>) data.get("installment")).get("overdueRate")).isEqualTo(25.0);
            assertThat(((Map<?, ?>) data.get("risk")).get("avgCreditScore")).isEqualTo(650);
            assertThat(((Map<?, ?>) data.get("risk")).get("highRiskCount")).isEqualTo(1);
        }

        @Test
        @DisplayName("保险统计返回 4 个类型、4 个状态与 12 个月趋势")
        void insuranceStatsHasFixedDimensions() {
            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.getInsuranceStats();

            // Assert
            assertThat(response.getBody().getCode()).isEqualTo(200);
            Map<String, Object> data = response.getBody().getData();
            assertThat((List<?>) data.get("byType")).hasSize(4);
            assertThat((List<?>) data.get("byStatus")).hasSize(4);
            assertThat((List<?>) data.get("monthlyTrend")).hasSize(12);
        }

        @Test
        @DisplayName("贷款统计按产品展开并返回状态统计与趋势")
        void merchantLoanStatsBuildsProductRows() {
            // Arrange
            MerchantLoanProduct product = new MerchantLoanProduct();
            product.setId(1);
            product.setName("经营贷");
            when(merchantLoanProductService.findAll()).thenReturn(List.of(product));

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.getMerchantLoanStats();

            // Assert
            Map<String, Object> data = response.getBody().getData();
            List<?> byProduct = (List<?>) data.get("byProduct");
            assertThat(byProduct).hasSize(1);
            assertThat(((Map<?, ?>) byProduct.get(0)).get("productName")).isEqualTo("经营贷");
            assertThat((List<?>) data.get("byStatus")).hasSize(5);
            assertThat((List<?>) data.get("monthlyTrend")).hasSize(12);
        }

        @Test
        @DisplayName("风控统计返回 10 个信用等级、4 个风险等级与催收状态计数")
        void riskStatsHasFixedDimensions() {
            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.getRiskStats();

            // Assert
            Map<String, Object> data = response.getBody().getData();
            assertThat((List<?>) data.get("byCreditLevel")).hasSize(10);
            assertThat((List<?>) data.get("byRiskLevel")).hasSize(4);
            assertThat(((Map<String, Object>) data.get("collection")).keySet())
                    .containsExactlyInAnyOrder("pending", "inProgress", "completed");
        }

        @Test
        @DisplayName("保险产品分页查询将 page=0 转为服务层第 1 页")
        void insuranceProductsConvertsPageNumber() {
            // Arrange
            InsuranceProduct product = new InsuranceProduct();
            product.setId(1);
            Page<InsuranceProduct> page = new Page<>(1, 10);
            page.setRecords(List.of(product));
            when(insuranceProductService.searchProducts(null, null, null, null, 1, 10)).thenReturn(page);

            // Act
            ResponseEntity<ApiResponse<Page<InsuranceProduct>>> response =
                    controller.getInsuranceProducts(null, null, null, 0, 10);

            // Assert
            assertThat(response.getBody().getData().getRecords()).hasSize(1);
            verify(insuranceProductService).searchProducts(null, null, null, null, 1, 10);
        }

        @Test
        @DisplayName("理赔分页查询委托服务并返回空页")
        void claimsReturnsServicePage() {
            // Arrange
            InsuranceClaimDTO claim = new InsuranceClaimDTO();
            claim.setId(3);
            when(insuranceClaimService.findAll(any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(claim)));

            // Act
            ResponseEntity<ApiResponse<org.springframework.data.domain.Page<InsuranceClaimDTO>>> response =
                    controller.getClaims(null, 0, 10);

            // Assert
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getData().getContent()).hasSize(1);
            assertThat(response.getBody().getData().getContent().get(0).getId()).isEqualTo(3);
        }
    }

    @Nested
    @DisplayName("状态更新与审核")
    class WriteTests {

        @Test
        @DisplayName("保险产品状态 active 调用启用服务并返回成功消息")
        void updateInsuranceProductStatusActive() {
            // Arrange
            InsuranceProduct product = new InsuranceProduct();
            product.setId(1);
            when(insuranceProductService.enableProduct(1)).thenReturn(product);

            // Act
            ResponseEntity<ApiResponse<InsuranceProduct>> response =
                    controller.updateInsuranceProductStatus(1, "active");

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody().getMessage()).isEqualTo("保险产品状态更新成功");
            assertThat(response.getBody().getData().getId()).isEqualTo(1);
        }

        @Test
        @DisplayName("保险产品非法状态返回 HTTP 400 与业务码 400")
        void updateInsuranceProductStatusInvalid() {
            // Act
            ResponseEntity<ApiResponse<InsuranceProduct>> response =
                    controller.updateInsuranceProductStatus(1, "bogus");

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(400);
            assertThat(response.getBody().getCode()).isEqualTo(400);
            assertThat(response.getBody().getMessage()).isEqualTo("无效的状态值");
        }

        @Test
        @DisplayName("保险产品不存在时返回 HTTP 404 与业务码 404")
        void updateInsuranceProductStatusNotFound() {
            // Arrange
            when(insuranceProductService.enableProduct(2)).thenThrow(new RuntimeException("产品不存在"));

            // Act
            ResponseEntity<ApiResponse<InsuranceProduct>> response =
                    controller.updateInsuranceProductStatus(2, "active");

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(404);
            assertThat(response.getBody().getCode()).isEqualTo(404);
            assertThat(response.getBody().getMessage()).isEqualTo("产品不存在");
        }

        @Test
        @DisplayName("批准理赔透传参数并返回成功消息")
        void approveClaimDelegatesAndReturnsSuccess() {
            // Arrange
            InsuranceClaimDTO claim = new InsuranceClaimDTO();
            claim.setId(3);
            when(insuranceClaimService.approveClaim(eq(1), eq(9), eq("同意"), eq(new BigDecimal("100.00"))))
                    .thenReturn(claim);

            // Act
            ResponseEntity<ApiResponse<InsuranceClaimDTO>> response =
                    controller.approveClaim(1, 9, "同意", new BigDecimal("100.00"));

            // Assert
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getMessage()).isEqualTo("理赔申请已批准");
            assertThat(response.getBody().getData().getId()).isEqualTo(3);
            verify(insuranceClaimService).approveClaim(1, 9, "同意", new BigDecimal("100.00"));
        }
    }
}
