package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ResourceScheduleDTO;
import com.petshop.entity.pms.PmsResourceSchedule;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

/**
 * 资源排班服务接口
 * 用于管理平台商家的资源排班（技师、兽医、房间、设备等）
 */
public interface PmsResourceScheduleService extends IService<PmsResourceSchedule> {

    /**
     * 分页查询资源排班列表
     *
     * @param merchantId 商家 ID
     * @param resourceType 资源类型
     * @param resourceId 资源 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param status 状态
     * @param pageable 分页参数
     * @return 排班列表分页数据
     */
    Page<PmsResourceSchedule> listSchedules(Integer merchantId, String resourceType, Integer resourceId, LocalDate startDate, LocalDate endDate, String status, Pageable pageable);

    /**
     * 根据 ID 查询排班详情
     *
     * @param id 排班 ID
     * @return 排班详情
     */
    PmsResourceSchedule getById(Integer id);

    /**
     * 创建资源排班
     *
     * @param schedule 排班信息
     * @return 创建的排班
     */
    PmsResourceSchedule create(PmsResourceSchedule schedule);

    /**
     * 批量创建排班
     *
     * @param schedules 排班列表
     */
    void batchCreate(List<PmsResourceSchedule> schedules);

    /**
     * 更新排班状态
     *
     * @param id 排班 ID
     * @param status 状态
     */
    void updateStatus(Integer id, String status);

    /**
     * 预订资源
     *
     * @param id 排班 ID
     * @return 是否成功
     */
    boolean bookResource(Integer id);

    /**
     * 取消预订
     *
     * @param id 排班 ID
     * @return 是否成功
     */
    boolean cancelBooking(Integer id);

    /**
     * 检查资源是否可用
     *
     * @param merchantId 商家 ID
     * @param resourceType 资源类型
     * @param resourceId 资源 ID
     * @param date 日期
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 是否可用
     */
    boolean isResourceAvailable(Integer merchantId, String resourceType, Integer resourceId, LocalDate date, LocalTime startTime, LocalTime endTime);

    /**
     * 查询可用资源列表
     *
     * @param merchantId 商家 ID
     * @param resourceType 资源类型
     * @param date 日期
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 可用资源 ID 列表
     */
    List<Integer> listAvailableResources(Integer merchantId, String resourceType, LocalDate date, LocalTime startTime, LocalTime endTime);

    /**
     * 获取资源排班日历
     *
     * @param merchantId 商家 ID
     * @param resourceType 资源类型
     * @param resourceId 资源 ID
     * @param year 年
     * @param month 月
     * @return 排班日历数据（日期 - 状态列表映射）
     */
    Map<LocalDate, List<ResourceScheduleDTO>> getScheduleCalendar(Integer merchantId, String resourceType, Integer resourceId, int year, int month);

    /**
     * 统计资源使用率
     *
     * @param merchantId 商家 ID
     * @param resourceType 资源类型
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 使用率（0-1 之间的小数）
     */
    Double getResourceUtilization(Integer merchantId, String resourceType, LocalDate startDate, LocalDate endDate);

    /**
     * 删除排班记录
     *
     * @param id 排班 ID
     */
    void delete(Integer id);

    /**
     * 批量删除排班
     *
     * @param ids 排班 ID 列表
     */
    void batchDelete(List<Integer> ids);
}
