package com.petshop.service.erp.shop.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopAudit;
import com.petshop.mapper.erp.shop.ShopAuditMapper;
import com.petshop.service.erp.shop.ShopAuditService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 店铺审核管理 Service 实现类
 */
@Service
public class ShopAuditServiceImpl extends ServiceImpl<ShopAuditMapper, ShopAudit> implements ShopAuditService {

    @Autowired
    private ShopAuditMapper shopAuditMapper;

    @Override
    public ApiResponse<Map<String, Object>> getShopAuditPage(String keyword, Integer auditType,
                                                             Integer auditStatus, Integer pageNum, Integer pageSize) {
        Page<ShopAudit> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ShopAudit> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(ShopAudit::getAuditorName, keyword)
                    .or().like(ShopAudit::getAuditReason, keyword));
        }
        if (auditType != null) {
            wrapper.eq(ShopAudit::getAuditType, auditType);
        }
        if (auditStatus != null) {
            wrapper.eq(ShopAudit::getAuditStatus, auditStatus);
        }
        wrapper.orderByDesc(ShopAudit::getCreatedAt);
        
        Page<ShopAudit> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ShopAudit> getShopAuditDetail(Long id) {
        ShopAudit shopAudit = this.getById(id);
        if (shopAudit == null) {
            return ApiResponse.error("店铺审核记录不存在");
        }
        return ApiResponse.success(shopAudit);
    }

    @Override
    public ApiResponse<ShopAudit> createShopAudit(ShopAudit shopAudit) {
        shopAudit.setCreatedAt(LocalDateTime.now());
        shopAudit.setUpdatedAt(LocalDateTime.now());
        this.save(shopAudit);
        return ApiResponse.success(shopAudit);
    }

    @Override
    public ApiResponse<String> auditShop(Long id, Boolean approved, String opinion) {
        ShopAudit shopAudit = this.getById(id);
        if (shopAudit == null) {
            return ApiResponse.error("店铺审核记录不存在");
        }
        
        shopAudit.setAuditStatus(approved ? 2 : 3);
        shopAudit.setAuditReason(opinion);
        shopAudit.setAuditTime(LocalDateTime.now());
        shopAudit.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopAudit);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<List<ShopAudit>> getPendingShopAudits() {
        LambdaQueryWrapper<ShopAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopAudit::getAuditStatus, 0)
                .orderByAsc(ShopAudit::getCreatedAt);
        List<ShopAudit> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<ShopAudit>> getShopAuditHistory(Long shopId) {
        LambdaQueryWrapper<ShopAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopAudit::getShopId, shopId)
                .orderByDesc(ShopAudit::getAuditTime);
        List<ShopAudit> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
