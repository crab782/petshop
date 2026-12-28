package com.petshop.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.CompliancePolicyDTO;
import com.petshop.service.CompliancePolicyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("CompliancePolicyController 单元测试")
class CompliancePolicyControllerTest {

    @Mock
    private CompliancePolicyService compliancePolicyService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        CompliancePolicyController controller = new CompliancePolicyController(compliancePolicyService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(new ObjectMapper()))
                .build();
    }

    private CompliancePolicyDTO samplePolicy() {
        CompliancePolicyDTO dto = new CompliancePolicyDTO();
        dto.setId(1);
        dto.setPolicyType("PRIVACY");
        dto.setPolicyName("隐私政策");
        return dto;
    }

    @Nested
    @DisplayName("列表与详情接口")
    class QueryTests {

        @Test
        @DisplayName("列表返回统一信封与政策数组")
        void listReturnsEnvelopeAndArray() throws Exception {
            // Arrange
            when(compliancePolicyService.getAllPolicies()).thenReturn(List.of(samplePolicy()));

            // Act & Assert
            mockMvc.perform(get("/api/admin/operations/compliance-policies"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data[0].policyName").value("隐私政策"));
        }

        @Test
        @DisplayName("按类型查询返回政策数组")
        void byTypeReturnsArray() throws Exception {
            // Arrange
            when(compliancePolicyService.getPoliciesByType("PRIVACY")).thenReturn(List.of(samplePolicy()));

            // Act & Assert
            mockMvc.perform(get("/api/admin/operations/compliance-policies/type/PRIVACY"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data[0].policyType").value("PRIVACY"));
        }

        @Test
        @DisplayName("详情接口透传服务结果")
        void detailReturnsServiceResult() throws Exception {
            // Arrange
            when(compliancePolicyService.getPolicyById(1)).thenReturn(samplePolicy());

            // Act & Assert
            mockMvc.perform(get("/api/admin/operations/compliance-policies/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.id").value(1));
        }

        @Test
        @DisplayName("服务异常时返回 400 失败信封")
        void listExceptionReturns400() throws Exception {
            // Arrange
            when(compliancePolicyService.getAllPolicies()).thenThrow(new RuntimeException("db error"));

            // Act & Assert
            mockMvc.perform(get("/api/admin/operations/compliance-policies"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400))
                    .andExpect(jsonPath("$.message").value("获取合规政策列表失败：db error"));
        }
    }

    @Nested
    @DisplayName("写操作接口")
    class WriteTests {

        @Test
        @DisplayName("创建政策返回创建成功消息与新政策")
        void createReturnsSuccess() throws Exception {
            // Arrange
            when(compliancePolicyService.createPolicy(any())).thenReturn(samplePolicy());

            // Act & Assert
            mockMvc.perform(post("/api/admin/operations/compliance-policies")
                            .contentType("application/json")
                            .content("{\"policyType\":\"PRIVACY\",\"policyName\":\"隐私政策\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("合规政策创建成功"))
                    .andExpect(jsonPath("$.data.policyType").value("PRIVACY"));
        }

        @Test
        @DisplayName("更新政策返回更新成功消息")
        void updateReturnsSuccess() throws Exception {
            // Arrange
            when(compliancePolicyService.updatePolicy(eq(1), any())).thenReturn(samplePolicy());

            // Act & Assert
            mockMvc.perform(put("/api/admin/operations/compliance-policies/1")
                            .contentType("application/json")
                            .content("{\"policyName\":\"隐私政策V2\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("合规政策更新成功"));
        }

        @Test
        @DisplayName("发布政策返回发布成功消息")
        void publishReturnsSuccess() throws Exception {
            // Act & Assert
            mockMvc.perform(post("/api/admin/operations/compliance-policies/1/publish"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("合规政策发布成功"));
            verify(compliancePolicyService).publishPolicy(1);
        }

        @Test
        @DisplayName("删除政策返回删除成功消息")
        void deleteReturnsSuccess() throws Exception {
            // Act & Assert
            mockMvc.perform(delete("/api/admin/operations/compliance-policies/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("合规政策删除成功"));
            verify(compliancePolicyService).deletePolicy(1);
        }

        @Test
        @DisplayName("批量删除政策返回批量删除成功消息")
        void batchDeleteReturnsSuccess() throws Exception {
            // Act & Assert
            mockMvc.perform(delete("/api/admin/operations/compliance-policies/batch")
                            .contentType("application/json")
                            .content("[1,2]"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("批量删除合规政策成功"));
            verify(compliancePolicyService).batchDeletePolicies(anyList());
        }

        @Test
        @DisplayName("删除异常时返回 400 失败信封")
        void deleteExceptionReturns400() throws Exception {
            // Arrange
            doThrow(new RuntimeException("not found")).when(compliancePolicyService).deletePolicy(99);

            // Act & Assert
            mockMvc.perform(delete("/api/admin/operations/compliance-policies/99"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400))
                    .andExpect(jsonPath("$.message").value("删除合规政策失败：not found"));
        }
    }
}
