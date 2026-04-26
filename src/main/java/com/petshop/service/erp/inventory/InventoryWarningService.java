package com.petshop.service.erp.inventory;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryWarning;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 库存预警 Service 接口
 */
public interface InventoryWarningService extends IService<InventoryWarning> {

    /**
     * 查询预警列表
     *
     * @param merchantId 商家 ID
     * @param type       预警类型
     * @param status     预警状态
     * @return 预警列表
     */
    ApiResponse<List<InventoryWarning>> getWarningList(Integer merchantId, String type, String status);

    /**
     * 查询预警详情
     *
     * @param id 预警 ID
     * @return 预警详情
     */
    ApiResponse<InventoryWarning> getWarningDetail(Integer id);

    /**
     * 处理预警
     *
     * @param id     预警 ID
     * @param status 处理状态
     * @param remark 处理备注
     * @return 操作结果
     */
    ApiResponse<String> processWarning(Integer id, String status, String remark);

    /**
     * 批量处理预警
     *
     * @param ids    预警 ID 列表
     * @param status 处理状态
     * @return 操作结果
     */
    ApiResponse<String> batchProcessWarning(List<Integer> ids, String status);

    /**
     * 设置库存预警阈值
     *
     * @param merchantId 商家 ID
     * @param itemId     物品 ID
     * @param minStock   最低库存
     * @param maxStock   最高库存
     * @return 操作结果
     */
    ApiResponse<String> setWarningThreshold(Integer merchantId, Integer itemId, 
                                             Integer minStock, Integer maxStock);

    /**
     * 查询预警统计
     *
     * @param merchantId 商家 ID
     * @return 预警统计数据
     */
    ApiResponse<Map<String, Object>> getWarningStatistics(Integer merchantId);
}
