package com.petshop.service.bi;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiRecommendationDTO;
import com.petshop.entity.bi.BiRecommendation;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.bi.BiRecommendationMapper;
import com.petshop.service.bi.impl.BiRecommendationServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * BI 建议服务测试
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 建议服务测试")
class BiRecommendationServiceTest {

    @Mock
    private BiRecommendationMapper biRecommendationMapper;

    @InjectMocks
    private BiRecommendationServiceImpl biRecommendationService;

    private BiRecommendation testRecommendation;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testRecommendation = new BiRecommendation();
        testRecommendation.setId(1L);
        testRecommendation.setType("OPERATIONAL");
        testRecommendation.setBusinessDomain("OPERATION");
        testRecommendation.setTitle("优化服务流程");
        testRecommendation.setContent("根据数据分析，当前服务流程存在优化空间");
        testRecommendation.setSuggestion("建议简化预约流程，减少客户等待时间");
        testRecommendation.setPriority("HIGH");
        testRecommendation.setStatus("PENDING");
    }

    @Test
    @DisplayName("获取运营建议 - 成功")
    void testGetOperationalRecommendations_Success() {
        List<BiRecommendation> recommendations = new ArrayList<>();
        recommendations.add(testRecommendation);

        when(biRecommendationMapper.selectList(any()))
                .thenReturn(recommendations);

        List<BiRecommendation> result = biRecommendationService.getOperationalRecommendations();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("优化服务流程", result.get(0).getTitle());
    }

    @Test
    @DisplayName("获取营销建议 - 成功")
    void testGetMarketingRecommendations_Success() {
        List<BiRecommendation> recommendations = new ArrayList<>();
        testRecommendation.setType("MARKETING");
        recommendations.add(testRecommendation);

        when(biRecommendationMapper.selectList(any()))
                .thenReturn(recommendations);

        List<BiRecommendation> result = biRecommendationService.getMarketingRecommendations();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取产品优化建议 - 成功")
    void testGetProductOptimizationSuggestions_Success() {
        List<BiRecommendation> recommendations = new ArrayList<>();
        testRecommendation.setType("PRODUCT_OPTIMIZATION");
        recommendations.add(testRecommendation);

        when(biRecommendationMapper.selectList(any()))
                .thenReturn(recommendations);

        List<BiRecommendation> result = biRecommendationService.getProductOptimizationSuggestions();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取店铺管理建议 - 成功")
    void testGetShopManagementSuggestions_Success() {
        List<BiRecommendation> recommendations = new ArrayList<>();
        testRecommendation.setType("SHOP_MANAGEMENT");
        recommendations.add(testRecommendation);

        when(biRecommendationMapper.selectList(any()))
                .thenReturn(recommendations);

        List<BiRecommendation> result = biRecommendationService.getShopManagementSuggestions();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("分页获取建议 - 成功")
    void testGetRecommendations_Success() {
        Page<BiRecommendation> page = new Page<>(1, 10);
        List<BiRecommendation> recommendations = new ArrayList<>();
        recommendations.add(testRecommendation);

        Page<BiRecommendation> mockPage = new Page<>(1, 10);
        mockPage.setRecords(recommendations);
        mockPage.setTotal(1);

        when(biRecommendationMapper.selectPage(any(Page.class), any()))
                .thenReturn(mockPage);

        Page<BiRecommendation> result = biRecommendationService.getRecommendations(
                page, "OPERATIONAL", null, "PENDING"
        );

        assertNotNull(result);
        assertEquals(1, result.getTotal());
    }

    @Test
    @DisplayName("获取建议详情 - 成功")
    void testGetRecommendationById_Success() {
        when(biRecommendationMapper.selectById(1L)).thenReturn(testRecommendation);

        BiRecommendation result = biRecommendationService.getRecommendationById(1L);

        assertNotNull(result);
        assertEquals("优化服务流程", result.getTitle());
    }

    @Test
    @DisplayName("获取建议详情 - 不存在")
    void testGetRecommendationById_NotFound() {
        when(biRecommendationMapper.selectById(999L)).thenReturn(null);

        assertThrows(BusinessException.class, () -> {
            biRecommendationService.getRecommendationById(999L);
        });
    }

    @Test
    @DisplayName("提交反馈 - 成功")
    void testSubmitFeedback_Success() {
        when(biRecommendationMapper.selectById(1L)).thenReturn(testRecommendation);
        when(biRecommendationMapper.updateById(any())).thenReturn(1);

        biRecommendationService.submitFeedback(1L, "很好的建议");

        verify(biRecommendationMapper).updateById(any(BiRecommendation.class));
    }

    @Test
    @DisplayName("采纳建议 - 成功")
    void testAdoptRecommendation_Success() {
        when(biRecommendationMapper.selectById(1L)).thenReturn(testRecommendation);
        when(biRecommendationMapper.updateById(any())).thenReturn(1);

        biRecommendationService.adoptRecommendation(1L, "admin");

        verify(biRecommendationMapper).updateById(any(BiRecommendation.class));
        assertEquals("ADOPTED", testRecommendation.getStatus());
    }

    @Test
    @DisplayName("生成建议 - 成功")
    void testGenerateRecommendations_Success() {
        when(biRecommendationMapper.insert(any())).thenReturn(1);

        assertDoesNotThrow(() -> {
            biRecommendationService.generateRecommendations();
        });

        verify(biRecommendationMapper, atLeastOnce()).insert(any(BiRecommendation.class));
    }

    @Test
    @DisplayName("拒绝建议 - 成功")
    void testRejectRecommendation_Success() {
        when(biRecommendationMapper.selectById(1L)).thenReturn(testRecommendation);
        when(biRecommendationMapper.updateById(any())).thenReturn(1);

        biRecommendationService.rejectRecommendation(1L, "不采纳");

        verify(biRecommendationMapper).updateById(any(BiRecommendation.class));
        assertEquals("REJECTED", testRecommendation.getStatus());
    }

    @Test
    @DisplayName("删除建议 - 成功")
    void testDeleteRecommendation_Success() {
        when(biRecommendationMapper.deleteById(1L)).thenReturn(1);

        biRecommendationService.deleteRecommendation(1L);

        verify(biRecommendationMapper).deleteById(1L);
    }

    @Test
    @DisplayName("批量采纳建议 - 成功")
    void testBatchAdoptRecommendations_Success() {
        List<Long> ids = Arrays.asList(1L, 2L, 3L);
        when(biRecommendationMapper.selectBatchIds(ids)).thenReturn(Arrays.asList(testRecommendation));

        biRecommendationService.batchAdoptRecommendations(ids, "admin");

        verify(biRecommendationMapper, atLeastOnce()).updateById(any(BiRecommendation.class));
    }

    @Test
    @DisplayName("获取建议统计 - 成功")
    void testGetRecommendationStatistics_Success() {
        when(biRecommendationMapper.selectCount(any())).thenReturn(50L);

        Map<String, Object> stats = biRecommendationService.getRecommendationStatistics();

        assertNotNull(stats);
        assertTrue(stats.containsKey("total"));
        assertTrue(stats.containsKey("byType"));
        assertTrue(stats.containsKey("byStatus"));
    }

    @Test
    @DisplayName("获取高优先级建议 - 成功")
    void testGetHighPriorityRecommendations_Success() {
        List<BiRecommendation> recommendations = new ArrayList<>();
        testRecommendation.setPriority("HIGH");
        recommendations.add(testRecommendation);

        when(biRecommendationMapper.selectList(any())).thenReturn(recommendations);

        List<BiRecommendation> result = biRecommendationService.getHighPriorityRecommendations();

        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals("HIGH", result.get(0).getPriority());
    }

    @Test
    @DisplayName("创建建议 - 成功")
    void testCreateRecommendation_Success() {
        BiRecommendationDTO dto = new BiRecommendationDTO();
        dto.setType("OPERATIONAL");
        dto.setTitle("新建议");
        dto.setContent("测试内容");
        dto.setSuggestion("测试建议");

        when(biRecommendationMapper.insert(any())).thenReturn(1);

        BiRecommendation result = biRecommendationService.createRecommendation(dto);

        assertNotNull(result);
        verify(biRecommendationMapper).insert(any(BiRecommendation.class));
    }

    @Test
    @DisplayName("更新建议 - 成功")
    void testUpdateRecommendation_Success() {
        when(biRecommendationMapper.selectById(1L)).thenReturn(testRecommendation);
        when(biRecommendationMapper.updateById(any())).thenReturn(1);

        BiRecommendationDTO dto = new BiRecommendationDTO();
        dto.setTitle("更新后的标题");

        BiRecommendation result = biRecommendationService.updateRecommendation(1L, dto);

        assertNotNull(result);
        verify(biRecommendationMapper).updateById(any(BiRecommendation.class));
    }
}
