package com.petshop.service.bi;

import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;

import java.util.List;
import java.util.Map;

/**
 * BI 区域分析服务接口
 */
public interface BiRegionService {

    /**
     * 获取区域统计数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param regionLevel 区域层级 (province/city/district)
     * @return 区域统计数据列表
     */
    List<RegionStatsDTO> getRegionStats(String startDate, String endDate, String regionLevel);

    /**
     * 获取区域异常数据
     *
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param regionCode 区域代码 (可选)
     * @param isHandled  是否已处理 (可选)
     * @return 区域异常数据列表
     */
    List<RegionAnomalyDTO> getRegionAnomalies(String startDate, String endDate, String regionCode, Boolean isHandled);

    /**
     * 区域下钻查询
     *
     * @param drillDownDTO 下钻参数
     * @return 下钻结果
     */
    Map<String, Object> getRegionDrillDown(RegionDrillDownDTO drillDownDTO);

    /**
     * 获取热力图数据
     *
     * @param date        日期
     * @param metricType  指标类型 (gmv/order/user/merchant)
     * @param regionLevel 区域层级
     * @return 热力图数据列表
     */
    List<RegionHeatmapDTO> getHeatmapData(String date, String metricType, String regionLevel);

    /**
     * 检测区域异常
     *
     * @param date 检测日期
     */
    void detectRegionAnomalies(String date);

    /**
     * 刷新区域缓存
     */
    void refreshRegionCache();
}
