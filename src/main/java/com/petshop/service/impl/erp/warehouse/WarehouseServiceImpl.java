package com.petshop.service.impl.erp.warehouse;

import com.petshop.service.impl.erp.warehouse.WarehouseServiceImpl;


import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.Warehouse;
import com.petshop.service.erp.warehouse.WarehouseService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WarehouseServiceImpl implements WarehouseService {

    @Override
    public ApiResponse<List<Warehouse>> getWarehouseList(Integer merchantId) {
        return List.of();
    }

    @Override
    public ApiResponse<Warehouse> getWarehouseDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<Warehouse> createWarehouse(Warehouse warehouse) {
        return null;
    }

    @Override
    public ApiResponse<Warehouse> updateWarehouse(Warehouse warehouse) {
        return null;
    }

    @Override
    public ApiResponse<String> deleteWarehouse(Integer id) {
        return null;
    }
}
