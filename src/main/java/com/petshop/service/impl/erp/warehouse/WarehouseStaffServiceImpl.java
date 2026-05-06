package com.petshop.service.impl.erp.warehouse;

import com.petshop.entity.erp.warehouse.WarehouseStaff;
import com.petshop.service.impl.erp.warehouse.WarehouseStaffServiceImpl;


import com.petshop.service.erp.warehouse.WarehouseStaffService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WarehouseStaffServiceImpl implements WarehouseStaffService {

    @Override
    public ApiResponse<List<WarehouseStaff>> getStaffList(Integer warehouseId) {
        return List.of();
    }

    @Override
    public ApiResponse<WarehouseStaff> getStaffDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<WarehouseStaff> createStaff(WarehouseStaff staff) {
        return null;
    }

    @Override
    public ApiResponse<WarehouseStaff> updateStaff(WarehouseStaff staff) {
        return null;
    }
}
