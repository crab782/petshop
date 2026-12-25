package com.petshop.service.erp.shop.impl;

import com.petshop.service.erp.shop.ShopClosureService;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopClosure;
import com.baomidou.mybatisplus.extension.service.IService;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class ShopClosureServiceImpl extends ServiceImpl<BaseMapper<ShopClosure>, ShopClosure> implements ShopClosureService {

    public ShopClosureServiceImpl() { super(); }

    @Override
    public ApiResponse<Map<String, Object>> getShopClosurePage(Long shopId, Integer status, Integer pageNum, Integer pageSize) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<ShopClosure> getShopClosureDetail(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<ShopClosure> createShopClosure(ShopClosure shopClosure) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> applyClosure(Long shopId, String reason, Integer type, Integer days) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> approveClosure(Long id, Boolean approved, String opinion) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> reopenShop(Long shopId, String reason) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<ShopClosure>> getShopClosureHistory(Long shopId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<ShopClosure>> getClosingShops() {
        return ApiResponse.success(null);
    }

}