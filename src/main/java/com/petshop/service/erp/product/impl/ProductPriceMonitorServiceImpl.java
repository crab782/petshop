package com.petshop.service.erp.product.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductPriceMonitor;
import com.petshop.mapper.erp.product.ProductPriceMonitorMapper;
import com.petshop.service.erp.product.ProductPriceMonitorService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 商品价格监控 Service 实现类
 */
@Service
public class ProductPriceMonitorServiceImpl extends ServiceImpl<ProductPriceMonitorMapper, ProductPriceMonitor> implements ProductPriceMonitorService {

    @Autowired
    private ProductPriceMonitorMapper productPriceMonitorMapper;

    @Override
    public ApiResponse<Map<String, Object>> getProductPriceMonitorPage(Long productId, Integer pageNum, Integer pageSize) {
        Page<ProductPriceMonitor> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ProductPriceMonitor> wrapper = new LambdaQueryWrapper<>();
        
        if (productId != null) {
            wrapper.eq(ProductPriceMonitor::getProductId, productId);
        }
        wrapper.orderByDesc(ProductPriceMonitor::getRecordTime);
        
        Page<ProductPriceMonitor> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ProductPriceMonitor> getProductPriceMonitorDetail(Long id) {
        ProductPriceMonitor productPriceMonitor = this.getById(id);
        if (productPriceMonitor == null) {
            return ApiResponse.error("商品价格监控记录不存在");
        }
        return ApiResponse.success(productPriceMonitor);
    }

    @Override
    public ApiResponse<ProductPriceMonitor> createProductPriceMonitor(ProductPriceMonitor productPriceMonitor) {
        productPriceMonitor.setRecordTime(LocalDateTime.now());
        productPriceMonitor.setCreatedAt(LocalDateTime.now());
        productPriceMonitor.setUpdatedAt(LocalDateTime.now());
        this.save(productPriceMonitor);
        return ApiResponse.success(productPriceMonitor);
    }

    @Override
    public ApiResponse<String> recordPriceChange(Long productId, Double oldPrice, Double newPrice, String reason) {
        ProductPriceMonitor productPriceMonitor = new ProductPriceMonitor();
        productPriceMonitor.setProductId(productId);
        productPriceMonitor.setOldPrice(oldPrice);
        productPriceMonitor.setNewPrice(newPrice);
        productPriceMonitor.setPriceChange(newPrice - oldPrice);
        productPriceMonitor.setChangeRate(oldPrice > 0 ? ((newPrice - oldPrice) / oldPrice * 100) : 0);
        productPriceMonitor.setChangeReason(reason);
        productPriceMonitor.setRecordTime(LocalDateTime.now());
        productPriceMonitor.setCreatedAt(LocalDateTime.now());
        productPriceMonitor.setUpdatedAt(LocalDateTime.now());
        
        this.save(productPriceMonitor);
        
        return ApiResponse.success("价格变更记录成功");
    }

    @Override
    public ApiResponse<List<ProductPriceMonitor>> getPriceTrend(Long productId, Integer days) {
        LocalDate startDate = LocalDate.now().minusDays(days);
        LambdaQueryWrapper<ProductPriceMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductPriceMonitor::getProductId, productId)
                .ge(ProductPriceMonitor::getRecordTime, startDate.atStartOfDay())
                .orderByAsc(ProductPriceMonitor::getRecordTime);
        List<ProductPriceMonitor> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<ProductPriceMonitor>> getPriceAbnormalProducts(Double threshold) {
        LambdaQueryWrapper<ProductPriceMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.gt(ProductPriceMonitor::getChangeRate, threshold)
                .or()
                .lt(ProductPriceMonitor::getChangeRate, -threshold)
                .orderByDesc(ProductPriceMonitor::getRecordTime);
        List<ProductPriceMonitor> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Double> getAveragePrice(Long productId, Integer days) {
        LocalDate startDate = LocalDate.now().minusDays(days);
        LambdaQueryWrapper<ProductPriceMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductPriceMonitor::getProductId, productId)
                .ge(ProductPriceMonitor::getRecordTime, startDate.atStartOfDay());
        List<ProductPriceMonitor> list = this.list(wrapper);
        
        if (list.isEmpty()) {
            return ApiResponse.success(0.0);
        }
        
        double total = list.stream()
                .mapToDouble(ProductPriceMonitor::getNewPrice)
                .sum();
        double average = total / list.size();
        
        return ApiResponse.success(Math.round(average * 100.0) / 100.0);
    }

    @Override
    public ApiResponse<Double> getCurrentPrice(Long productId) {
        LambdaQueryWrapper<ProductPriceMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductPriceMonitor::getProductId, productId)
                .orderByDesc(ProductPriceMonitor::getRecordTime);
        ProductPriceMonitor latest = this.getOne(wrapper);
        
        if (latest == null) {
            return ApiResponse.error("未找到价格记录");
        }
        
        return ApiResponse.success(latest.getNewPrice());
    }

    @Override
    public ApiResponse<String> batchRecordPrices(List<ProductPriceMonitor> priceRecords) {
        for (ProductPriceMonitor record : priceRecords) {
            record.setRecordTime(LocalDateTime.now());
            record.setCreatedAt(LocalDateTime.now());
            record.setUpdatedAt(LocalDateTime.now());
            record.setPriceChange(record.getNewPrice() - record.getOldPrice());
            record.setChangeRate(record.getOldPrice() > 0 ? ((record.getNewPrice() - record.getOldPrice()) / record.getOldPrice() * 100) : 0);
        }
        this.saveBatch(priceRecords);
        return ApiResponse.success("批量记录价格成功");
    }
}
