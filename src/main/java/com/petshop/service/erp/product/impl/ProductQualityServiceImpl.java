package com.petshop.service.erp.product.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductQuality;
import com.petshop.mapper.erp.product.ProductQualityMapper;
import com.petshop.service.erp.product.ProductQualityService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 商品质量管理 Service 实现类
 */
@Service
public class ProductQualityServiceImpl extends ServiceImpl<ProductQualityMapper, ProductQuality> implements ProductQualityService {

    @Autowired
    private ProductQualityMapper productQualityMapper;

    @Override
    public ApiResponse<Map<String, Object>> getProductQualityPage(Long productId, Integer qualityType, Integer status, Integer pageNum, Integer pageSize) {
        Page<ProductQuality> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ProductQuality> wrapper = new LambdaQueryWrapper<>();
        
        if (productId != null) {
            wrapper.eq(ProductQuality::getProductId, productId);
        }
        if (qualityType != null) {
            wrapper.eq(ProductQuality::getQualityType, qualityType);
        }
        if (status != null) {
            wrapper.eq(ProductQuality::getStatus, status);
        }
        wrapper.orderByDesc(ProductQuality::getCreatedAt);
        
        Page<ProductQuality> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ProductQuality> getProductQualityDetail(Long id) {
        ProductQuality productQuality = this.getById(id);
        if (productQuality == null) {
            return ApiResponse.error("商品质检记录不存在");
        }
        return ApiResponse.success(productQuality);
    }

    @Override
    public ApiResponse<ProductQuality> createProductQuality(ProductQuality productQuality) {
        productQuality.setCreatedAt(LocalDateTime.now());
        productQuality.setUpdatedAt(LocalDateTime.now());
        this.save(productQuality);
        return ApiResponse.success(productQuality);
    }

    @Override
    public ApiResponse<String> updateQualityResult(Long id, Integer result, String remark, Long inspectorId) {
        ProductQuality productQuality = this.getById(id);
        if (productQuality == null) {
            return ApiResponse.error("商品质检记录不存在");
        }
        
        productQuality.setResult(result);
        productQuality.setRemark(remark);
        productQuality.setInspectorId(inspectorId);
        productQuality.setInspectTime(LocalDateTime.now());
        productQuality.setStatus(1);
        productQuality.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(productQuality);
        
        return ApiResponse.success("质检结果已更新");
    }

    @Override
    public ApiResponse<List<ProductQuality>> getProductQualityHistory(Long productId) {
        LambdaQueryWrapper<ProductQuality> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductQuality::getProductId, productId)
                .orderByDesc(ProductQuality::getCreatedAt);
        List<ProductQuality> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<ProductQuality>> getPendingQualityChecks() {
        LambdaQueryWrapper<ProductQuality> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductQuality::getStatus, 0)
                .orderByAsc(ProductQuality::getCreatedAt);
        List<ProductQuality> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Double> getQualityPassRate(Long productId) {
        LambdaQueryWrapper<ProductQuality> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductQuality::getProductId, productId)
                .eq(ProductQuality::getStatus, 1);
        Long totalCount = this.count(wrapper);
        
        if (totalCount == 0) {
            return ApiResponse.success(0.0);
        }
        
        LambdaQueryWrapper<ProductQuality> passWrapper = new LambdaQueryWrapper<>();
        passWrapper.eq(ProductQuality::getProductId, productId)
                .eq(ProductQuality::getStatus, 1)
                .eq(ProductQuality::getResult, 1);
        Long passCount = this.count(passWrapper);
        
        double passRate = (double) passCount / totalCount * 100;
        return ApiResponse.success(Math.round(passRate * 100.0) / 100.0);
    }

    @Override
    public ApiResponse<String> batchCreateQualityRecords(List<Long> productIds) {
        for (Long productId : productIds) {
            ProductQuality productQuality = new ProductQuality();
            productQuality.setProductId(productId);
            productQuality.setStatus(0);
            productQuality.setCreatedAt(LocalDateTime.now());
            productQuality.setUpdatedAt(LocalDateTime.now());
            this.save(productQuality);
        }
        return ApiResponse.success("批量创建质检记录成功");
    }

    @Override
    public ApiResponse<ProductQuality> updateProductQuality(ProductQuality productQuality) {
        if (productQuality == null || productQuality.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }
        ProductQuality exist = this.getById(productQuality.getId());
        if (exist == null) {
            return ApiResponse.error(404, "商品质检记录不存在");
        }
        productQuality.setUpdatedAt(LocalDateTime.now());
        this.updateById(productQuality);
        return ApiResponse.success(productQuality);
    }

    @Override
    public ApiResponse<String> deleteProductQuality(Long id) {
        ProductQuality productQuality = this.getById(id);
        if (productQuality == null) {
            return ApiResponse.error(404, "商品质检记录不存在");
        }
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<String> submitQualityResult(Long id, Boolean passed, Double score, String description, String reportUrl) {
        ProductQuality productQuality = this.getById(id);
        if (productQuality == null) {
            return ApiResponse.error(404, "商品质检记录不存在");
        }
        productQuality.setPassed(passed);
        productQuality.setScore(score);
        productQuality.setDescription(description);
        productQuality.setReportUrl(reportUrl);
        productQuality.setInspectTime(LocalDateTime.now());
        productQuality.setStatus(1);
        productQuality.setUpdatedAt(LocalDateTime.now());
        this.updateById(productQuality);
        return ApiResponse.success("质检结果已提交");
    }

    @Override
    public ApiResponse<Map<String, Object>> getQualityStatistics(Long productId) {
        LambdaQueryWrapper<ProductQuality> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductQuality::getProductId, productId);
        Long total = this.count(wrapper);

        LambdaQueryWrapper<ProductQuality> passWrapper = new LambdaQueryWrapper<>();
        passWrapper.eq(ProductQuality::getProductId, productId).eq(ProductQuality::getPassed, true);
        Long passCount = this.count(passWrapper);

        LambdaQueryWrapper<ProductQuality> pendingWrapper = new LambdaQueryWrapper<>();
        pendingWrapper.eq(ProductQuality::getProductId, productId).eq(ProductQuality::getStatus, 0);
        Long pendingCount = this.count(pendingWrapper);

        double passRate = total > 0 ? (double) passCount / total * 100 : 0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", total);
        stats.put("passCount", passCount);
        stats.put("pendingCount", pendingCount);
        stats.put("passRate", Math.round(passRate * 100.0) / 100.0);
        return ApiResponse.success(stats);
    }

    @Override
    public ApiResponse<List<ProductQuality>> getUnqualifiedProducts() {
        LambdaQueryWrapper<ProductQuality> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductQuality::getPassed, false)
                .eq(ProductQuality::getStatus, 1)
                .orderByDesc(ProductQuality::getCreatedAt);
        List<ProductQuality> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
