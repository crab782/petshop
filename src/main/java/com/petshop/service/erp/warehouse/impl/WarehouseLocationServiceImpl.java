package com.petshop.service.erp.warehouse.impl;

import com.petshop.service.erp.warehouse.WarehouseLocationService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.WarehouseLocation;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class WarehouseLocationServiceImpl extends ServiceImpl<BaseMapper<WarehouseLocation>, WarehouseLocation> implements WarehouseLocationService {

    public WarehouseLocationServiceImpl() { super(); }

    @Override
    public ApiResponse<List<WarehouseLocation>> getLocationList(Integer warehouseId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<WarehouseLocation> getLocationDetail(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<WarehouseLocation> createLocation(WarehouseLocation location) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<WarehouseLocation> updateLocation(WarehouseLocation location) {
        return ApiResponse.success(null);
    }

}