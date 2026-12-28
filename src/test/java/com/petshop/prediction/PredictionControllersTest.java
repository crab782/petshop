package com.petshop.prediction;

import com.petshop.controller.api.PredictionController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PredictionResult;
import com.petshop.dto.ReplenishmentSuggestion;
import com.petshop.service.PredictionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("prediction 模块控制器单元测试")
class PredictionControllersTest {

    @Mock private PredictionService predictionService;

    private PredictionController controller;

    @BeforeEach
    void setUp() {
        controller = new PredictionController();
        ReflectionTestUtils.setField(controller, "predictionService", predictionService);
    }

    @Nested
    @DisplayName("PredictionController")
    class Tests {
        @Test
        @DisplayName("补货建议委托服务并返回空列表")
        void suggestions() {
            when(predictionService.getReplenishmentSuggestions(1L)).thenReturn(List.of());
            ApiResponse<List<ReplenishmentSuggestion>> response = controller.getReplenishmentSuggestions(1L);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isEmpty();
        }

        @Test
        @DisplayName("库存预测委托服务并返回空列表")
        void inventoryPredictions() {
            when(predictionService.getReplenishmentSuggestions(1L)).thenReturn(List.of());
            ApiResponse<List<PredictionResult>> response = controller.getInventoryPredictions(1L, 7);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isEmpty();
        }

        @Test
        @DisplayName("刷新预测委托服务并返回成功消息")
        void refresh() {
            ApiResponse<Void> response = controller.refreshPredictions(1L);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getMessage()).isEqualTo("预测数据刷新成功");
        }
    }
}
