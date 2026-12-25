package com.petshop.service.erp.shop.impl;

import com.petshop.service.erp.shop.ShopAuditService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopAudit;
import com.baomidou.mybatisplus.extension.service.IService;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class ShopAuditServiceImpl extends ServiceImpl<BaseMapper<ShopAudit>, ShopAudit> implements ShopAuditService {

    public ShopAuditServiceImpl() { super(); }

    @Override
    public ApiResponse<Map<String, Object>> getShopAuditPage(String keyword, Integer auditType,
                                                       Integer auditStatus, Integer pageNum, Integer pageSize) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<ShopAudit> getShopAuditDetail(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<ShopAudit> createShopAudit(ShopAudit shopAudit) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> auditShop(Long id, Boolean approved, String opinion) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<ShopAudit>> getPendingShopAudits() {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<ShopAudit>> getShopAuditHistory(Long shopId) {
        return ApiResponse.success(null);
    }

}