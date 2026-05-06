package com.petshop.service.impl.erp.warehouse;

import com.petshop.service.impl.erp.warehouse.WarehouseLocationServiceImpl;


import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.WarehouseLocation;

import com.petshop.service.erp.warehouse.WarehouseLocationService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WarehouseLocationServiceImpl implements WarehouseLocationService {

    @Override
    public ApiResponse<List<WarehouseLocation>> getLocationList(Integer warehouseId) {
        return List.of();
    }

    @Override
    public ApiResponse<WarehouseLocation> getLocationDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<WarehouseLocation> createLocation(WarehouseLocation location) {
        return null;
    }

    @Override
    public ApiResponse<WarehouseLocation> updateLocation(WarehouseLocation location) {
        return null;
    }
}
