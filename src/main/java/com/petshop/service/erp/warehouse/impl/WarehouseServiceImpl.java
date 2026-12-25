package com.petshop.service.erp.warehouse.impl;

import com.petshop.service.erp.warehouse.WarehouseService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.Warehouse;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class WarehouseServiceImpl extends ServiceImpl<BaseMapper<Warehouse>, Warehouse> implements WarehouseService {

    public WarehouseServiceImpl() { super(); }

    @Override
    public ApiResponse<List<Warehouse>> getWarehouseList(Integer merchantId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Warehouse> getWarehouseDetail(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Warehouse> createWarehouse(Warehouse warehouse) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Warehouse> updateWarehouse(Warehouse warehouse) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> deleteWarehouse(Integer id) {
        return ApiResponse.success(null);
    }

}