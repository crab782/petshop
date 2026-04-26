package com.petshop.service.erp.shop.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopViolation;
import com.petshop.mapper.erp.shop.ShopViolationMapper;
import com.petshop.service.erp.shop.ShopViolationService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 店铺违规管理 Service 实现类
 */
@Service
public class ShopViolationServiceImpl extends ServiceImpl<ShopViolationMapper, ShopViolation> implements ShopViolationService {

    @Autowired
    private ShopViolationMapper shopViolationMapper;

    @Override
    public ApiResponse<Map<String, Object>> getShopViolationPage(Long shopId, Integer status, Integer pageNum, Integer pageSize) {
        Page<ShopViolation> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ShopViolation> wrapper = new LambdaQueryWrapper<>();
        
        if (shopId != null) {
            wrapper.eq(ShopViolation::getShopId, shopId);
        }
        if (status != null) {
            wrapper.eq(ShopViolation::getStatus, status);
        }
        wrapper.orderByDesc(ShopViolation::getCreatedAt);
        
        Page<ShopViolation> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ShopViolation> getShopViolationDetail(Long id) {
        ShopViolation shopViolation = this.getById(id);
        if (shopViolation == null) {
            return ApiResponse.error("店铺违规记录不存在");
        }
        return ApiResponse.success(shopViolation);
    }

    @Override
    public ApiResponse<ShopViolation> createShopViolation(ShopViolation shopViolation) {
        shopViolation.setCreatedAt(LocalDateTime.now());
        shopViolation.setUpdatedAt(LocalDateTime.now());
        this.save(shopViolation);
        return ApiResponse.success(shopViolation);
    }

    @Override
    public ApiResponse<String> handleViolation(Long id, Integer status, String penalty, String remark) {
        ShopViolation shopViolation = this.getById(id);
        if (shopViolation == null) {
            return ApiResponse.error("店铺违规记录不存在");
        }
        
        shopViolation.setStatus(status);
        shopViolation.setPenalty(penalty);
        shopViolation.setRemark(remark);
        shopViolation.setHandlerId(shopViolation.getHandlerId());
        shopViolation.setHandleTime(LocalDateTime.now());
        shopViolation.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopViolation);
        
        return ApiResponse.success("处理成功");
    }

    @Override
    public ApiResponse<String> cancelViolation(Long id, String reason) {
        ShopViolation shopViolation = this.getById(id);
        if (shopViolation == null) {
            return ApiResponse.error("店铺违规记录不存在");
        }
        
        shopViolation.setStatus(3);
        shopViolation.setCancelReason(reason);
        shopViolation.setCancelTime(LocalDateTime.now());
        shopViolation.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopViolation);
        
        return ApiResponse.success("撤销成功");
    }

    @Override
    public ApiResponse<List<ShopViolation>> getShopViolations(Long shopId) {
        LambdaQueryWrapper<ShopViolation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopViolation::getShopId, shopId)
                .orderByDesc(ShopViolation::getCreatedAt);
        List<ShopViolation> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Integer> countShopViolations(Long shopId) {
        LambdaQueryWrapper<ShopViolation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopViolation::getShopId, shopId);
        Long count = this.count(wrapper);
        return ApiResponse.success(count.intValue());
    }

    @Override
    public ApiResponse<List<ShopViolation>> getPendingViolations() {
        LambdaQueryWrapper<ShopViolation> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopViolation::getStatus, 0)
                .orderByAsc(ShopViolation::getCreatedAt);
        List<ShopViolation> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
