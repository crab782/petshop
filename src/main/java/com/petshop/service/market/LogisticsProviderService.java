package com.petshop.service.market;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.LogisticsProvider;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface LogisticsProviderService extends IService<LogisticsProvider> {

    ApiResponse<Map<String, Object>> getProviderPage(String keyword, Integer logisticsType, Integer cooperationStatus, Integer pageNum, Integer pageSize);

    ApiResponse<LogisticsProvider> getProviderDetail(Long id);

    ApiResponse<LogisticsProvider> submitApplication(LogisticsProvider provider);

    ApiResponse<LogisticsProvider> auditProvider(Long id, Integer cooperationStatus, String auditRemark);

    ApiResponse<String> updateProviderStatus(Long id, Integer cooperationStatus);

    ApiResponse<String> deleteProvider(Long id);

    ApiResponse<List<LogisticsProvider>> getAvailableProviders(Integer logisticsType, String serviceArea);

    ApiResponse<LogisticsProvider> autoAssignProvider(Long orderId, String deliveryAddress, Integer logisticsType);

    ApiResponse<Map<String, Object>> calculateShippingFee(Long providerId, BigDecimal weight, String destination);

    ApiResponse<Map<String, Object>> getProviderStatistics(Long providerId);

    ApiResponse<List<Map<String, Object>>> getProviderRanking(String sortBy, Integer limit);

    ApiResponse<String> updateProviderRating(Long providerId, BigDecimal rating);

    ApiResponse<List<LogisticsProvider>> getColdChainProviders();

    ApiResponse<List<LogisticsProvider>> getCodProviders();

    ApiResponse<Map<String, Object>> compareProviders(List<Long> providerIds);
}
