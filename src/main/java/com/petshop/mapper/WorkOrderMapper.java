package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.oa.WorkOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 工单 Mapper 接口
 */
@Mapper
public interface WorkOrderMapper extends BaseMapper<WorkOrder> {

    /**
     * 根据状态统计工单数量
     */
    @Select("SELECT COUNT(*) FROM work_order WHERE status = #{status}")
    int countByStatus(@Param("status") String status);

    /**
     * 根据处理人 ID 统计工单数量
     */
    @Select("SELECT COUNT(*) FROM work_order WHERE handler_id = #{handlerId}")
    int countByHandlerId(@Param("handlerId") Integer handlerId);

    /**
     * 根据处理人 ID 和状态统计工单数量
     */
    @Select("SELECT COUNT(*) FROM work_order WHERE handler_id = #{handlerId} AND status = #{status}")
    int countByHandlerIdAndStatus(@Param("handlerId") Integer handlerId, @Param("status") String status);

    /**
     * 根据创建人 ID 查询工单列表
     */
    @Select("SELECT * FROM work_order WHERE creator_id = #{creatorId} ORDER BY created_at DESC")
    List<WorkOrder> findByCreatorId(@Param("creatorId") Integer creatorId);

    /**
     * 根据处理人 ID 查询工单列表
     */
    @Select("SELECT * FROM work_order WHERE handler_id = #{handlerId} ORDER BY priority DESC, created_at DESC")
    List<WorkOrder> findByHandlerId(@Param("handlerId") Integer handlerId);

    /**
     * 根据部门 ID 查询工单列表
     */
    @Select("SELECT * FROM work_order WHERE department_id = #{departmentId} ORDER BY priority DESC, created_at DESC")
    List<WorkOrder> findByDepartmentId(@Param("departmentId") Integer departmentId);

    /**
     * 根据工单类型 ID 查询工单列表
     */
    @Select("SELECT * FROM work_order WHERE type_id = #{typeId} ORDER BY created_at DESC")
    List<WorkOrder> findByTypeId(@Param("typeId") Integer typeId);

    /**
     * 查询超时未处理的工单
     */
    @Select("SELECT * FROM work_order WHERE status IN ('pending', 'processing') AND expected_time < #{now} ORDER BY expected_time ASC")
    List<WorkOrder> findOverdueWorkOrders(@Param("now") LocalDateTime now);

    /**
     * 查询即将到期的工单（提前 N 小时）
     */
    @Select("SELECT * FROM work_order WHERE status IN ('pending', 'processing') AND expected_time BETWEEN #{now} AND #{deadline} ORDER BY expected_time ASC")
    List<WorkOrder> findUpcomingWorkOrders(@Param("now") LocalDateTime now, @Param("deadline") LocalDateTime deadline);

    /**
     * 根据时间范围统计工单数量
     */
    @Select("SELECT COUNT(*) FROM work_order WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    int countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 根据时间范围和状态统计工单数量
     */
    @Select("SELECT COUNT(*) FROM work_order WHERE status = #{status} AND created_at BETWEEN #{startTime} AND #{endTime}")
    int countByStatusAndTimeRange(@Param("status") String status, @Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);
}
