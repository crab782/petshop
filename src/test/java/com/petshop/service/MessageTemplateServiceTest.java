package com.petshop.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.CreateTemplateRequest;
import com.petshop.dto.MessageTemplateDTO;
import com.petshop.entity.MessageTemplate;
import com.petshop.mapper.MessageTemplateMapper;
import com.petshop.service.impl.MessageTemplateServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MessageTemplateServiceTest {

    @Mock
    private MessageTemplateMapper templateMapper;

    @Mock
    private ObjectMapper objectMapper;

    @InjectMocks
    private MessageTemplateServiceImpl templateService;

    private MessageTemplate testTemplate;
    private CreateTemplateRequest testRequest;

    @BeforeEach
    void setUp() {
        testTemplate = MessageTemplate.builder()
                .id(1L)
                .name("订单创建通知")
                .code("ORDER_CREATE")
                .type("order")
                .channels("[\"in_app\",\"email\"]")
                .title("订单创建成功 - {orderNo}")
                .content("尊敬的{userName}，您的订单{orderNo}已创建成功，金额{amount}元。")
                .status("active")
                .version(1)
                .isDeleted(false)
                .build();

        testRequest = CreateTemplateRequest.builder()
                .name("订单创建通知")
                .code("ORDER_CREATE")
                .type("order")
                .title("订单创建成功 - {orderNo}")
                .content("尊敬的{userName}，您的订单{orderNo}已创建成功，金额{amount}元。")
                .build();
    }

    @Test
    @DisplayName("创建模板 - 成功")
    void testCreateTemplate_Success() {
        when(templateMapper.findByCode("ORDER_CREATE")).thenReturn(null);
        when(templateMapper.insert(any(MessageTemplate.class))).thenAnswer(invocation -> {
            MessageTemplate template = invocation.getArgument(0);
            template.setId(1L);
            return 1;
        });

        MessageTemplateDTO result = templateService.createTemplate(testRequest, 1L);

        assertNotNull(result);
        assertEquals("订单创建通知", result.getName());
        assertEquals("ORDER_CREATE", result.getCode());
    }

    @Test
    @DisplayName("获取模板详情 - 成功")
    void testGetTemplateById_Success() {
        when(templateMapper.selectById(1L)).thenReturn(testTemplate);

        MessageTemplateDTO result = templateService.getTemplateById(1L);

        assertNotNull(result);
        assertEquals("订单创建通知", result.getName());
    }

    @Test
    @DisplayName("根据编码获取模板 - 成功")
    void testGetTemplateByCode_Success() {
        when(templateMapper.findByCode("ORDER_CREATE")).thenReturn(testTemplate);

        MessageTemplateDTO result = templateService.getTemplateByCode("ORDER_CREATE");

        assertNotNull(result);
        assertEquals("ORDER_CREATE", result.getCode());
    }

    @Test
    @DisplayName("获取所有模板 - 成功")
    void testGetAllTemplates_Success() {
        List<MessageTemplate> templates = Arrays.asList(testTemplate);
        when(templateMapper.findAllNotDeleted()).thenReturn(templates);

        List<MessageTemplateDTO> result = templateService.getAllTemplates();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("更新模板 - 成功")
    void testUpdateTemplate_Success() {
        when(templateMapper.selectById(1L)).thenReturn(testTemplate);
        when(templateMapper.updateById(any(MessageTemplate.class))).thenReturn(1);

        CreateTemplateRequest updateRequest = CreateTemplateRequest.builder()
                .name("更新后的模板")
                .code("ORDER_CREATE")
                .type("order")
                .title("新标题")
                .content("新内容")
                .build();

        MessageTemplateDTO result = templateService.updateTemplate(1L, updateRequest);

        assertNotNull(result);
        verify(templateMapper, times(1)).updateById(any(MessageTemplate.class));
    }

    @Test
    @DisplayName("删除模板 - 成功")
    void testDeleteTemplate_Success() {
        when(templateMapper.selectById(1L)).thenReturn(testTemplate);
        when(templateMapper.updateById(any(MessageTemplate.class))).thenReturn(1);

        templateService.deleteTemplate(1L);

        assertTrue(testTemplate.getIsDeleted());
        verify(templateMapper, times(1)).updateById(any(MessageTemplate.class));
    }

    @Test
    @DisplayName("切换模板状态 - 成功")
    void testToggleTemplateStatus_Success() {
        when(templateMapper.selectById(1L)).thenReturn(testTemplate);
        when(templateMapper.updateById(any(MessageTemplate.class))).thenReturn(1);

        templateService.toggleTemplateStatus(1L, "inactive");

        assertEquals("inactive", testTemplate.getStatus());
    }

    @Test
    @DisplayName("预览模板 - 成功")
    void testPreviewTemplate_Success() {
        when(templateMapper.selectById(1L)).thenReturn(testTemplate);

        Map<String, String> variables = new HashMap<>();
        variables.put("userName", "张三");
        variables.put("orderNo", "ORD123456");
        variables.put("amount", "99.00");

        String result = templateService.previewTemplate(1L, variables);

        assertTrue(result.contains("张三"));
        assertTrue(result.contains("ORD123456"));
        assertTrue(result.contains("99.00"));
    }

    @Test
    @DisplayName("渲染模板 - 成功")
    void testRenderTemplate_Success() {
        String template = "尊敬的{userName}，您的订单{orderNo}已创建成功。";
        Map<String, String> variables = new HashMap<>();
        variables.put("userName", "李四");
        variables.put("orderNo", "ORD789");

        String result = templateService.renderTemplate(template, variables);

        assertEquals("尊敬的李四，您的订单ORD789已创建成功。", result);
    }
}
