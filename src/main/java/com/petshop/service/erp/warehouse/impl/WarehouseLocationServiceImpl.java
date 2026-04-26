package com.petshop.service.erp.warehouse.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.WarehouseLocation;
import com.petshop.mapper.erp.warehouse.WarehouseLocationMapper;
import com.petshop.service.erp.warehouse.WarehouseLocationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 仓库库位管理 Service 实现类
 */
@Service
public class WarehouseLocationServiceImpl extends ServiceImpl<WarehouseLocationMapper, WarehouseLocation> implements WarehouseLocationService {

    @Override
    public ApiResponse<List<WarehouseLocation>> getLocationList(Integer warehouseId) {
        LambdaQueryWrapper<WarehouseLocation> wrapper = new LambdaQueryWrapper<>();
        if (warehouseId != null) {
            wrapper.eq(WarehouseLocation::getWarehouseId, warehouseId);
        }
        wrapper.orderByAsc(WarehouseLocation::getLocationCode);
        List<WarehouseLocation> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<WarehouseLocation> getLocationDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "库位 ID 不能为空");
        }
        WarehouseLocation location = this.getById(id);
        if (location == null) {
            return ApiResponse.error(404, "库位不存在");
        }
        return ApiResponse.success(location);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<WarehouseLocation> createLocation(WarehouseLocation location) {
        if (location == null) {
            return ApiResponse.error(400, "库位信息不能为空");
        }
        this.save(location);
        return ApiResponse.success(location);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<WarehouseLocation> updateLocation(WarehouseLocation location) {
        if (location == null || location.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }
        boolean updated = this.updateById(location);
        if (updated) {
            return ApiResponse.success(location);
        }
        return ApiResponse.error(500, "更新失败");
    }
}
