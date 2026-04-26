package com.petshop.service.bi;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiRecommendationDTO;
import com.petshop.entity.bi.BiRecommendation;

import java.util.List;

public interface BiRecommendationService {

    /**
     * 获取运营建议
     */
    List<BiRecommendation> getOperationalRecommendations();

    /**
     * 获取营销建议
     */
    List<BiRecommendation> getMarketingRecommendations();

    /**
     * 获取产品优化建议
     */
    List<BiRecommendation> getProductOptimizationSuggestions();

    /**
     * 获取店铺管理建议
     */
    List<BiRecommendation> getShopManagementSuggestions();

    /**
     * 获取所有建议
     */
    Page<BiRecommendation> getRecommendations(Page<BiRecommendation> page, String type, String businessDomain, String status);

    /**
     * 获取建议详情
     */
    BiRecommendation getRecommendationById(Long id);

    /**
     * 提交反馈
     */
    void submitFeedback(Long recommendationId, String feedback);

    /**
     * 采纳建议
     */
    void adoptRecommendation(Long recommendationId, String adoptedBy);

    /**
     * 生成建议
     */
    void generateRecommendations();
}
