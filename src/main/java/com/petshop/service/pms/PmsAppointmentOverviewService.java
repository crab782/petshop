package com.petshop.service.pms;

import com.petshop.dto.pms.AppointmentOverviewDTO;
import com.petshop.dto.pms.AppointmentStatsDTO;
import com.petshop.entity.pms.PmsAppointment;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 预约概览统计服务接口
 * 用于统计和分析预约数据
 */
public interface PmsAppointmentOverviewService {

    /**
     * 获取预约概览数据
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 预约概览数据
     */
    AppointmentOverviewDTO getOverview(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取预约统计数据
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 预约统计数据
     */
    AppointmentStatsDTO getStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计预约数量
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 预约数量
     */
    long countAppointments(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计各状态预约数量
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 状态 - 数量映射
     */
    Map<String, Long> countByStatus(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计预约趋势
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 趋势数据（日期 - 数量映射）
     */
    Map<LocalDate, Long> getAppointmentTrend(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计服务类型分布
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 服务 ID - 数量映射
     */
    Map<Integer, Long> countByServiceType(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计时段分布
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 时段 - 数量映射（如：09:00-10:00 => 10）
     */
    Map<String, Long> countByTimeSlot(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 计算预约完成率
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 完成率（0-1 之间的小数）
     */
    Double calculateCompletionRate(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 计算预约取消率
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 取消率（0-1 之间的小数）
     */
    Double calculateCancellationRate(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计预约总收入
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 总收入
     */
    java.math.BigDecimal getTotalRevenue(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取热门服务排行
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param limit 返回数量限制
     * @return 服务 ID - 数量列表（按数量降序）
     */
    List<Map.Entry<Integer, Long>> getTopServices(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit);

    /**
     * 获取技师预约排行
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param limit 返回数量限制
     * @return 技师 ID - 数量列表（按数量降序）
     */
    List<Map.Entry<Integer, Long>> getTopTechnicians(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit);

    /**
     * 统计平均预约金额
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 平均金额
     */
    java.math.BigDecimal getAverageAppointmentAmount(Integer merchantId, LocalDate startDate, LocalDate endDate);
}
