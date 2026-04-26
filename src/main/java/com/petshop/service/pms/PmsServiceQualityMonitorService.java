package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsServiceQualityMonitor;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.pms.QualityMonitorDTO;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 服务质量监控服务接口
 * 用于监控和统计商家的服务质量数据
 */
public interface PmsServiceQualityMonitorService extends IService<PmsServiceQualityMonitor> {

    /**
     * 分页查询服务质量监控列表
     *
     * @param merchantId 商家 ID
     * @param serviceId 服务 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param pageable 分页参数
     * @return 监控列表分页数据
     */
    Page<PmsServiceQualityMonitor> listMonitors(Integer merchantId, Integer serviceId, LocalDate startDate, LocalDate endDate, Pageable pageable);

    /**
     * 根据 ID 查询监控详情
     *
     * @param id 监控 ID
     * @return 监控详情
     */
    PmsServiceQualityMonitor getById(Integer id);

    /**
     * 创建或更新服务质量监控数据
     *
     * @param merchantId 商家 ID
     * @param serviceId 服务 ID
     * @param monitorDate 监控日期
     * @return 监控记录
     */
    PmsServiceQualityMonitor createOrUpdate(Integer merchantId, Integer serviceId, LocalDate monitorDate);

    /**
     * 批量创建监控数据
     *
     * @param monitors 监控数据列表
     */
    void batchCreate(List<PmsServiceQualityMonitor> monitors);

    /**
     * 统计商家服务质量概览
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 服务质量概览数据
     */
    QualityMonitorDTO getQualityOverview(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取服务质量趋势数据
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 趋势数据（日期 - 评分映射）
     */
    Map<LocalDate, Double> getQualityTrend(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取商家服务排名
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param limit 返回数量限制
     * @return 商家排名列表（商家 ID - 平均评分映射）
     */
    Map<Integer, Double> getMerchantRanking(LocalDate startDate, LocalDate endDate, int limit);

    /**
     * 计算平均评分
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 平均评分
     */
    Double calculateAverageRating(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 计算完成率
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 完成率
     */
    Double calculateCompletionRate(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计投诉次数
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 投诉次数
     */
    Integer countComplaints(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 生成每日监控数据
     *
     * @param merchantId 商家 ID
     * @param date 日期
     */
    void generateDailyMonitor(Integer merchantId, LocalDate date);
}
