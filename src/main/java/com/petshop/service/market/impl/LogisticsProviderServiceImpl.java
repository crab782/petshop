package com.petshop.service.market.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.LogisticsProvider;
import com.petshop.mapper.erp.supply.LogisticsProviderMapper;
import com.petshop.service.market.LogisticsProviderService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional(rollbackFor = Exception.class)
public class LogisticsProviderServiceImpl extends ServiceImpl<LogisticsProviderMapper, LogisticsProvider> implements LogisticsProviderService {

    @Override
    public ApiResponse<Map<String, Object>> getProviderPage(String keyword, Integer logisticsType, Integer cooperationStatus, Integer pageNum, Integer pageSize) {
        Page<LogisticsProvider> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<LogisticsProvider> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(LogisticsProvider::getProviderName, keyword)
                    .or().like(LogisticsProvider::getProviderCode, keyword)
                    .or().like(LogisticsProvider::getContactPerson, keyword));
        }
        
        if (logisticsType != null) {
            wrapper.eq(LogisticsProvider::getLogisticsType, logisticsType);
        }
        
        if (cooperationStatus != null) {
            wrapper.eq(LogisticsProvider::getCooperationStatus, cooperationStatus);
        }
        
        wrapper.orderByDesc(LogisticsProvider::getCreatedAt);
        
        Page<LogisticsProvider> result = this.page(page, wrapper);
        
        Map<String, Object> data = new HashMap<>();
        data.put("list", result.getRecords());
        data.put("total", result.getTotal());
        data.put("pageNum", result.getCurrent());
        data.put("pageSize", result.getSize());
        
        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<LogisticsProvider> getProviderDetail(Long id) {
        LogisticsProvider provider = this.getById(id);
        if (provider == null) {
            return ApiResponse.error("物流服务商不存在");
        }
        return ApiResponse.success(provider);
    }

    @Override
    public ApiResponse<LogisticsProvider> submitApplication(LogisticsProvider provider) {
        provider.setCooperationStatus(0);
        provider.setCreatedAt(LocalDateTime.now());
        provider.setUpdatedAt(LocalDateTime.now());
        provider.setTotalShipmentCount(0);
        provider.setOnTimeRate(BigDecimal.ZERO);
        provider.setDamageRate(BigDecimal.ZERO);
        provider.setComplaintRate(BigDecimal.ZERO);
        provider.setServiceScore(BigDecimal.ZERO);
        
        this.save(provider);
        
        log.info("物流服务商入驻申请提交成功: {}", provider.getProviderName());
        return ApiResponse.success(provider);
    }

    @Override
    public ApiResponse<LogisticsProvider> auditProvider(Long id, Integer cooperationStatus, String auditRemark) {
        LogisticsProvider provider = this.getById(id);
        if (provider == null) {
            return ApiResponse.error("物流服务商不存在");
        }
        
        provider.setCooperationStatus(cooperationStatus);
        provider.setRemark(auditRemark);
        provider.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(provider);
        
        log.info("物流服务商审核完成: {}, 状态: {}", provider.getProviderName(), cooperationStatus);
        return ApiResponse.success(provider);
    }

    @Override
    public ApiResponse<String> updateProviderStatus(Long id, Integer cooperationStatus) {
        LogisticsProvider provider = this.getById(id);
        if (provider == null) {
            return ApiResponse.error("物流服务商不存在");
        }
        
        provider.setCooperationStatus(cooperationStatus);
        provider.setUpdatedAt(LocalDateTime.now());
        this.updateById(provider);
        
        return ApiResponse.success("状态更新成功");
    }

    @Override
    public ApiResponse<String> deleteProvider(Long id) {
        LogisticsProvider provider = this.getById(id);
        if (provider == null) {
            return ApiResponse.error("物流服务商不存在");
        }
        
        this.removeById(id);
        
        log.info("物流服务商删除成功: {}", provider.getProviderName());
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<List<LogisticsProvider>> getAvailableProviders(Integer logisticsType, String serviceArea) {
        LambdaQueryWrapper<LogisticsProvider> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LogisticsProvider::getCooperationStatus, 1);
        
        if (logisticsType != null) {
            wrapper.eq(LogisticsProvider::getLogisticsType, logisticsType);
        }
        
        if (serviceArea != null && !serviceArea.trim().isEmpty()) {
            wrapper.like(LogisticsProvider::getServiceAreas, serviceArea);
        }
        
        wrapper.orderByDesc(LogisticsProvider::getServiceScore);
        
        List<LogisticsProvider> providers = this.list(wrapper);
        return ApiResponse.success(providers);
    }

    @Override
    public ApiResponse<LogisticsProvider> autoAssignProvider(Long orderId, String deliveryAddress, Integer logisticsType) {
        LambdaQueryWrapper<LogisticsProvider> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LogisticsProvider::getCooperationStatus, 1);
        
        if (logisticsType != null) {
            wrapper.eq(LogisticsProvider::getLogisticsType, logisticsType);
        }
        
        wrapper.orderByDesc(LogisticsProvider::getServiceScore);
        wrapper.orderByAsc(LogisticsProvider::getAvgDeliveryTime);
        wrapper.last("LIMIT 1");
        
        LogisticsProvider provider = this.getOne(wrapper);
        
        if (provider == null) {
            return ApiResponse.error("没有可用的物流服务商");
        }
        
        log.info("订单 {} 自动分配物流服务商: {}", orderId, provider.getProviderName());
        return ApiResponse.success(provider);
    }

    @Override
    public ApiResponse<Map<String, Object>> calculateShippingFee(Long providerId, BigDecimal weight, String destination) {
        LogisticsProvider provider = this.getById(providerId);
        if (provider == null) {
            return ApiResponse.error("物流服务商不存在");
        }
        
        BigDecimal baseFreight = provider.getBaseFreight();
        BigDecimal additionalFreight = provider.getAdditionalFreight();
        
        BigDecimal additionalWeight = weight.subtract(BigDecimal.ONE);
        if (additionalWeight.compareTo(BigDecimal.ZERO) < 0) {
            additionalWeight = BigDecimal.ZERO;
        }
        
        BigDecimal additionalFee = additionalFreight.multiply(additionalWeight);
        BigDecimal totalFee = baseFreight.add(additionalFee);
        
        Map<String, Object> result = new HashMap<>();
        result.put("providerId", providerId);
        result.put("providerName", provider.getProviderName());
        result.put("weight", weight);
        result.put("baseFreight", baseFreight);
        result.put("additionalFee", additionalFee);
        result.put("totalFee", totalFee.setScale(2, RoundingMode.HALF_UP));
        result.put("avgDeliveryTime", provider.getAvgDeliveryTime());
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getProviderStatistics(Long providerId) {
        LogisticsProvider provider = this.getById(providerId);
        if (provider == null) {
            return ApiResponse.error("物流服务商不存在");
        }
        
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("providerId", providerId);
        statistics.put("providerName", provider.getProviderName());
        statistics.put("totalShipmentCount", provider.getTotalShipmentCount());
        statistics.put("onTimeRate", provider.getOnTimeRate());
        statistics.put("damageRate", provider.getDamageRate());
        statistics.put("complaintRate", provider.getComplaintRate());
        statistics.put("serviceScore", provider.getServiceScore());
        statistics.put("cooperationStatus", provider.getCooperationStatus());
        
        return ApiResponse.success(statistics);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getProviderRanking(String sortBy, Integer limit) {
        LambdaQueryWrapper<LogisticsProvider> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LogisticsProvider::getCooperationStatus, 1);
        
        if ("serviceScore".equals(sortBy)) {
            wrapper.orderByDesc(LogisticsProvider::getServiceScore);
        } else if ("onTimeRate".equals(sortBy)) {
            wrapper.orderByDesc(LogisticsProvider::getOnTimeRate);
        } else if ("totalShipmentCount".equals(sortBy)) {
            wrapper.orderByDesc(LogisticsProvider::getTotalShipmentCount);
        } else {
            wrapper.orderByDesc(LogisticsProvider::getServiceScore);
        }
        
        wrapper.last("LIMIT " + limit);
        
        List<LogisticsProvider> providers = this.list(wrapper);
        
        List<Map<String, Object>> ranking = providers.stream().map(p -> {
            Map<String, Object> item = new HashMap<>();
            item.put("providerId", p.getId());
            item.put("providerName", p.getProviderName());
            item.put("providerLogo", p.getProviderLogo());
            item.put("serviceScore", p.getServiceScore());
            item.put("onTimeRate", p.getOnTimeRate());
            item.put("totalShipmentCount", p.getTotalShipmentCount());
            return item;
        }).collect(Collectors.toList());
        
        return ApiResponse.success(ranking);
    }

    @Override
    public ApiResponse<String> updateProviderRating(Long providerId, BigDecimal rating) {
        LogisticsProvider provider = this.getById(providerId);
        if (provider == null) {
            return ApiResponse.error("物流服务商不存在");
        }
        
        BigDecimal currentScore = provider.getServiceScore();
        BigDecimal newScore = currentScore.add(rating).divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
        
        provider.setServiceScore(newScore);
        provider.setUpdatedAt(LocalDateTime.now());
        this.updateById(provider);
        
        return ApiResponse.success("评分更新成功");
    }

    @Override
    public ApiResponse<List<LogisticsProvider>> getColdChainProviders() {
        LambdaQueryWrapper<LogisticsProvider> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LogisticsProvider::getCooperationStatus, 1);
        wrapper.eq(LogisticsProvider::getSupportColdChain, 1);
        wrapper.orderByDesc(LogisticsProvider::getServiceScore);
        
        List<LogisticsProvider> providers = this.list(wrapper);
        return ApiResponse.success(providers);
    }

    @Override
    public ApiResponse<List<LogisticsProvider>> getCodProviders() {
        LambdaQueryWrapper<LogisticsProvider> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LogisticsProvider::getCooperationStatus, 1);
        wrapper.eq(LogisticsProvider::getSupportCod, 1);
        wrapper.orderByDesc(LogisticsProvider::getServiceScore);
        
        List<LogisticsProvider> providers = this.list(wrapper);
        return ApiResponse.success(providers);
    }

    @Override
    public ApiResponse<Map<String, Object>> compareProviders(List<Long> providerIds) {
        List<LogisticsProvider> providers = this.listByIds(providerIds);
        
        if (providers.isEmpty()) {
            return ApiResponse.error("未找到物流服务商");
        }
        
        Map<String, Object> comparison = new HashMap<>();
        comparison.put("providers", providers);
        
        BigDecimal avgServiceScore = providers.stream()
                .map(LogisticsProvider::getServiceScore)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(providers.size()), 2, RoundingMode.HALF_UP);
        
        BigDecimal avgOnTimeRate = providers.stream()
                .map(LogisticsProvider::getOnTimeRate)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(providers.size()), 2, RoundingMode.HALF_UP);
        
        BigDecimal avgDeliveryTime = BigDecimal.valueOf(
                providers.stream()
                        .mapToInt(LogisticsProvider::getAvgDeliveryTime)
                        .average()
                        .orElse(0)
        );
        
        comparison.put("avgServiceScore", avgServiceScore);
        comparison.put("avgOnTimeRate", avgOnTimeRate);
        comparison.put("avgDeliveryTime", avgDeliveryTime);
        
        LogisticsProvider bestProvider = providers.stream()
                .max(Comparator.comparing(LogisticsProvider::getServiceScore))
                .orElse(null);
        
        comparison.put("recommendedProvider", bestProvider);
        
        return ApiResponse.success(comparison);
    }
}
