package com.petshop.service.impl.erp.product;

import com.petshop.entity.ProductAudit;
import com.petshop.service.impl.erp.product.ProductAuditServiceImpl;


import com.petshop.service.erp.product.ProductAuditService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ProductAuditServiceImpl implements ProductAuditService {

    @Override
    public ApiResponse<Map<String, Object>> getProductAuditPage(String keyword, Integer auditStatus, Long merchantId, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ProductAudit> getProductAuditDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ProductAudit> createProductAudit(ProductAudit productAudit) {
        return null;
    }

    @Override
    public ApiResponse<String> auditProduct(Long id, Boolean approved, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<List<ProductAudit>> getPendingProductAudits() {
        return List.of();
    }

    @Override
    public ApiResponse<List<ProductAudit>> getProductAuditHistory(Long productId) {
        return List.of();
    }

    @Override
    public ApiResponse<String> batchAuditProduct(List<Long> ids, Boolean approved, String opinion) {
        return null;
    }
}
