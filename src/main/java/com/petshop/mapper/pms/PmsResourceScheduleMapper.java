package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsResourceSchedule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 资源排班 Mapper 接口
 * 用于管理服务资源排班
 */
@Mapper
public interface PmsResourceScheduleMapper extends BaseMapper<PmsResourceSchedule> {

    /**
     * 根据商家 ID 查询排班记录
     * @param merchantId 商家 ID
     * @return 排班记录列表
     */
    @Select("SELECT * FROM pms_resource_schedule WHERE merchant_id = #{merchantId} ORDER BY schedule_date DESC")
    List<PmsResourceSchedule> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据资源类型和资源 ID 查询排班
     * @param resourceType 资源类型
     * @param resourceId 资源 ID
     * @return 排班记录列表
     */
    @Select("SELECT * FROM pms_resource_schedule WHERE resource_type = #{resourceType} AND resource_id = #{resourceId} ORDER BY schedule_date DESC")
    List<PmsResourceSchedule> selectByResource(@Param("resourceType") String resourceType, @Param("resourceId") Integer resourceId);

    /**
     * 根据日期查询排班
     * @param scheduleDate 排班日期
     * @return 排班记录列表
     */
    @Select("SELECT * FROM pms_resource_schedule WHERE DATE(schedule_date) = DATE(#{scheduleDate}) ORDER BY start_time")
    List<PmsResourceSchedule> selectByDate(@Param("scheduleDate") LocalDateTime scheduleDate);

    /**
     * 根据班次类型查询
     * @param shiftType 班次类型
     * @return 排班记录列表
     */
    @Select("SELECT * FROM pms_resource_schedule WHERE shift_type = #{shiftType} ORDER BY schedule_date DESC")
    List<PmsResourceSchedule> selectByShiftType(@Param("shiftType") String shiftType);

    /**
     * 根据状态查询排班
     * @param status 状态
     * @return 排班记录列表
     */
    @Select("SELECT * FROM pms_resource_schedule WHERE status = #{status} ORDER BY schedule_date DESC")
    List<PmsResourceSchedule> selectByStatus(@Param("status") String status);

    /**
     * 查询可用资源
     * @param resourceType 资源类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 可用资源排班列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_resource_schedule " +
            "WHERE resource_type = #{resourceType} " +
            "AND status = 'available' " +
            "AND start_time &gt;= #{startTime} " +
            "AND end_time &lt;= #{endTime} " +
            "ORDER BY start_time" +
            "</script>")
    List<PmsResourceSchedule> selectAvailableResources(
            @Param("resourceType") String resourceType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询指定时间范围内的排班
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 排班记录列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_resource_schedule " +
            "WHERE merchant_id = #{merchantId} " +
            "AND schedule_date BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY schedule_date DESC" +
            "</script>")
    List<PmsResourceSchedule> selectByTimeRange(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计资源使用率
     * @param resourceType 资源类型
     * @param resourceId 资源 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 使用率
     */
    @Select("<script>" +
            "SELECT COUNT(CASE WHEN status = 'occupied' THEN 1 END) * 1.0 / COUNT(*) " +
            "FROM pms_resource_schedule " +
            "WHERE resource_type = #{resourceType} " +
            "AND resource_id = #{resourceId} " +
            "AND schedule_date BETWEEN #{startTime} AND #{endTime}" +
            "</script>")
    Double calculateResourceUtilization(
            @Param("resourceType") String resourceType,
            @Param("resourceId") Integer resourceId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
