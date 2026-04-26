package com.petshop.service.erp.shop.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopClosure;
import com.petshop.mapper.erp.shop.ShopClosureMapper;
import com.petshop.service.erp.shop.ShopClosureService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 店铺关闭管理 Service 实现类
 */
@Service
public class ShopClosureServiceImpl extends ServiceImpl<ShopClosureMapper, ShopClosure> implements ShopClosureService {

    @Autowired
    private ShopClosureMapper shopClosureMapper;

    @Override
    public ApiResponse<Map<String, Object>> getShopClosurePage(Long shopId, Integer status, Integer pageNum, Integer pageSize) {
        Page<ShopClosure> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ShopClosure> wrapper = new LambdaQueryWrapper<>();
        
        if (shopId != null) {
            wrapper.eq(ShopClosure::getShopId, shopId);
        }
        if (status != null) {
            wrapper.eq(ShopClosure::getStatus, status);
        }
        wrapper.orderByDesc(ShopClosure::getCreatedAt);
        
        Page<ShopClosure> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ShopClosure> getShopClosureDetail(Long id) {
        ShopClosure shopClosure = this.getById(id);
        if (shopClosure == null) {
            return ApiResponse.error("店铺关闭记录不存在");
        }
        return ApiResponse.success(shopClosure);
    }

    @Override
    public ApiResponse<ShopClosure> createShopClosure(ShopClosure shopClosure) {
        shopClosure.setCreatedAt(LocalDateTime.now());
        shopClosure.setUpdatedAt(LocalDateTime.now());
        this.save(shopClosure);
        return ApiResponse.success(shopClosure);
    }

    @Override
    public ApiResponse<String> applyClosure(Long shopId, String reason, Integer type, Integer days) {
        ShopClosure shopClosure = new ShopClosure();
        shopClosure.setShopId(shopId);
        shopClosure.setClosureType(type);
        shopClosure.setClosureReason(Integer.parseInt(reason));
        shopClosure.setClosureDescription(reason);
        shopClosure.setApplyTime(LocalDateTime.now());
        shopClosure.setClosureStatus(0);
        shopClosure.setCreatedAt(LocalDateTime.now());
        shopClosure.setUpdatedAt(LocalDateTime.now());
        
        this.save(shopClosure);
        
        return ApiResponse.success("关店申请已提交");
    }

    @Override
    public ApiResponse<String> approveClosure(Long id, Boolean approved, String opinion) {
        ShopClosure shopClosure = this.getById(id);
        if (shopClosure == null) {
            return ApiResponse.error("店铺关闭记录不存在");
        }
        
        shopClosure.setClosureStatus(approved ? 2 : 3);
        shopClosure.setAuditorId(1L);
        shopClosure.setAuditTime(LocalDateTime.now());
        shopClosure.setAuditRemark(opinion);
        shopClosure.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopClosure);
        
        return ApiResponse.success(approved ? "批准成功" : "驳回成功");
    }

    @Override
    public ApiResponse<String> reopenShop(Long shopId, String reason) {
        LambdaQueryWrapper<ShopClosure> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopClosure::getShopId, shopId)
                .eq(ShopClosure::getClosureStatus, 2)
                .orderByDesc(ShopClosure::getCreatedAt);
        
        ShopClosure shopClosure = this.getOne(wrapper);
        if (shopClosure == null) {
            return ApiResponse.error("未找到有效的关闭记录");
        }
        
        shopClosure.setClosureTime(LocalDateTime.now());
        shopClosure.setClosureStatus(4);
        shopClosure.setAuditRemark(reason);
        shopClosure.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(shopClosure);
        
        return ApiResponse.success("重新开店成功");
    }

    @Override
    public ApiResponse<List<ShopClosure>> getShopClosureHistory(Long shopId) {
        LambdaQueryWrapper<ShopClosure> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopClosure::getShopId, shopId)
                .orderByDesc(ShopClosure::getCreatedAt);
        List<ShopClosure> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<ShopClosure>> getClosingShops() {
        LambdaQueryWrapper<ShopClosure> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(ShopClosure::getClosureStatus, 0, 1, 2)
                .orderByAsc(ShopClosure::getCreatedAt);
        List<ShopClosure> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
