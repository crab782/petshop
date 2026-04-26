package com.petshop.service.erp.warehouse.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.*;
import com.petshop.mapper.erp.warehouse.*;
import com.petshop.service.erp.warehouse.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 仓储管理 Service 综合实现类
 */
@Service
public class WarehouseServiceImpl extends ServiceImpl<WarehouseMapper, Warehouse> implements WarehouseService {

    @Override
    public ApiResponse<List<Warehouse>> getWarehouseList(Integer merchantId) {
        LambdaQueryWrapper<Warehouse> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(Warehouse::getMerchantId, merchantId);
        }
        wrapper.orderByDesc(Warehouse::getCreatedAt);
        List<Warehouse> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Warehouse> getWarehouseDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "仓库 ID 不能为空");
        }
        Warehouse warehouse = this.getById(id);
        if (warehouse == null) {
            return ApiResponse.error(404, "仓库不存在");
        }
        return ApiResponse.success(warehouse);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Warehouse> createWarehouse(Warehouse warehouse) {
        if (warehouse == null) {
            return ApiResponse.error(400, "仓库信息不能为空");
        }
        warehouse.setCreatedAt(LocalDateTime.now());
        this.save(warehouse);
        return ApiResponse.success(warehouse);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Warehouse> updateWarehouse(Warehouse warehouse) {
        if (warehouse == null || warehouse.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }
        boolean updated = this.updateById(warehouse);
        if (updated) {
            return ApiResponse.success(warehouse);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> deleteWarehouse(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "仓库 ID 不能为空");
        }
        boolean removed = this.removeById(id);
        if (removed) {
            return ApiResponse.success("删除成功");
        }
        return ApiResponse.error(500, "删除失败");
    }
}
