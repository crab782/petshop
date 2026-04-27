package com.petshop.service.prediction;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.prediction.InventoryReplenishment;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 库存补货预测服务接口
 */
public interface InventoryPredictionService extends IService<InventoryReplenishment> {

    /**
     * 分页查询补货建议列表
     *
     * @param merchantId 商家 ID
     * @param status     状态
     * @param urgencyLevel 紧急程度
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 补货建议分页数据
     */
    ApiResponse<Map<String, Object>> getReplenishmentPage(Long merchantId, String status,
                                                           String urgencyLevel, Integer pageNum,
                                                           Integer pageSize);

    /**
     * 查询补货建议详情
     *
     * @param id 补货建议 ID
     * @return 补货建议详情
     */
    ApiResponse<InventoryReplenishment> getReplenishmentDetail(Long id);

    /**
     * 分析历史销量数据
     *
     * @param productId 商品 ID
     * @param days      分析天数
     * @return 历史销量分析结果
     */
    ApiResponse<Map<String, Object>> analyzeHistoricalSales(Long productId, Integer days);

    /**
     * 分析天气因素影响
     *
     * @param productId 商品 ID
     * @param region    地区
     * @return 天气影响分析结果
     */
    ApiResponse<Map<String, Object>> analyzeWeatherImpact(Long productId, String region);

    /**
     * 生成补货需求预测
     *
     * @param merchantId 商家 ID
     * @param productId  商品 ID
     * @param days       预测天数
     * @return 补货预测结果
     */
    ApiResponse<InventoryReplenishment> generateReplenishmentPrediction(Long merchantId, Long productId,
                                                                         Integer days);

    /**
     * 批量生成补货预测
     *
     * @param merchantId 商家 ID
     * @param days       预测天数
     * @return 批量预测结果
     */
    ApiResponse<List<InventoryReplenishment>> batchGeneratePredictions(Long merchantId, Integer days);

    /**
     * 更新补货建议状态
     *
     * @param id     补货建议 ID
     * @param status 新状态
     * @param reason 更新原因
     * @return 操作结果
     */
    ApiResponse<String> updateReplenishmentStatus(Long id, String status, String reason);

    /**
     * 计算安全库存
     *
     * @param productId      商品 ID
     * @param avgDailySales  平均日销量
     * @param leadTimeDays   采购提前期（天）
     * @param serviceLevel   服务水平（0-1）
     * @return 安全库存数量
     */
    ApiResponse<Integer> calculateSafetyStock(Long productId, BigDecimal avgDailySales,
                                               Integer leadTimeDays, BigDecimal serviceLevel);

    /**
     * 计算再订货点
     *
     * @param productId      商品 ID
     * @param avgDailySales  平均日销量
     * @param leadTimeDays   采购提前期（天）
     * @param safetyStock    安全库存
     * @return 再订货点
     */
    ApiResponse<Integer> calculateReorderPoint(Long productId, BigDecimal avgDailySales,
                                                Integer leadTimeDays, Integer safetyStock);

    /**
     * 获取紧急补货列表
     *
     * @param merchantId 商家 ID
     * @return 紧急补货列表
     */
    ApiResponse<List<InventoryReplenishment>> getUrgentReplenishments(Long merchantId);

    /**
     * 预测准确率分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 准确率分析结果
     */
    ApiResponse<Map<String, Object>> analyzePredictionAccuracy(Long merchantId, LocalDateTime startDate,
                                                                LocalDateTime endDate);

    /**
     * 创建手动补货建议
     *
     * @param replenishment 补货建议信息
     * @return 创建结果
     */
    ApiResponse<InventoryReplenishment> createManualReplenishment(InventoryReplenishment replenishment);

    /**
     * 删除补货建议
     *
     * @param id 补货建议 ID
     * @return 操作结果
     */
    ApiResponse<String> deleteReplenishment(Long id);

    /**
     * 获取补货统计概览
     *
     * @param merchantId 商家 ID
     * @return 统计概览数据
     */
    ApiResponse<Map<String, Object>> getReplenishmentOverview(Long merchantId);
}
