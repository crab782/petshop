package com.petshop.service.erp.warehouse;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.Warehouse;

import java.util.List;
import java.util.Map;

/**
 * 仓库管理 Service 接口
 */
public interface WarehouseService extends IService<Warehouse> {

    /**
     * 查询仓库列表
     *
     * @param merchantId 商家 ID
     * @return 仓库列表
     */
    ApiResponse<List<Warehouse>> getWarehouseList(Integer merchantId);

    /**
     * 查询仓库详情
     *
     * @param id 仓库 ID
     * @return 仓库详情
     */
    ApiResponse<Warehouse> getWarehouseDetail(Integer id);

    /**
     * 创建仓库
     *
     * @param warehouse 仓库信息
     * @return 创建的仓库
     */
    ApiResponse<Warehouse> createWarehouse(Warehouse warehouse);

    /**
     * 更新仓库
     *
     * @param warehouse 仓库信息
     * @return 更新结果
     */
    ApiResponse<Warehouse> updateWarehouse(Warehouse warehouse);

    /**
     * 删除仓库
     *
     * @param id 仓库 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteWarehouse(Integer id);
}
