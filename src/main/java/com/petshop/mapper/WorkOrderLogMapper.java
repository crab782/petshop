package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.oa.WorkOrderLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 工单处理记录 Mapper 接口
 */
@Mapper
public interface WorkOrderLogMapper extends BaseMapper<WorkOrderLog> {

    /**
     * 根据工单 ID 查询处理记录列表
     */
    @Select("SELECT * FROM work_order_log WHERE work_order_id = #{workOrderId} ORDER BY created_at DESC")
    List<WorkOrderLog> findByWorkOrderId(@Param("workOrderId") Integer workOrderId);

    /**
     * 根据操作人 ID 查询处理记录列表
     */
    @Select("SELECT * FROM work_order_log WHERE operator_id = #{operatorId} ORDER BY created_at DESC")
    List<WorkOrderLog> findByOperatorId(@Param("operatorId") Integer operatorId);

    /**
     * 根据操作类型查询处理记录列表
     */
    @Select("SELECT * FROM work_order_log WHERE action = #{action} ORDER BY created_at DESC")
    List<WorkOrderLog> findByAction(@Param("action") String action);

    /**
     * 根据工单 ID 和操作类型查询处理记录列表
     */
    @Select("SELECT * FROM work_order_log WHERE work_order_id = #{workOrderId} AND action = #{action} ORDER BY created_at DESC")
    List<WorkOrderLog> findByWorkOrderIdAndAction(@Param("workOrderId") Integer workOrderId, @Param("action") String action);

    /**
     * 根据时间范围查询处理记录列表
     */
    @Select("SELECT * FROM work_order_log WHERE created_at BETWEEN #{startTime} AND #{endTime} ORDER BY created_at DESC")
    List<WorkOrderLog> findByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 根据操作人 ID 和时间范围查询处理记录列表
     */
    @Select("SELECT * FROM work_order_log WHERE operator_id = #{operatorId} AND created_at BETWEEN #{startTime} AND #{endTime} ORDER BY created_at DESC")
    List<WorkOrderLog> findByOperatorIdAndTimeRange(@Param("operatorId") Integer operatorId, @Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 统计工单的处理记录数量
     */
    @Select("SELECT COUNT(*) FROM work_order_log WHERE work_order_id = #{workOrderId}")
    int countByWorkOrderId(@Param("workOrderId") Integer workOrderId);
}
