package com.petshop.service.erp.shop.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopQualification;
import com.petshop.mapper.erp.shop.ShopQualificationMapper;
import com.petshop.service.erp.shop.ShopQualificationService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 店铺资质管理 Service 实现类
 */
@Service
public class ShopQualificationServiceImpl extends ServiceImpl<ShopQualificationMapper, ShopQualification> implements ShopQualificationService {

    @Autowired
    private ShopQualificationMapper shopQualificationMapper;

    @Override
    public ApiResponse<Map<String, Object>> getShopQualificationPage(Long shopId, Integer status, Integer pageNum, Integer pageSize) {
        Page<ShopQualification> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        
        if (shopId != null) {
            wrapper.eq(ShopQualification::getShopId, shopId);
        }
        if (status != null) {
            wrapper.eq(ShopQualification::getStatus, status);
        }
        wrapper.orderByDesc(ShopQualification::getCreatedAt);
        
        Page<ShopQualification> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ShopQualification> getShopQualificationDetail(Long id) {
        ShopQualification shopQualification = this.getById(id);
        if (shopQualification == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        return ApiResponse.success(shopQualification);
    }

    @Override
    public ApiResponse<ShopQualification> createShopQualification(ShopQualification shopQualification) {
        shopQualification.setCreatedAt(LocalDateTime.now());
        shopQualification.setUpdatedAt(LocalDateTime.now());
        this.save(shopQualification);
        return ApiResponse.success(shopQualification);
    }

    @Override
    public ApiResponse<String> updateShopQualification(ShopQualification shopQualification) {
        ShopQualification existing = this.getById(shopQualification.getId());
        if (existing == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        
        shopQualification.setUpdatedAt(LocalDateTime.now());
        this.updateById(shopQualification);
        
        return ApiResponse.success("更新成功");
    }

    @Override
    public ApiResponse<String> deleteShopQualification(Long id) {
        ShopQualification shopQualification = this.getById(id);
        if (shopQualification == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<List<ShopQualification>> getShopQualifications(Long shopId) {
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopQualification::getShopId, shopId)
                .orderByDesc(ShopQualification::getCreatedAt);
        List<ShopQualification> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<String> auditQualification(Long id, Boolean approved, String reason) {
        ShopQualification shopQualification = this.getById(id);
        if (shopQualification == null) {
            return ApiResponse.error("店铺资质记录不存在");
        }
        
        shopQualification.setStatus(approved ? 1 : 2);
        shopQualification.setAuditReason(reason);
        shopQualification.setAuditTime(LocalDateTime.now());
        shopQualification.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopQualification);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<List<ShopQualification>> getExpiringQualifications(Integer days) {
        LocalDate expiryDate = LocalDate.now().plusDays(days);
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopQualification::getStatus, 1)
                .le(ShopQualification::getExpiryDate, expiryDate)
                .orderByAsc(ShopQualification::getExpiryDate);
        List<ShopQualification> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
