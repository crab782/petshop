package com.petshop.service.bi;

import com.petshop.dto.bi.RealtimeMetricsDTO;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * BI 实时数据服务接口
 */
public interface BiRealtimeService {

    /**
     * 获取所有实时指标
     *
     * @return 实时指标数据
     */
    RealtimeMetricsDTO getAllMetrics();

    /**
     * 获取实时 GMV
     *
     * @param startDate 开始日期 (yyyy-MM-dd HH:mm:ss)
     * @param endDate   结束日期 (yyyy-MM-dd HH:mm:ss)
     * @return GMV 数据
     */
    BigDecimal getRealtimeGmv(String startDate, String endDate);

    /**
     * 获取实时订单数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 订单数据列表
     */
    List<Map<String, Object>> getRealtimeOrders(String startDate, String endDate);

    /**
     * 获取实时订单统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 订单统计数据
     */
    Map<String, Object> getRealtimeOrderStats(String startDate, String endDate);

    /**
     * 获取活跃商家数
     *
     * @param date 日期 (yyyy-MM-dd)
     * @return 活跃商家数
     */
    Map<String, Object> getActiveMerchants(String date);

    /**
     * 获取用户留存率
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 用户留存数据
     */
    Map<String, Object> getUserRetention(String startDate, String endDate);

    /**
     * 刷新缓存数据
     */
    void refreshCache();
}
