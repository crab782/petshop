package com.petshop.service.erp.warehouse;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.WarehouseStaff;

import java.util.List;

/**
 * 仓储人员管理 Service 接口
 */
public interface WarehouseStaffService extends IService<WarehouseStaff> {

    /**
     * 查询仓储人员列表
     *
     * @param warehouseId 仓库 ID
     * @return 人员列表
     */
    ApiResponse<List<WarehouseStaff>> getStaffList(Integer warehouseId);

    /**
     * 查询人员详情
     *
     * @param id 人员 ID
     * @return 人员详情
     */
    ApiResponse<WarehouseStaff> getStaffDetail(Integer id);

    /**
     * 创建人员
     *
     * @param staff 人员信息
     * @return 创建的人员
     */
    ApiResponse<WarehouseStaff> createStaff(WarehouseStaff staff);

    /**
     * 更新人员
     *
     * @param staff 人员信息
     * @return 更新结果
     */
    ApiResponse<WarehouseStaff> updateStaff(WarehouseStaff staff);
}
