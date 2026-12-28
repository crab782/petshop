package com.petshop.openapi;

import com.petshop.controller.api.AdminApiApplicationController;
import com.petshop.controller.api.AdminApiPermissionController;
import com.petshop.controller.api.AdminSdkVersionController;
import com.petshop.controller.api.AdminWebhookEventController;
import com.petshop.controller.api.ApiApplicationController;
import com.petshop.controller.api.ApiKeyController;
import com.petshop.controller.api.DeveloperApiKeyController;
import com.petshop.controller.api.DeveloperApiStatsController;
import com.petshop.controller.api.DeveloperApplicationController;
import com.petshop.controller.api.DeveloperSdkController;
import com.petshop.controller.api.DeveloperWebhookSubscriptionController;
import com.petshop.controller.api.PublicApiController;
import com.petshop.controller.api.SdkVersionController;
import com.petshop.controller.api.WebhookController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.SdkVersionDTO;
import com.petshop.dto.SdkVersionRequest;
import com.petshop.dto.api.ApiApplicationDTO;
import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.dto.api.ApiKeyDTO;
import com.petshop.dto.api.ApiStatsDTO;
import com.petshop.dto.api.WebhookSubscriptionCreateDTO;
import com.petshop.dto.api.WebhookSubscriptionDTO;
import com.petshop.entity.api.ApiApplication;
import com.petshop.entity.api.ApiKey;
import com.petshop.entity.api.ApiPermission;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.entity.api.WebhookSubscription;
import com.petshop.service.SdkVersionService;
import com.petshop.service.api.ApiApplicationService;
import com.petshop.service.api.ApiGatewayService;
import com.petshop.service.api.ApiKeyService;
import com.petshop.service.api.ApiPermissionService;
import com.petshop.service.api.WebhookEventService;
import com.petshop.service.api.WebhookSubscriptionService;
import com.petshop.service.AdminCategoryService;
import com.petshop.service.PetServiceService;
import com.petshop.service.MerchantService;
import com.petshop.service.ProductService;
import com.petshop.service.PetTypeService;
import com.petshop.service.TradeModeService;
import com.petshop.service.DeliveryMethodService;
import com.petshop.dto.CategoryDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("open-api 模块控制器单元测试")
class OpenApiControllersTest {

    @Mock private ApiApplicationService apiApplicationService;
    @Mock private ApiPermissionService apiPermissionService;
    @Mock private com.petshop.service.api.SdkVersionService apiSdkVersionService;
    @Mock private com.petshop.service.api.WebhookEventService adminWebhookEventService;
    @Mock private com.petshop.service.WebhookEventService webhookEventService;
    @Mock private ApiKeyService apiKeyService;
    @Mock private ApiGatewayService apiGatewayService;
    @Mock private com.petshop.service.SdkVersionService sdkVersionService;
    @Mock private com.petshop.service.api.WebhookSubscriptionService webhookSubscriptionService;
    @Mock private com.petshop.service.WebhookSubscriptionService webSubscriptionService;
    @Mock private AdminCategoryService adminCategoryService;
    @Mock private PetServiceService petServiceService;
    @Mock private MerchantService merchantService;
    @Mock private ProductService productService;
    @Mock private PetTypeService petTypeService;
    @Mock private TradeModeService tradeModeService;
    @Mock private DeliveryMethodService deliveryMethodService;

    private AdminApiApplicationController adminApiController;
    private ApiApplicationController apiApplicationController;
    private AdminApiPermissionController adminPermissionController;
    private AdminSdkVersionController adminSdkController;
    private AdminWebhookEventController adminWebhookController;
    private ApiKeyController apiKeyController;
    private DeveloperApplicationController developerApplicationController;
    private DeveloperApiKeyController developerApiKeyController;
    private DeveloperApiStatsController developerStatsController;
    private DeveloperSdkController developerSdkController;
    private DeveloperWebhookSubscriptionController developerWebhookController;
    private SdkVersionController sdkVersionController;
    private WebhookController webhookController;
    private PublicApiController publicApiController;

    @BeforeEach
    void setUp() {
        adminApiController = new AdminApiApplicationController(apiApplicationService);
        apiApplicationController = new ApiApplicationController();
        ReflectionTestUtils.setField(apiApplicationController, "apiApplicationService", apiApplicationService);
        adminPermissionController = new AdminApiPermissionController(apiPermissionService);
        adminSdkController = new AdminSdkVersionController(apiSdkVersionService);
        adminWebhookController = new AdminWebhookEventController(adminWebhookEventService);
        apiKeyController = new ApiKeyController();
        ReflectionTestUtils.setField(apiKeyController, "apiKeyService", apiKeyService);
        developerApplicationController = new DeveloperApplicationController(apiApplicationService);
        developerApiKeyController = new DeveloperApiKeyController(apiKeyService);
        developerStatsController = new DeveloperApiStatsController(apiGatewayService);
        developerSdkController = new DeveloperSdkController(apiSdkVersionService);
        developerWebhookController = new DeveloperWebhookSubscriptionController(webhookSubscriptionService);
        sdkVersionController = new SdkVersionController();
        ReflectionTestUtils.setField(sdkVersionController, "sdkVersionService", sdkVersionService);
        webhookController = new WebhookController();
        ReflectionTestUtils.setField(webhookController, "webhookSubscriptionService", webSubscriptionService);
        ReflectionTestUtils.setField(webhookController, "webhookEventService", webhookEventService);
        publicApiController = new PublicApiController();
        ReflectionTestUtils.setField(publicApiController, "serviceService", petServiceService);
        ReflectionTestUtils.setField(publicApiController, "merchantService", merchantService);
        ReflectionTestUtils.setField(publicApiController, "productService", productService);
        ReflectionTestUtils.setField(publicApiController, "adminCategoryService", adminCategoryService);
        ReflectionTestUtils.setField(publicApiController, "petTypeService", petTypeService);
        ReflectionTestUtils.setField(publicApiController, "tradeModeService", tradeModeService);
        ReflectionTestUtils.setField(publicApiController, "deliveryMethodService", deliveryMethodService);
    }

    @Nested
    @DisplayName("AdminApiApplicationController")
    class AdminApiApplicationTests {
        @Test
        @DisplayName("按状态查询与全量查询分别委托服务")
        void listDelegates() {
            when(apiApplicationService.getApplicationsByStatus("pending")).thenReturn(List.of(new ApiApplication()));
            when(apiApplicationService.list()).thenReturn(List.of());
            ResponseEntity<ApiResponse<List<ApiApplicationDTO>>> byStatus = adminApiController.listApplications("pending", null);
            ResponseEntity<ApiResponse<List<ApiApplicationDTO>>> all = adminApiController.listApplications(null, null);
            assertThat(byStatus.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(all.getBody().getData()).isEmpty();
            verify(apiApplicationService).getApplicationsByStatus("pending");
            verify(apiApplicationService).list();
        }

        @Test
        @DisplayName("获取详情与待审核列表委托服务")
        void getAndPendingDelegate() {
            when(apiApplicationService.getApplicationById(1)).thenReturn(new ApiApplication());
            when(apiApplicationService.getPendingApplications()).thenReturn(List.of());
            assertThat(adminApiController.getApplication(1).getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(adminApiController.getPendingApplications().getBody().getData()).isEmpty();
        }

        @Test
        @DisplayName("审核与状态更新委托服务")
        void writeDelegates() {
            com.petshop.dto.api.ApiApplicationAuditRequest request = new com.petshop.dto.api.ApiApplicationAuditRequest();
            when(apiApplicationService.auditApplication(1, request, 2)).thenReturn(new ApiApplication());
            when(apiApplicationService.updateApplicationStatus(1, "suspended")).thenReturn(true);
            assertThat(adminApiController.auditApplication(1, request, 2).getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(adminApiController.updateStatus(1, "suspended").getBody().getData()).isTrue();
        }
    }

    @Nested
    @DisplayName("ApiApplicationController")
    class ApiApplicationTests {
        @Test
        @DisplayName("创建成功返回 200")
        void createSuccess() {
            com.petshop.dto.api.ApiApplicationRequest request = new com.petshop.dto.api.ApiApplicationRequest();
            when(apiApplicationService.createApplication(request, 1, "user")).thenReturn(new ApiApplication());
            ResponseEntity<ApiResponse<ApiApplication>> response = apiApplicationController.createApplication(request, 1, "user");
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(response.getBody().getMessage()).isEqualTo("API应用申请创建成功");
        }

        @Test
        @DisplayName("不存在资源返回 404")
        void notFound() {
            when(apiApplicationService.getApplicationById(999)).thenThrow(new RuntimeException("应用不存在"));
            ResponseEntity<ApiResponse<ApiApplication>> response = apiApplicationController.getApplicationById(999);
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("获取全部应用委托服务")
        void getAll() {
            when(apiApplicationService.list()).thenReturn(List.of());
            assertThat(apiApplicationController.getAllApplications().getBody().getData()).isEmpty();
        }
    }

    @Nested
    @DisplayName("AdminApiPermissionController")
    class PermissionTests {
        @Test
        @DisplayName("查询、授权、检查权限委托服务")
        void delegates() {
            when(apiPermissionService.getPermissionsByAppId(1)).thenReturn(List.of());
            when(apiPermissionService.grantPermission(1, "/x", "name", "read")).thenReturn(new ApiPermission());
            when(apiPermissionService.hasPermission(1, "/x")).thenReturn(true);
            assertThat(adminPermissionController.getPermissionsByAppId(1).getBody().getData()).isEmpty();
            assertThat(adminPermissionController.grantPermission(1, "/x", "name", "read").getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(adminPermissionController.checkPermission(1, "/x").getBody().getData()).isTrue();
        }

        @Test
        @DisplayName("撤销权限委托服务")
        void revoke() {
            when(apiPermissionService.revokePermission(1)).thenReturn(true);
            assertThat(adminPermissionController.revokePermission(1).getBody().getData()).isTrue();
        }
    }

    @Nested
    @DisplayName("AdminSdkVersionController")
    class AdminSdkTests {
        @Test
        @DisplayName("版本不存在返回 404")
        void notFound() {
            when(apiSdkVersionService.getVersionById(1)).thenReturn(null);
            assertThat(adminSdkController.getVersion(1).getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(adminSdkController.getVersion(1).getBody().getCode()).isEqualTo(404);
        }

        @Test
        @DisplayName("发布与语言查询委托服务")
        void delegates() {
            com.petshop.dto.api.SdkVersionDTO dto = new com.petshop.dto.api.SdkVersionDTO();
            when(apiSdkVersionService.publishVersion("s", "1", "java", null, null, null)).thenReturn(dto);
            when(apiSdkVersionService.getVersionsByLanguage("java")).thenReturn(List.of());
            assertThat(adminSdkController.publishVersion("s", "1", "java", null, null, null).getBody().getData()).isSameAs(dto);
            assertThat(adminSdkController.getVersionsByLanguage("java").getBody().getData()).isEmpty();
        }
    }

    @Nested
    @DisplayName("AdminWebhookEventController")
    class AdminWebhookTests {
        @Test
        @DisplayName("事件不存在返回 404")
        void notFound() {
            when(adminWebhookEventService.getEventById(1)).thenReturn(null);
            assertThat(adminWebhookController.getEvent(1).getBody().getCode()).isEqualTo(404);
        }

        @Test
        @DisplayName("失败事件与重试委托服务")
        void delegates() {
            when(adminWebhookEventService.getFailedEvents(50)).thenReturn(List.of());
            WebhookEvent event = new WebhookEvent();
            when(adminWebhookEventService.getEventById(1)).thenReturn(event);
            when(adminWebhookEventService.updateEventStatus(1, "pending", null, null)).thenReturn(true);
            assertThat(adminWebhookController.getFailedEvents(50).getBody().getData()).isEmpty();
            assertThat(adminWebhookController.retryEvent(1).getStatusCode()).isEqualTo(HttpStatus.OK);
        }
    }

    @Nested
    @DisplayName("ApiKeyController")
    class ApiKeyTests {
        @Test
        @DisplayName("密钥不存在返回 404")
        void notFound() {
            when(apiKeyService.getApiKeyById(1)).thenReturn(null);
            assertThat(apiKeyController.getApiKeyById(1).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("校验失败返回 401")
        void validateFalse() {
            when(apiKeyService.validateApiKey("a", "b")).thenReturn(false);
            assertThat(apiKeyController.validateApiKey("a", "b").getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        }
    }

    @Nested
    @DisplayName("DeveloperApplicationController")
    class DeveloperApplicationTests {
        @Test
        @DisplayName("创建与列表委托服务")
        void delegates() {
            com.petshop.dto.api.ApiApplicationRequest request = new com.petshop.dto.api.ApiApplicationRequest();
            when(apiApplicationService.createApplication(request, 1, "user")).thenReturn(new ApiApplication());
            when(apiApplicationService.getApplicationsByOwnerId(1, "user")).thenReturn(List.of());
            assertThat(developerApplicationController.createApplication(request, 1, "user").getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(developerApplicationController.getApplications(1, "user").getBody().getData()).isEmpty();
        }

        @Test
        @DisplayName("删除委托服务")
        void delete() {
            when(apiApplicationService.removeById(1)).thenReturn(true);
            assertThat(developerApplicationController.deleteApplication(1).getBody().getData()).isTrue();
        }
    }

    @Nested
    @DisplayName("DeveloperApiKeyController")
    class DeveloperApiKeyTests {
        @Test
        @DisplayName("密钥不存在返回 404")
        void notFound() {
            when(apiKeyService.getApiKeyById(1)).thenReturn(null);
            assertThat(developerApiKeyController.getApiKey(1).getBody().getCode()).isEqualTo(404);
        }

        @Test
        @DisplayName("按应用查询委托服务")
        void byApp() {
            when(apiKeyService.getApiKeysByAppId(1)).thenReturn(List.of());
            assertThat(developerApiKeyController.getApiKeysByAppId(1).getBody().getData()).isEmpty();
        }
    }

    @Nested
    @DisplayName("DeveloperApiStatsController")
    class DeveloperStatsTests {
        @Test
        @DisplayName("服务返回 Map 时填充统计字段")
        void statsFromMap() {
            when(apiGatewayService.getApiAccessStats(1, null, null)).thenReturn(Map.of(
                    "totalRequests", 10, "successRequests", 8, "failedRequests", 2, "avgResponseTime", 5));
            ResponseEntity<ApiResponse<ApiStatsDTO>> response = developerStatsController.getStats(1, null, null);
            assertThat(response.getBody().getData().getTotalCalls()).isEqualTo(10L);
            assertThat(response.getBody().getData().getSuccessRate()).isEqualTo(80.0);
        }

        @Test
        @DisplayName("日统计返回固定结构")
        void daily() {
            ResponseEntity<ApiResponse<ApiStatsDTO>> response = developerStatsController.getDailyStats(1, "2026-01-01");
            assertThat(response.getBody().getData().getTotalCalls()).isEqualTo(0L);
        }
    }

    @Nested
    @DisplayName("DeveloperSdkController")
    class DeveloperSdkTests {
        @Test
        @DisplayName("版本不存在返回 404")
        void notFound() {
            when(apiSdkVersionService.getVersionById(1)).thenReturn(null);
            assertThat(developerSdkController.getVersion(1).getBody().getCode()).isEqualTo(404);
        }

        @Test
        @DisplayName("版本列表委托服务")
        void versions() {
            when(apiSdkVersionService.getVersionsByLanguage("java")).thenReturn(List.of());
            assertThat(developerSdkController.getVersions("java").getBody().getData()).isEmpty();
        }
    }

    @Nested
    @DisplayName("DeveloperWebhookSubscriptionController")
    class DeveloperWebhookTests {
        @Test
        @DisplayName("订阅不存在返回 404")
        void notFound() {
            when(webhookSubscriptionService.getSubscriptionById(1)).thenReturn(null);
            assertThat(developerWebhookController.getSubscription(1).getBody().getCode()).isEqualTo(404);
        }

        @Test
        @DisplayName("启用与禁用委托服务")
        void enableDisable() {
            when(webhookSubscriptionService.enableSubscription(1)).thenReturn(true);
            when(webhookSubscriptionService.disableSubscription(1)).thenReturn(true);
            assertThat(developerWebhookController.enableSubscription(1).getBody().getData()).isTrue();
            assertThat(developerWebhookController.disableSubscription(1).getBody().getData()).isTrue();
        }
    }

    @Nested
    @DisplayName("SdkVersionController")
    class SdkVersionTests {
        @Test
        @DisplayName("版本不存在返回 404")
        void notFound() {
            when(sdkVersionService.getVersionById(1L)).thenReturn(null);
            assertThat(sdkVersionController.getVersionById(1L).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("缺少 SDK 名称返回 400")
        void validation() {
            SdkVersionRequest request = new SdkVersionRequest();
            assertThat(sdkVersionController.publishVersion(request).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        }

        @Test
        @DisplayName("按语言查询委托服务")
        void byLanguage() {
            when(sdkVersionService.getVersionsByLanguage("java")).thenReturn(List.of());
            assertThat(sdkVersionController.getVersionsByLanguage("java").getBody().getData()).isEmpty();
        }
    }

    @Nested
    @DisplayName("WebhookController")
    class WebhookTests {
        @Test
        @DisplayName("订阅不存在返回 404")
        void subscriptionNotFound() {
            when(webSubscriptionService.getById(1)).thenReturn(null);
            assertThat(webhookController.getSubscriptionById(1).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("事件不存在返回 404")
        void eventNotFound() {
            when(webhookEventService.getById(1L)).thenReturn(null);
            assertThat(webhookController.getEventById(1L).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("事件列表委托分页服务")
        void events() {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<WebhookEvent> page = new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(1, 20);
            page.setRecords(List.of());
            org.mockito.Mockito.doReturn(page).when(webhookEventService).page(org.mockito.ArgumentMatchers.any(com.baomidou.mybatisplus.extension.plugins.pagination.Page.class), org.mockito.ArgumentMatchers.any(com.baomidou.mybatisplus.core.conditions.Wrapper.class));
            assertThat(webhookController.getEvents(null, null, 1, 20).getBody().getData()).isEmpty();
        }
    }

    @Nested
    @DisplayName("PublicApiController")
    class PublicApiTests {
        @Test
        @DisplayName("分类树委托管理员分类服务")
        void categories() {
            when(adminCategoryService.getCategoryTree(true)).thenReturn(List.of());
            ResponseEntity<ApiResponse<List<CategoryDTO>>> response = publicApiController.getCategories();
            assertThat(response.getBody().getData()).isEmpty();
        }
    }
}
