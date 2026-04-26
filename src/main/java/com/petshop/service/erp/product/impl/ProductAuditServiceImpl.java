package com.petshop.service.erp.product.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductAudit;
import com.petshop.mapper.erp.product.ProductAuditMapper;
import com.petshop.service.erp.product.ProductAuditService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 商品审核管理 Service 实现类
 */
@Service
public class ProductAuditServiceImpl extends ServiceImpl<ProductAuditMapper, ProductAudit> implements ProductAuditService {

    @Autowired
    private ProductAuditMapper productAuditMapper;

    @Override
    public ApiResponse<Map<String, Object>> getProductAuditPage(String keyword, Integer auditStatus, Long merchantId, Integer pageNum, Integer pageSize) {
        Page<ProductAudit> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ProductAudit> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(ProductAudit::getProductName, keyword)
                    .or().like(ProductAudit::getAuditReason, keyword));
        }
        if (auditStatus != null) {
            wrapper.eq(ProductAudit::getAuditStatus, auditStatus);
        }
        if (merchantId != null) {
            wrapper.eq(ProductAudit::getMerchantId, merchantId);
        }
        wrapper.orderByDesc(ProductAudit::getCreatedAt);
        
        Page<ProductAudit> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ProductAudit> getProductAuditDetail(Long id) {
        ProductAudit productAudit = this.getById(id);
        if (productAudit == null) {
            return ApiResponse.error("商品审核记录不存在");
        }
        return ApiResponse.success(productAudit);
    }

    @Override
    public ApiResponse<ProductAudit> createProductAudit(ProductAudit productAudit) {
        productAudit.setCreatedAt(LocalDateTime.now());
        productAudit.setUpdatedAt(LocalDateTime.now());
        this.save(productAudit);
        return ApiResponse.success(productAudit);
    }

    @Override
    public ApiResponse<String> auditProduct(Long id, Boolean approved, String opinion) {
        ProductAudit productAudit = this.getById(id);
        if (productAudit == null) {
            return ApiResponse.error("商品审核记录不存在");
        }
        
        productAudit.setAuditStatus(approved ? 2 : 3);
        productAudit.setAuditReason(opinion);
        productAudit.setAuditTime(LocalDateTime.now());
        productAudit.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(productAudit);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<List<ProductAudit>> getPendingProductAudits() {
        LambdaQueryWrapper<ProductAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductAudit::getAuditStatus, 0)
                .orderByAsc(ProductAudit::getCreatedAt);
        List<ProductAudit> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<ProductAudit>> getProductAuditHistory(Long productId) {
        LambdaQueryWrapper<ProductAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductAudit::getProductId, productId)
                .orderByDesc(ProductAudit::getAuditTime);
        List<ProductAudit> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<String> batchAuditProduct(List<Long> ids, Boolean approved, String opinion) {
        for (Long id : ids) {
            ProductAudit productAudit = this.getById(id);
            if (productAudit != null) {
                productAudit.setAuditStatus(approved ? 2 : 3);
                productAudit.setAuditReason(opinion);
                productAudit.setAuditTime(LocalDateTime.now());
                productAudit.setUpdatedAt(LocalDateTime.now());
                this.updateById(productAudit);
            }
        }
        return ApiResponse.success(approved ? "批量审核通过" : "批量审核驳回");
    }
}
