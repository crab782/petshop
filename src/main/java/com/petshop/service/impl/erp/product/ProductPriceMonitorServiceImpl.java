package com.petshop.service.impl.erp.product;

import com.petshop.entity.ProductPriceMonitor;
import com.petshop.service.impl.erp.product.ProductPriceMonitorServiceImpl;


import com.petshop.service.erp.product.ProductPriceMonitorService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ProductPriceMonitorServiceImpl implements ProductPriceMonitorService {

    @Override
    public ApiResponse<Map<String, Object>> getProductPriceMonitorPage(Long productId, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ProductPriceMonitor> getProductPriceMonitorDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ProductPriceMonitor> createProductPriceMonitor(ProductPriceMonitor productPriceMonitor) {
        return null;
    }

    @Override
    public ApiResponse<String> recordPriceChange(Long productId, Double oldPrice, Double newPrice, String reason) {
        return null;
    }

    @Override
    public ApiResponse<List<ProductPriceMonitor>> getPriceTrend(Long productId, Integer days) {
        return List.of();
    }

    @Override
    public ApiResponse<List<ProductPriceMonitor>> getPriceAbnormalProducts(Double threshold) {
        return List.of();
    }

    @Override
    public ApiResponse<Double> getAveragePrice(Long productId, Integer days) {
        return null;
    }

    @Override
    public ApiResponse<Double> getCurrentPrice(Long productId) {
        return null;
    }

    @Override
    public ApiResponse<String> batchRecordPrices(List<ProductPriceMonitor> priceRecords) {
        return null;
    }
}
