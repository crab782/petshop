package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopAudit;
import com.petshop.service.erp.shop.ShopAuditService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("ShopAuditController 单元测试")
class ShopAuditControllerTest {

    @Mock
    private ShopAuditService shopAuditService;

    private ShopAuditController controller;

    @BeforeEach
    void setUp() {
        controller = new ShopAuditController();
        ReflectionTestUtils.setField(controller, "shopAuditService", shopAuditService);
    }

    private ShopAudit audit() {
        ShopAudit audit = new ShopAudit();
        audit.setId(1L);
        audit.setShopId(2L);
        return audit;
    }

    @Nested
    @DisplayName("查询接口")
    class QueryTests {

        @Test
        @DisplayName("列表查询透传筛选与分页参数并返回服务层响应")
        void listDelegatesFilters() {
            // Arrange
            ApiResponse<Map<String, Object>> expected = ApiResponse.success(Map.of("total", 0));
            when(shopAuditService.getShopAuditPage("shop", 1, 0, 1, 10)).thenReturn(expected);

            // Act
            ApiResponse<Map<String, Object>> response = controller.getList("shop", 1, 0, 1, 10);

            // Assert
            verify(shopAuditService).getShopAuditPage("shop", 1, 0, 1, 10);
            assertThat(response).isSameAs(expected);
            assertThat(response.getCode()).isEqualTo(200);
        }

        @Test
        @DisplayName("详情查询按 ID 返回服务层响应")
        void detailDelegatesId() {
            // Arrange
            ApiResponse<ShopAudit> expected = ApiResponse.success(audit());
            when(shopAuditService.getShopAuditDetail(1L)).thenReturn(expected);

            // Act
            ApiResponse<ShopAudit> response = controller.getDetail(1L);

            // Assert
            verify(shopAuditService).getShopAuditDetail(1L);
            assertThat(response).isSameAs(expected);
            assertThat(response.getData().getId()).isEqualTo(1L);
        }

        @Test
        @DisplayName("待审核列表直接返回服务层列表")
        void pendingReturnsList() {
            // Arrange
            when(shopAuditService.getPendingShopAudits()).thenReturn(ApiResponse.success(List.of(audit())));

            // Act
            ApiResponse<List<ShopAudit>> response = controller.getPendingAudits();

            // Assert
            assertThat(response.getData()).hasSize(1);
            verify(shopAuditService).getPendingShopAudits();
        }

        @Test
        @DisplayName("历史审核按店铺 ID 返回服务层列表")
        void historyDelegatesShopId() {
            // Arrange
            when(shopAuditService.getShopAuditHistory(2L)).thenReturn(ApiResponse.success(List.of(audit())));

            // Act
            ApiResponse<List<ShopAudit>> response = controller.getHistory(2L);

            // Assert
            verify(shopAuditService).getShopAuditHistory(2L);
            assertThat(response.getData()).hasSize(1);
        }
    }

    @Nested
    @DisplayName("写操作接口")
    class WriteTests {

        @Test
        @DisplayName("创建审核记录透传实体并返回服务层响应")
        void createDelegatesEntity() {
            // Arrange
            ShopAudit input = audit();
            ApiResponse<ShopAudit> expected = ApiResponse.success(input);
            when(shopAuditService.createShopAudit(input)).thenReturn(expected);

            // Act
            ApiResponse<ShopAudit> response = controller.create(input);

            // Assert
            verify(shopAuditService).createShopAudit(input);
            assertThat(response).isSameAs(expected);
        }

        @Test
        @DisplayName("审核通过以 approved=true 调用审核服务")
        void approveCallsAuditWithTrue() {
            // Arrange
            when(shopAuditService.auditShop(1L, true, "ok")).thenReturn(ApiResponse.success("审核通过", "approved"));

            // Act
            ApiResponse<String> response = controller.approve(1L, "ok");

            // Assert
            verify(shopAuditService).auditShop(1L, true, "ok");
            assertThat(response.getData()).isEqualTo("approved");
        }

        @Test
        @DisplayName("审核拒绝以 approved=false 与拒绝原因调用审核服务")
        void rejectCallsAuditWithFalse() {
            // Arrange
            when(shopAuditService.auditShop(1L, false, "资料不全")).thenReturn(ApiResponse.success("已拒绝", "rejected"));

            // Act
            ApiResponse<String> response = controller.reject(1L, "资料不全");

            // Assert
            verify(shopAuditService).auditShop(1L, false, "资料不全");
            assertThat(response.getData()).isEqualTo("rejected");
        }
    }
}
