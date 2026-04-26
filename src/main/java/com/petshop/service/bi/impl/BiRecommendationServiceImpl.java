package com.petshop.service.bi.impl;

import cn.hutool.core.date.DateUtil;
import cn.hutool.core.util.RandomUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiRecommendationDTO;
import com.petshop.entity.bi.BiRecommendation;
import com.petshop.mapper.bi.BiRecommendationMapper;
import com.petshop.service.bi.BiRecommendationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiRecommendationServiceImpl implements BiRecommendationService {

    private final BiRecommendationMapper biRecommendationMapper;

    @Override
    public List<BiRecommendation> getOperationalRecommendations() {
        LambdaQueryWrapper<BiRecommendation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BiRecommendation::getRecommendationType, "OPERATIONAL")
                .eq(BiRecommendation::getStatus, "PENDING")
                .orderByDesc(BiRecommendation::getPriority)
                .orderByDesc(BiRecommendation::getGeneratedAt);
        return biRecommendationMapper.selectList(wrapper);
    }

    @Override
    public List<BiRecommendation> getMarketingRecommendations() {
        LambdaQueryWrapper<BiRecommendation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BiRecommendation::getRecommendationType, "MARKETING")
                .eq(BiRecommendation::getStatus, "PENDING")
                .orderByDesc(BiRecommendation::getPriority)
                .orderByDesc(BiRecommendation::getGeneratedAt);
        return biRecommendationMapper.selectList(wrapper);
    }

    @Override
    public List<BiRecommendation> getProductOptimizationSuggestions() {
        LambdaQueryWrapper<BiRecommendation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BiRecommendation::getRecommendationType, "PRODUCT_OPTIMIZATION")
                .eq(BiRecommendation::getStatus, "PENDING")
                .orderByDesc(BiRecommendation::getPriority)
                .orderByDesc(BiRecommendation::getGeneratedAt);
        return biRecommendationMapper.selectList(wrapper);
    }

    @Override
    public List<BiRecommendation> getShopManagementSuggestions() {
        LambdaQueryWrapper<BiRecommendation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BiRecommendation::getRecommendationType, "SHOP_MANAGEMENT")
                .eq(BiRecommendation::getStatus, "PENDING")
                .orderByDesc(BiRecommendation::getPriority)
                .orderByDesc(BiRecommendation::getGeneratedAt);
        return biRecommendationMapper.selectList(wrapper);
    }

    @Override
    public Page<BiRecommendation> getRecommendations(Page<BiRecommendation> page, String type, String businessDomain, String status) {
        LambdaQueryWrapper<BiRecommendation> wrapper = new LambdaQueryWrapper<>();
        if (type != null && !type.isEmpty()) {
            wrapper.eq(BiRecommendation::getRecommendationType, type);
        }
        if (businessDomain != null && !businessDomain.isEmpty()) {
            wrapper.eq(BiRecommendation::getBusinessDomain, businessDomain);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(BiRecommendation::getStatus, status);
        }
        wrapper.orderByDesc(BiRecommendation::getPriority)
                .orderByDesc(BiRecommendation::getGeneratedAt);
        return biRecommendationMapper.selectPage(page, wrapper);
    }

    @Override
    public BiRecommendation getRecommendationById(Long id) {
        return biRecommendationMapper.selectById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void submitFeedback(Long recommendationId, String feedback) {
        BiRecommendation recommendation = biRecommendationMapper.selectById(recommendationId);
        if (recommendation == null) {
            throw new IllegalArgumentException("建议不存在");
        }
        recommendation.setFeedback(feedback);
        recommendation.setFeedbackAt(LocalDateTime.now());
        biRecommendationMapper.updateById(recommendation);
        log.info("提交建议反馈：recommendationId={}, feedback={}", recommendationId, feedback);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void adoptRecommendation(Long recommendationId, String adoptedBy) {
        BiRecommendation recommendation = biRecommendationMapper.selectById(recommendationId);
        if (recommendation == null) {
            throw new IllegalArgumentException("建议不存在");
        }
        recommendation.setStatus("ADOPTED");
        recommendation.setAdoptedAt(LocalDateTime.now());
        recommendation.setAdoptedBy(adoptedBy);
        biRecommendationMapper.updateById(recommendation);
        log.info("采纳建议：recommendationId={}, adoptedBy={}", recommendationId, adoptedBy);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateRecommendations() {
        log.info("开始生成 BI 建议...");
        
        List<BiRecommendation> recommendations = new ArrayList<>();
        
        // 生成运营建议
        recommendations.add(createRecommendation(
                "OPERATIONAL",
                "OPERATION",
                "优化服务流程",
                "根据数据分析，当前服务流程存在优化空间",
                "建议简化预约流程，减少客户等待时间",
                "HIGH",
                "提升客户满意度"
        ));
        
        // 生成营销建议
        recommendations.add(createRecommendation(
                "MARKETING",
                "MARKETING",
                "节假日促销策略",
                "即将到来的节假日是提升销售的好时机",
                "建议推出节日套餐和优惠活动",
                "MEDIUM",
                "提升销售额"
        ));
        
        // 生成产品优化建议
        recommendations.add(createRecommendation(
                "PRODUCT_OPTIMIZATION",
                "PRODUCT",
                "产品线优化",
                "部分产品销量持续低迷",
                "建议调整产品结构，增加热门产品库存",
                "HIGH",
                "优化库存周转"
        ));
        
        // 生成店铺管理建议
        recommendations.add(createRecommendation(
                "SHOP_MANAGEMENT",
                "MERCHANT",
                "店铺评分提升",
                "部分店铺评分低于平均水平",
                "建议加强店铺服务质量管理",
                "MEDIUM",
                "提升整体评分"
        ));
        
        recommendations.forEach(biRecommendationMapper::insert);
        log.info("生成{}条 BI 建议", recommendations.size());
    }

    private BiRecommendation createRecommendation(String type, String domain, String title, 
                                                   String content, String suggestion, 
                                                   String priorityLevel, String expectedImpact) {
        BiRecommendation recommendation = new BiRecommendation();
        recommendation.setRecommendationCode("REC" + System.currentTimeMillis() + RandomUtil.randomNumbers(4));
        recommendation.setRecommendationType(type);
        recommendation.setBusinessDomain(domain);
        recommendation.setTitle(title);
        recommendation.setContent(content);
        recommendation.setSuggestion(suggestion);
        recommendation.setPriorityLevel(priorityLevel);
        recommendation.setPriority("HIGH".equals(priorityLevel) ? 1 : "MEDIUM".equals(priorityLevel) ? 2 : 3);
        recommendation.setExpectedImpact(expectedImpact);
        recommendation.setImplementationDifficulty("MEDIUM");
        recommendation.setStatus("PENDING");
        recommendation.setGeneratedAt(LocalDateTime.now());
        recommendation.setExpiresAt(LocalDateTime.now().plusMonths(3));
        return recommendation;
    }
}
