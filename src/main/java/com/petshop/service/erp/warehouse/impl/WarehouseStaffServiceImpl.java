package com.petshop.service.erp.warehouse.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.WarehouseStaff;
import com.petshop.mapper.erp.warehouse.WarehouseStaffMapper;
import com.petshop.service.erp.warehouse.WarehouseStaffService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 仓储人员管理 Service 实现类
 */
@Service
public class WarehouseStaffServiceImpl extends ServiceImpl<WarehouseStaffMapper, WarehouseStaff> implements WarehouseStaffService {

    @Override
    public ApiResponse<List<WarehouseStaff>> getStaffList(Integer warehouseId) {
        LambdaQueryWrapper<WarehouseStaff> wrapper = new LambdaQueryWrapper<>();
        if (warehouseId != null) {
            wrapper.eq(WarehouseStaff::getWarehouseId, warehouseId);
        }
        wrapper.orderByDesc(WarehouseStaff::getCreatedAt);
        List<WarehouseStaff> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<WarehouseStaff> getStaffDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "人员 ID 不能为空");
        }
        WarehouseStaff staff = this.getById(id);
        if (staff == null) {
            return ApiResponse.error(404, "人员不存在");
        }
        return ApiResponse.success(staff);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<WarehouseStaff> createStaff(WarehouseStaff staff) {
        if (staff == null) {
            return ApiResponse.error(400, "人员信息不能为空");
        }
        this.save(staff);
        return ApiResponse.success(staff);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<WarehouseStaff> updateStaff(WarehouseStaff staff) {
        if (staff == null || staff.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }
        boolean updated = this.updateById(staff);
        if (updated) {
            return ApiResponse.success(staff);
        }
        return ApiResponse.error(500, "更新失败");
    }
}
