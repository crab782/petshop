package com.petshop.service.impl.erp.shop;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ShopAuditServiceImpl implements ShopAuditService {

    @Override
    public ApiResponse<Map<String, Object>> getShopAuditPage(String keyword, Integer auditType,
                                                       Integer auditStatus, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ShopAudit> getShopAuditDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ShopAudit> createShopAudit(ShopAudit shopAudit) {
        return null;
    }

    @Override
    public ApiResponse<String> auditShop(Long id, Boolean approved, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<List<ShopAudit>> getPendingShopAudits() {
        return List.of();
    }

    @Override
    public ApiResponse<List<ShopAudit>> getShopAuditHistory(Long shopId) {
        return List.of();
    }
}
