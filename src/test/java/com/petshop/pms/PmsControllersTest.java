package com.petshop.pms;

import com.petshop.controller.api.PmsAnalysisController;
import com.petshop.controller.api.pms.PmsDashboardController;
import com.petshop.controller.api.pms.PmsServiceCategoryController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.PmsAnalysisOverviewDTO;
import com.petshop.dto.pms.ServiceCategoryDTO;
import com.petshop.entity.Merchant;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.MerchantMapper;
import com.petshop.service.pms.PmsAnalysisService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("pms 模块控制器单元测试")
class PmsControllersTest {

    @Mock private PmsAnalysisService pmsAnalysisService;
    @Mock private MerchantMapper merchantMapper;

    private PmsDashboardController dashboardController;
    private PmsServiceCategoryController categoryController;
    private PmsAnalysisController analysisController;

    @BeforeEach
    void setUp() {
        dashboardController = new PmsDashboardController();
        categoryController = new PmsServiceCategoryController();
        analysisController = new PmsAnalysisController();
        ReflectionTestUtils.setField(analysisController, "pmsAnalysisService", pmsAnalysisService);
        ReflectionTestUtils.setField(analysisController, "merchantMapper", merchantMapper);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Nested
    @DisplayName("PmsDashboardController")
    class DashboardTests {
        @Test
        @DisplayName("首页统计返回成功")
        void statsSuccess() {
            ApiResponse<?> response = dashboardController.getDashboardStats(null);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isNotNull();
        }

        @Test
        @DisplayName("服务项目趋势返回空列表")
        void trendEmpty() {
            ApiResponse<?> response = dashboardController.getServiceItemTrend(7);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isEqualTo(List.of());
        }
    }

    @Nested
    @DisplayName("PmsServiceCategoryController")
    class CategoryTests {
        @Test
        @DisplayName("分类列表返回空列表")
        void listEmpty() {
            ApiResponse<List<ServiceCategoryDTO>> response = categoryController.getCategoryList(null, null);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isEqualTo(List.of());
        }
    }

    @Nested
    @DisplayName("PmsAnalysisController")
    class AnalysisTests {
        @Test
        @DisplayName("未认证时抛出未授权异常")
        void unauth() {
            assertThatThrownBy(() -> analysisController.getOverview(null, null))
                    .isInstanceOf(UnauthorizedException.class);
        }

        @Test
        @DisplayName("认证后委托服务并返回概览")
        void overviewDelegate() {
            UserDetails userDetails = User.withUsername("13912340001").password("x").authorities("ROLE_MERCHANT").build();
            SecurityContextHolder.getContext().setAuthentication(
                    new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));

            Merchant merchant = new Merchant();
            merchant.setId(1);
            merchant.setPhone("13912340001");
            when(merchantMapper.selectOne(any())).thenReturn(merchant);

            PmsAnalysisOverviewDTO dto = new PmsAnalysisOverviewDTO();
            dto.setTotalServices(3);
            when(pmsAnalysisService.getOverview(1, LocalDate.now().minusDays(30), LocalDate.now())).thenReturn(dto);

            org.springframework.http.ResponseEntity<ApiResponse<PmsAnalysisOverviewDTO>> response = analysisController.getOverview(null, null);
            assertThat(response.getStatusCode().is2xxSuccessful()).isTrue();
            assertThat(response.getBody().getData().getTotalServices()).isEqualTo(3);
        }
    }
}
