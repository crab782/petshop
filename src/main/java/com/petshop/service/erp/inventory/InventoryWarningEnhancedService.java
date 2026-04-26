package com.petshop.service.erp.inventory;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryWarning;

import java.util.List;
import java.util.Map;

/**
 * 库存预警服务增强接口
 * 实现低库存、超储预警、近效期预警等自动预警功能
 */
public interface InventoryWarningEnhancedService {

    /**
     * 检查并生成预警
     *
     * @param merchantId 商家 ID
     * @return 操作结果
     */
    ApiResponse<String> checkAndGenerateWarnings(Integer merchantId);

    /**
     * 获取预警列表
     *
     * @param merchantId 商家 ID
     * @param type       预警类型
     * @param status     处理状态
     * @param level      预警级别
     * @return 预警列表
     */
    ApiResponse<List<InventoryWarning>> getWarningList(Integer merchantId, String type, 
                                                        String status, String level);

    /**
     * 获取预警统计
     *
     * @param merchantId 商家 ID
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getWarningStatistics(Integer merchantId);

    /**
     * 处理预警
     *
     * @param id           预警 ID
     * @param handlerId    处理人 ID
     * @param handleMeasure 处理措施
     * @param handleResult  处理结果
     * @return 操作结果
     */
    ApiResponse<String> processWarning(Integer id, Integer handlerId, 
                                        String handleMeasure, String handleResult);

    /**
     * 批量处理预警
     *
     * @param ids        预警 ID 列表
     * @param handlerId  处理人 ID
     * @param handleStatus 处理状态
     * @return 操作结果
     */
    ApiResponse<String> batchProcessWarnings(List<Integer> ids, Integer handlerId, 
                                              String handleStatus);

    /**
     * 设置预警阈值
     *
     * @param merchantId 商家 ID
     * @param productId  商品 ID
     * @param minStock   最低库存
     * @param maxStock   最高库存
     * @return 操作结果
     */
    ApiResponse<String> setWarningThreshold(Integer merchantId, Integer productId, 
                                             Integer minStock, Integer maxStock);

    /**
     * 自动检查预警（定时任务）
     * 每天早上 8 点自动执行
     */
    void autoCheckWarnings();
}
