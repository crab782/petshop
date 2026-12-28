package com.petshop.controller.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.TradeMode;
import com.petshop.service.TradeModeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("AdminTradeModeController 单元测试")
class AdminTradeModeControllerTest {

    @Mock
    private TradeModeService tradeModeService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        AdminTradeModeController controller = new AdminTradeModeController();
        ReflectionTestUtils.setField(controller, "tradeModeService", tradeModeService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(new ObjectMapper()))
                .build();
    }

    private TradeMode sampleTradeMode() {
        TradeMode mode = new TradeMode();
        mode.setId(1);
        mode.setName("线上交易");
        mode.setCode("ONLINE");
        mode.setEnabled(true);
        return mode;
    }

    @Nested
    @DisplayName("列表接口")
    class ListTests {

        @Test
        @DisplayName("返回统一信封与交易模式数组")
        void listReturnsEnvelopeAndArray() throws Exception {
            // Arrange
            when(tradeModeService.findAll()).thenReturn(List.of(sampleTradeMode()));

            // Act & Assert
            mockMvc.perform(get("/api/admin/trade-modes"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data[0].name").value("线上交易"))
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("空列表时返回空数组")
        void listReturnsEmptyArray() throws Exception {
            // Arrange
            when(tradeModeService.findAll()).thenReturn(List.of());

            // Act & Assert
            mockMvc.perform(get("/api/admin/trade-modes"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isEmpty());
        }
    }

    @Nested
    @DisplayName("创建接口")
    class CreateTests {

        @Test
        @DisplayName("缺少名称时返回 400 失败信封")
        void createWithoutNameReturns400() throws Exception {
            // Act & Assert
            mockMvc.perform(post("/api/admin/trade-modes")
                            .contentType("application/json")
                            .content("{}"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400));
        }

        @Test
        @DisplayName("名称有效时返回 201 与创建结果")
        void createValidReturns201() throws Exception {
            // Arrange
            when(tradeModeService.create(any())).thenReturn(sampleTradeMode());

            // Act & Assert
            mockMvc.perform(post("/api/admin/trade-modes")
                            .contentType("application/json")
                            .content("{\"name\":\"线上交易\",\"code\":\"ONLINE\"}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.message").value("交易模式创建成功"))
                    .andExpect(jsonPath("$.data.id").value(1));
        }
    }

    @Nested
    @DisplayName("更新与状态接口")
    class UpdateTests {

        @Test
        @DisplayName("更新不存在的交易模式返回 404")
        void updateMissingReturns404() throws Exception {
            // Arrange
            when(tradeModeService.findById(99)).thenReturn(null);

            // Act & Assert
            mockMvc.perform(put("/api/admin/trade-modes/99")
                            .contentType("application/json")
                            .content("{\"name\":\"x\"}"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.code").value(404))
                    .andExpect(jsonPath("$.message").value("交易模式不存在"));
        }

        @Test
        @DisplayName("更新存在的交易模式返回成功信封")
        void updateExistingReturnsSuccess() throws Exception {
            // Arrange
            when(tradeModeService.findById(1)).thenReturn(sampleTradeMode());
            when(tradeModeService.update(any())).thenReturn(sampleTradeMode());

            // Act & Assert
            mockMvc.perform(put("/api/admin/trade-modes/1")
                            .contentType("application/json")
                            .content("{\"name\":\"线上交易\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("交易模式更新成功"));
        }

        @Test
        @DisplayName("切换不存在的交易模式状态返回 404")
        void toggleMissingReturns404() throws Exception {
            // Arrange
            when(tradeModeService.findById(99)).thenReturn(null);

            // Act & Assert
            mockMvc.perform(put("/api/admin/trade-modes/99/toggle"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.code").value(404));
        }
    }

    @Nested
    @DisplayName("删除接口")
    class DeleteTests {

        @Test
        @DisplayName("删除不存在的交易模式返回 404")
        void deleteMissingReturns404() throws Exception {
            // Arrange
            when(tradeModeService.findById(99)).thenReturn(null);

            // Act & Assert
            mockMvc.perform(delete("/api/admin/trade-modes/99"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.message").value("交易模式不存在"));
        }

        @Test
        @DisplayName("删除存在的交易模式返回成功信封并调用服务")
        void deleteExistingReturnsSuccess() throws Exception {
            // Arrange
            when(tradeModeService.findById(1)).thenReturn(sampleTradeMode());

            // Act & Assert
            mockMvc.perform(delete("/api/admin/trade-modes/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("交易模式删除成功"));
            verify(tradeModeService).delete(1);
        }
    }
}
