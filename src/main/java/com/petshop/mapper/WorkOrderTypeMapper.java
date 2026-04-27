package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.oa.WorkOrderType;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 工单类型 Mapper 接口
 */
@Mapper
public interface WorkOrderTypeMapper extends BaseMapper<WorkOrderType> {

    /**
     * 根据状态查询工单类型列表
     */
    @Select("SELECT * FROM work_order_type WHERE status = #{status} ORDER BY sort ASC")
    List<WorkOrderType> findByStatus(@Param("status") String status);

    /**
     * 根据父类型 ID 查询子类型列表
     */
    @Select("SELECT * FROM work_order_type WHERE parent_id = #{parentId} ORDER BY sort ASC")
    List<WorkOrderType> findByParentId(@Param("parentId") Integer parentId);

    /**
     * 根据类型编码查询工单类型
     */
    @Select("SELECT * FROM work_order_type WHERE type_code = #{typeCode}")
    WorkOrderType findByTypeCode(@Param("typeCode") String typeCode);

    /**
     * 查询所有启用的工单类型
     */
    @Select("SELECT * FROM work_order_type WHERE status = 'enabled' ORDER BY sort ASC")
    List<WorkOrderType> findAllEnabled();

    /**
     * 根据默认处理部门 ID 查询工单类型列表
     */
    @Select("SELECT * FROM work_order_type WHERE default_department_id = #{departmentId} AND status = 'enabled' ORDER BY sort ASC")
    List<WorkOrderType> findByDefaultDepartmentId(@Param("departmentId") Integer departmentId);

    /**
     * 根据默认处理人 ID 查询工单类型列表
     */
    @Select("SELECT * FROM work_order_type WHERE default_handler_id = #{handlerId} AND status = 'enabled' ORDER BY sort ASC")
    List<WorkOrderType> findByDefaultHandlerId(@Param("handlerId") Integer handlerId);
}
