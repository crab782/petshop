package com.petshop.service.bi;

import java.util.Map;

public interface BiPredictionService {

    /**
     * 预测销售趋势
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param period 周期 (day/week/month)
     * @return 预测结果
     */
    Map<String, Object> predictSalesTrend(String startDate, String endDate, String period);

    /**
     * 预测用户需求
     * @param category 类别
     * @param months 预测月数
     * @return 预测结果
     */
    Map<String, Object> predictUserDemand(String category, Integer months);

    /**
     * 预测市场趋势
     * @param industry 行业
     * @return 预测结果
     */
    Map<String, Object> predictMarketTrend(String industry);

    /**
     * 预测季节性波动
     * @param productType 产品类型
     * @return 预测结果
     */
    Map<String, Object> predictSeasonalFluctuation(String productType);

    /**
     * 训练机器学习模型
     */
    void trainMachineLearningModel();

    /**
     * 获取模型状态
     */
    Map<String, Object> getModelStatus();
}
