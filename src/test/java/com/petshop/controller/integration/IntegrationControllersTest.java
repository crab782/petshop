package com.petshop.controller.integration;

import com.petshop.controller.MapController;
import com.petshop.controller.ThirdPartyIntegrationController;
import com.petshop.controller.ToolIntegrationController;
import com.petshop.controller.api.LogisticsController;
import com.petshop.controller.api.PaymentCallbackController;
import com.petshop.controller.api.PaymentController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.DeviceDataRequest;
import com.petshop.dto.LogisticsOrderRequest;
import com.petshop.dto.LogisticsTrackingResponse;
import com.petshop.exception.PaymentException;
import com.petshop.integration.logistics.LogisticsAdapter;
import com.petshop.integration.logistics.LogisticsResult;
import com.petshop.integration.logistics.LogisticsService;
import com.petshop.integration.map.MapResult;
import com.petshop.integration.map.MapService;
import com.petshop.integration.payment.PaymentCallback;
import com.petshop.integration.payment.PaymentCallbackHandler;
import com.petshop.integration.payment.PaymentMethod;
import com.petshop.integration.payment.PaymentRequest;
import com.petshop.integration.payment.PaymentResult;
import com.petshop.integration.payment.PaymentService;
import com.petshop.integration.payment.PaymentStatus;
import com.petshop.integration.payment.RefundRequest;
import com.petshop.integration.payment.RefundResult;
import com.petshop.integration.tool.ToolRequest;
import com.petshop.integration.tool.ToolResult;
import com.petshop.integration.tool.ToolService;
import com.petshop.service.ThirdPartyIntegrationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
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
@DisplayName("integration 模块控制器单元测试")
class IntegrationControllersTest {

    @Mock
    private MapService mapService;

    @Mock
    private ThirdPartyIntegrationService thirdPartyIntegrationService;

    @Mock
    private ToolService toolService;

    @Mock
    private LogisticsService logisticsService;

    @Mock
    private PaymentService paymentService;

    @Mock
    private PaymentCallbackHandler callbackHandler;

    private MapController mapController;
    private ThirdPartyIntegrationController thirdPartyController;
    private ToolIntegrationController toolController;
    private LogisticsController logisticsController;
    private PaymentController paymentController;
    private PaymentCallbackController callbackController;

    @BeforeEach
    void setUp() {
        mapController = new MapController();
        ReflectionTestUtils.setField(mapController, "mapService", mapService);
        thirdPartyController = new ThirdPartyIntegrationController(thirdPartyIntegrationService);
        toolController = new ToolIntegrationController(toolService);
        logisticsController = new LogisticsController(logisticsService);
        paymentController = new PaymentController(paymentService);
        callbackController = new PaymentCallbackController(paymentService, callbackHandler);
    }

    @Nested
    @DisplayName("地图与第三方集成")
    class MapAndThirdPartyTests {

        @Test
        @DisplayName("地理编码透传服务结果")
        void geocodingReturnsServiceResult() {
            // Arrange
            MapResult.GeocodingResult result = MapResult.GeocodingResult.success("北京", 116.4, 39.9);
            when(mapService.geocoding("北京")).thenReturn(result);

            // Act
            ApiResponse<MapResult.GeocodingResult> response = mapController.geocoding("北京");

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isSameAs(result);
            verify(mapService).geocoding("北京");
        }

        @Test
        @DisplayName("服务商状态返回各适配器可用性")
        void providerStatusReturnsAdapterMap() {
            // Arrange
            Map<String, Object> status = Map.of("baidumap", Map.of("available", true, "name", "BaiduMap"));
            when(mapService.getProviderStatus()).thenReturn(status);

            // Act
            ApiResponse<Map<String, Object>> response = mapController.getProviderStatus();

            // Assert
            assertThat(response.getData()).isEqualTo(status);
        }

        @Test
        @DisplayName("导航 URL 因 ApiResponse.success(String) 重载落入 message 且 data 为 null")
        void navigationUrlFallsIntoSingleStringOverload() {
            // Arrange
            String url = "androidamap://route?slat=2.000000&slon=1.000000";
            when(mapService.getNavigationUrl(1.0, 2.0, 3.0, 4.0, "driving")).thenReturn(url);

            // Act
            ApiResponse<String> response = mapController.getNavigationUrl(1.0, 2.0, 3.0, 4.0, "driving");

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getMessage()).isEqualTo(url);
            assertThat(response.getData()).isNull();
        }

        @Test
        @DisplayName("第三方物流下单成功透传 Map，异常时包装为业务码 500")
        void createLogisticsOrderSuccessAndException() {
            // Arrange
            LogisticsOrderRequest request = new LogisticsOrderRequest();
            when(thirdPartyIntegrationService.createLogisticsOrder(request)).thenReturn(Map.of("ok", true));
            when(thirdPartyIntegrationService.createLogisticsOrder(null))
                    .thenThrow(new RuntimeException("boom"));

            // Act
            ApiResponse<Map<String, Object>> success = thirdPartyController.createLogisticsOrder(request);
            ApiResponse<Map<String, Object>> failure = thirdPartyController.createLogisticsOrder(null);

            // Assert
            assertThat(success.getCode()).isEqualTo(200);
            assertThat(success.getData()).containsEntry("ok", true);
            assertThat(failure.getCode()).isEqualTo(500);
            assertThat(failure.getMessage()).isEqualTo("创建物流订单失败: boom");
            assertThat(failure.isSuccess()).isFalse();
        }

        @Test
        @DisplayName("物流追踪、SaaS 同步与设备状态透传服务结果")
        void thirdPartyQueryEndpointsProxyService() {
            // Arrange
            LogisticsTrackingResponse tracking = new LogisticsTrackingResponse();
            tracking.setOrderNo("O1");
            when(thirdPartyIntegrationService.getLogisticsTracking("O1")).thenReturn(tracking);
            when(thirdPartyIntegrationService.syncSaaSData(9L)).thenReturn(Map.of("synced", 1));
            when(thirdPartyIntegrationService.getDeviceStatus(3L)).thenReturn(Map.of("online", true));
            DeviceDataRequest deviceRequest = new DeviceDataRequest();
            when(thirdPartyIntegrationService.receiveDeviceData(deviceRequest)).thenReturn(Map.of("received", true));

            // Act
            ApiResponse<LogisticsTrackingResponse> trackingResp =
                    thirdPartyController.getLogisticsTracking("O1");
            ApiResponse<Map<String, Object>> syncResp = thirdPartyController.syncSaaSData(9L);
            ApiResponse<Map<String, Object>> deviceResp = thirdPartyController.getDeviceStatus(3L);
            ApiResponse<Map<String, Object>> dataResp = thirdPartyController.receiveDeviceData(deviceRequest);

            // Assert
            assertThat(trackingResp.getData()).isSameAs(tracking);
            assertThat(syncResp.getData()).containsEntry("synced", 1);
            assertThat(deviceResp.getData()).containsEntry("online", true);
            assertThat(dataResp.getData()).containsEntry("received", true);
        }
    }

    @Nested
    @DisplayName("工具集成")
    class ToolTests {

        @Test
        @DisplayName("可用工具列表与工具状态透传服务")
        void availableAndStatusProxyService() {
            // Arrange
            when(toolService.getAvailableTools()).thenReturn(List.of("editor:online"));
            when(toolService.isToolAvailable("editor")).thenReturn(true);

            // Act
            ResponseEntity<ApiResponse<List<String>>> available = toolController.getAvailableTools();
            ResponseEntity<ApiResponse<Boolean>> status = toolController.checkToolStatus("editor");

            // Assert
            assertThat(available.getBody().getData()).containsExactly("editor:online");
            assertThat(status.getBody().getData()).isTrue();
        }

        @Test
        @DisplayName("工具配置包含 toolType、enabled 与 timestamp")
        void toolConfigHasExpectedKeys() {
            // Arrange
            when(toolService.isToolAvailable("http")).thenReturn(false);

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response = toolController.getToolConfig("http");

            // Assert
            Map<String, Object> config = response.getBody().getData();
            assertThat(config).containsEntry("toolType", "http").containsEntry("enabled", false);
            assertThat(config.get("timestamp")).isInstanceOf(Long.class);
        }

        @Test
        @DisplayName("执行工具成功返回 data，失败返回业务码 500 与错误信息")
        void executeToolSuccessAndFailure() {
            // Arrange
            ToolRequest successReq = new ToolRequest();
            successReq.setToolType("editor");
            ToolResult successResult = ToolResult.success("ok");
            when(toolService.executeTool(successReq)).thenReturn(successResult);

            ToolRequest failureReq = new ToolRequest();
            failureReq.setToolType("editor");
            ToolResult failureResult = ToolResult.failure("TOOL_DISABLED", "工具已禁用");
            when(toolService.executeTool(failureReq)).thenReturn(failureResult);

            // Act
            ResponseEntity<ApiResponse<ToolResult>> success = toolController.executeTool(successReq, null);
            ResponseEntity<ApiResponse<ToolResult>> failure = toolController.executeTool(failureReq, null);

            // Assert
            assertThat(success.getBody().getCode()).isEqualTo(200);
            assertThat(success.getBody().getData()).isSameAs(successResult);
            assertThat(failure.getBody().getCode()).isEqualTo(500);
            assertThat(failure.getBody().getMessage()).isEqualTo("工具已禁用");
            assertThat(failure.getBody().isSuccess()).isFalse();
        }

        @Test
        @DisplayName("批量执行空列表返回空数组，逐项调用服务并汇总结果")
        void batchExecuteAggregatesResults() {
            // Arrange
            ToolRequest first = new ToolRequest();
            ToolRequest second = new ToolRequest();
            when(toolService.executeTool(first)).thenReturn(ToolResult.success("a"));
            when(toolService.executeTool(second)).thenReturn(ToolResult.failure("ERR", "bad"));

            // Act
            ResponseEntity<ApiResponse<List<ToolResult>>> empty = toolController.batchExecute(List.of(), null);
            ResponseEntity<ApiResponse<List<ToolResult>>> batch =
                    toolController.batchExecute(List.of(first, second), null);

            // Assert
            assertThat(empty.getBody().getData()).isEmpty();
            assertThat(batch.getBody().getCode()).isEqualTo(200);
            assertThat(batch.getBody().getData()).hasSize(2);
            assertThat(batch.getBody().getData().get(0).getSuccess()).isTrue();
            assertThat(batch.getBody().getData().get(1).getErrorMessage()).isEqualTo("bad");
        }
    }

    @Nested
    @DisplayName("物流")
    class LogisticsTests {

        @Test
        @DisplayName("可用物流商列表组合服务商编码与名称")
        void availableProvidersMapsCodeAndName() {
            // Arrange
            LogisticsAdapter adapter = org.mockito.Mockito.mock(LogisticsAdapter.class);
            when(logisticsService.getAvailableProviders()).thenReturn(List.of("SF"));
            when(logisticsService.getAdapter("SF")).thenReturn(adapter);
            when(adapter.getProviderName()).thenReturn("顺丰");

            // Act
            ApiResponse<List<Map<String, Object>>> response = logisticsController.getAvailableProviders();

            // Assert
            assertThat(response.getData()).hasSize(1);
            assertThat(response.getData().get(0)).containsEntry("code", "SF").containsEntry("name", "顺丰");
        }

        @Test
        @DisplayName("创建物流订单透传结果，回调接口固定返回成功空数据")
        void createOrderAndCallback() {
            // Arrange
            LogisticsResult.CreateOrderResult result = LogisticsResult.CreateOrderResult.builder()
                    .success(true).trackingNumber("T1").build();
            when(logisticsService.createOrder(eq("SF"), any())).thenReturn(result);

            // Act
            ApiResponse<LogisticsResult.CreateOrderResult> created =
                    logisticsController.createOrder("SF", new com.petshop.integration.logistics.LogisticsRequest.CreateOrder());
            ApiResponse<Void> callback = logisticsController.trackingCallback("SF", Map.of("a", 1));

            // Assert
            assertThat(created.getData()).isSameAs(result);
            assertThat(callback.getCode()).isEqualTo(200);
            assertThat(callback.isSuccess()).isTrue();
            assertThat(callback.getData()).isNull();
            assertThat(callback.getMessage()).isNull();
        }

        @Test
        @DisplayName("健康检查透传服务列表")
        void healthCheckProxyService() {
            // Arrange
            LogisticsResult.HealthCheckResult healthy = LogisticsResult.HealthCheckResult.builder()
                    .providerCode("SF").healthy(true).build();
            when(logisticsService.healthCheckAll()).thenReturn(List.of(healthy));

            // Act
            ApiResponse<List<LogisticsResult.HealthCheckResult>> response = logisticsController.healthCheck();

            // Assert
            assertThat(response.getData()).containsExactly(healthy);
        }
    }

    @Nested
    @DisplayName("支付")
    class PaymentTests {

        @Test
        @DisplayName("启用的支付方式映射为 code/name/description")
        void enabledPaymentMethodsMapped() {
            // Arrange
            when(paymentService.getEnabledPaymentMethods()).thenReturn(List.of(PaymentMethod.WECHAT));

            // Act
            ApiResponse<List<PaymentController.PaymentMethodInfo>> response =
                    paymentController.getEnabledPaymentMethods();

            // Assert
            assertThat(response.getData()).hasSize(1);
            PaymentController.PaymentMethodInfo info = response.getData().get(0);
            assertThat(info.getCode()).isEqualTo("wechat");
            assertThat(info.getName()).isEqualTo("微信支付");
            assertThat(info.getDescription()).isEqualTo("使用微信扫码或APP支付");
        }

        @Test
        @DisplayName("查询支付成功返回结果，支付异常转换为业务码 500")
        void queryPaymentSuccessAndException() {
            // Arrange
            PaymentResult result = PaymentResult.builder().success(true).orderId("1").build();
            when(paymentService.queryPayment("1", null, PaymentMethod.WECHAT)).thenReturn(result);
            when(paymentService.queryPayment("2", null, PaymentMethod.WECHAT))
                    .thenThrow(new PaymentException("支付方式未启用: 微信支付"));

            // Act
            ApiResponse<PaymentResult> success = paymentController.queryPayment("1", null, null);
            ApiResponse<PaymentResult> failure = paymentController.queryPayment("2", null, null);

            // Assert
            assertThat(success.getData()).isSameAs(result);
            assertThat(failure.getCode()).isEqualTo(500);
            assertThat(failure.getMessage()).isEqualTo("支付方式未启用: 微信支付");
            assertThat(failure.isSuccess()).isFalse();
        }

        @Test
        @DisplayName("创建支付与退款成功透传结果，异常返回业务码 500")
        void createAndRefund() {
            // Arrange
            PaymentRequest paymentRequest = PaymentRequest.builder()
                    .orderId("1").paymentMethod(PaymentMethod.WECHAT).build();
            PaymentResult paymentResult = PaymentResult.success("1", "T1", PaymentStatus.SUCCESS);
            when(paymentService.createPayment(paymentRequest)).thenReturn(paymentResult);

            RefundRequest refundRequest = RefundRequest.builder()
                    .orderId("1").refundAmount(BigDecimal.ONE).build();
            RefundResult refundResult = RefundResult.success("R1", "OR1", BigDecimal.ONE);
            when(paymentService.refund(refundRequest, PaymentMethod.WECHAT)).thenReturn(refundResult);

            // Act
            ApiResponse<PaymentResult> created = paymentController.createPayment(paymentRequest);
            ApiResponse<RefundResult> refunded = paymentController.refund(refundRequest, null);

            // Assert
            assertThat(created.getData()).isSameAs(paymentResult);
            assertThat(refunded.getData()).isSameAs(refundResult);
        }

        @Test
        @DisplayName("关闭支付透传布尔结果")
        void closePaymentReturnsBoolean() {
            // Arrange
            when(paymentService.closePayment("1", "OT1", PaymentMethod.WECHAT)).thenReturn(true);

            // Act
            ApiResponse<Boolean> response = paymentController.closePayment("1", "OT1", "wechat");

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData()).isTrue();
        }

        @Test
        @DisplayName("微信回调成功返回 SUCCESS JSON 并调用回调处理器")
        void wechatCallbackSuccess() {
            // Arrange
            PaymentCallback callback = PaymentCallback.builder().orderId("1").status(PaymentStatus.SUCCESS).build();
            when(paymentService.handleCallback(eq(PaymentMethod.WECHAT), eq("x"), eq("sig"))).thenReturn(callback);
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setContent("x".getBytes());
            request.addHeader("Wechatpay-Signature", "sig");

            // Act
            ResponseEntity<String> response = callbackController.wechatCallback(request);

            // Assert
            assertThat(response.getBody()).isEqualTo("{\"code\":\"SUCCESS\",\"message\":\"成功\"}");
            verify(callbackHandler).handleCallback(callback);
        }

        @Test
        @DisplayName("微信回调支付异常返回 FAIL JSON")
        void wechatCallbackFailureReturnsFailJson() {
            // Arrange
            when(paymentService.handleCallback(eq(PaymentMethod.WECHAT), any(), any()))
                    .thenThrow(new PaymentException("支付方式未启用: 微信支付"));
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setContent("x".getBytes());

            // Act
            ResponseEntity<String> response = callbackController.wechatCallback(request);

            // Assert
            assertThat(response.getBody())
                    .isEqualTo("{\"code\":\"FAIL\",\"message\":\"支付方式未启用: 微信支付\"}");
            verify(callbackHandler, org.mockito.Mockito.never()).handleCallback(any());
        }
    }
}
