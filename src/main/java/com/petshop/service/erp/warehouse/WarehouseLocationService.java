package com.petshop.service.erp.warehouse;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.WarehouseLocation;

import java.util.List;

/**
 * 仓库库位管理 Service 接口
 */
public interface WarehouseLocationService extends IService<WarehouseLocation> {

    /**
     * 查询库位列表
     *
     * @param warehouseId 仓库 ID
     * @return 库位列表
     */
    ApiResponse<List<WarehouseLocation>> getLocationList(Integer warehouseId);

    /**
     * 查询库位详情
     *
     * @param id 库位 ID
     * @return 库位详情
     */
    ApiResponse<WarehouseLocation> getLocationDetail(Integer id);

    /**
     * 创建库位
     *
     * @param location 库位信息
     * @return 创建的库位
     */
    ApiResponse<WarehouseLocation> createLocation(WarehouseLocation location);

    /**
     * 更新库位
     *
     * @param location 库位信息
     * @return 更新结果
     */
    ApiResponse<WarehouseLocation> updateLocation(WarehouseLocation location);
}
