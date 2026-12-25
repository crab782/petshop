package com.petshop.service.erp.warehouse.impl;

import com.petshop.service.erp.warehouse.WarehouseStaffService;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.WarehouseStaff;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class WarehouseStaffServiceImpl extends ServiceImpl<BaseMapper<WarehouseStaff>, WarehouseStaff> implements WarehouseStaffService {

    public WarehouseStaffServiceImpl() { super(); }

    @Override
    public ApiResponse<List<WarehouseStaff>> getStaffList(Integer warehouseId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<WarehouseStaff> getStaffDetail(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<WarehouseStaff> createStaff(WarehouseStaff staff) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<WarehouseStaff> updateStaff(WarehouseStaff staff) {
        return ApiResponse.success(null);
    }

}