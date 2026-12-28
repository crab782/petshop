package com.petshop.promotion;

import com.petshop.controller.api.FlashSaleController;
import com.petshop.controller.promotion.PromotionFullReductionController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.dto.PageResponse;
import com.petshop.dto.promotion.PromotionFullReductionDTO;
import com.petshop.service.FlashSaleService;
import com.petshop.service.promotion.PromotionFullReductionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("promotion 模块控制器单元测试")
class PromotionControllersTest {

    @Mock private FlashSaleService flashSaleService;
    @Mock private PromotionFullReductionService fullReductionService;

    private FlashSaleController flashController;
    private PromotionFullReductionController reductionController;

    @BeforeEach
    void setUp() {
        flashController = new FlashSaleController();
        ReflectionTestUtils.setField(flashController, "flashSaleService", flashSaleService);

        reductionController = new PromotionFullReductionController();
        ReflectionTestUtils.setField(reductionController, "fullReductionService", fullReductionService);
    }

    @Nested
    @DisplayName("FlashSaleController")
    class FlashTests {
        @Test
        @DisplayName("秒杀列表为空时 total 为 0")
        void listEmpty() {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSaleDTO> page =
                    new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(1, 10);
            page.setRecords(List.of());
            page.setTotal(0);
            when(flashSaleService.getFlashSales(1, 10)).thenReturn(page);

            ResponseEntity<ApiResponse<PageResponse<FlashSaleDTO>>> response = flashController.getFlashSales(1, 10, "createdAt", "desc");
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(response.getBody().getData().getTotal()).isEqualTo(0L);
        }

        @Test
        @DisplayName("秒杀详情不存在返回 404")
        void notFound() {
            when(flashSaleService.getFlashSaleById(999)).thenReturn(null);
            ResponseEntity<ApiResponse<FlashSaleDTO>> response = flashController.getFlashSaleById(999);
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }
    }

    @Nested
    @DisplayName("PromotionFullReductionController")
    class ReductionTests {
        @Test
        @DisplayName("满减列表委托服务并返回成功")
        void list() {
            Page<PromotionFullReductionDTO> page = new PageImpl<>(List.of(), PageRequest.of(0, 10), 0);
            when(fullReductionService.search(any(), any(), any(), any())).thenReturn(page);
            ApiResponse<Page<PromotionFullReductionDTO>> response = reductionController.getList(0, 10, null, null, null);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData().getTotalElements()).isEqualTo(0L);
        }

        @Test
        @DisplayName("满减详情不存在返回活动不存在")
        void notFound() {
            when(fullReductionService.getById(1)).thenReturn(null);
            ApiResponse<PromotionFullReductionDTO> response = reductionController.getById(1);
            assertThat(response.isSuccess()).isFalse();
            assertThat(response.getMessage()).isEqualTo("活动不存在");
        }
    }
}
