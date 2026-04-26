package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsServiceQualityMonitor;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 服务质量监控服务接口
 */
public interface PmsServiceQualityMonitorService {

    /**
     * 分页查询质量监控数据
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param pageable 分页参数
     * @return 质量监控分页数据
     */
    Page<PmsServiceQualityMonitor> listQualityData(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);

    /**
     * 根据 ID 查询质量监控数据
     *
     * @param id 质量监控 ID
     * @return 质量监控信息
     */
    PmsServiceQualityMonitor getById(Integer id);

    /**
     * 创建质量监控记录
     *
     * @param qualityMonitor 质量监控信息
     * @return 创建的质量监控记录
     */
    PmsServiceQualityMonitor create(PmsServiceQualityMonitor qualityMonitor);

    /**
     * 更新质量监控记录
     *
     * @param qualityMonitor 质量监控信息
     * @return 更新后的质量监控记录
     */
    PmsServiceQualityMonitor update(PmsServiceQualityMonitor qualityMonitor);

    /**
     * 删除质量监控记录
     *
     * @param id 质量监控 ID
     */
    void delete(Integer id);

    /**
     * 查询质量趋势分析
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param dimension 分析维度（day/week/month）
     * @return 质量趋势数据
     */
    List<Map<String, Object>> getQualityTrend(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate, String dimension);

    /**
     * 质量异常预警
     *
     * @param merchantId 商家 ID
     * @param threshold 质量阈值
     * @return 异常质量监控列表
     */
    List<PmsServiceQualityMonitor> getQualityWarnings(Integer merchantId, Double threshold);

    /**
     * 统计质量指标
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 质量指标统计
     */
    Map<String, Object> getQualityStats(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 批量创建质量监控记录
     *
     * @param qualityMonitors 质量监控列表
     */
    void batchCreate(List<PmsServiceQualityMonitor> qualityMonitors);
}
