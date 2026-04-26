package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsOperationProject;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 运营项目 Mapper 接口
 * 用于管理运营项目
 */
@Mapper
public interface PmsOperationProjectMapper extends BaseMapper<PmsOperationProject> {

    /**
     * 根据项目类型查询
     * @param projectType 项目类型
     * @return 项目列表
     */
    @Select("SELECT * FROM pms_operation_project WHERE project_type = #{projectType} ORDER BY created_at DESC")
    List<PmsOperationProject> selectByProjectType(@Param("projectType") String projectType);

    /**
     * 根据项目状态查询
     * @param status 状态
     * @return 项目列表
     */
    @Select("SELECT * FROM pms_operation_project WHERE status = #{status} ORDER BY created_at DESC")
    List<PmsOperationProject> selectByStatus(@Param("status") String status);

    /**
     * 根据负责人查询
     * @param managerId 负责人 ID
     * @return 项目列表
     */
    @Select("SELECT * FROM pms_operation_project WHERE manager_id = #{managerId} ORDER BY created_at DESC")
    List<PmsOperationProject> selectByManagerId(@Param("managerId") Integer managerId);

    /**
     * 查询进行中的项目
     * @return 项目列表
     */
    @Select("SELECT * FROM pms_operation_project WHERE status = 'ongoing' ORDER BY created_at DESC")
    List<PmsOperationProject> selectOngoingProjects();

    /**
     * 查询指定时间范围内的项目
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 项目列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_operation_project " +
            "WHERE start_date BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC" +
            "</script>")
    List<PmsOperationProject> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计项目数量
     * @param status 状态
     * @return 项目数量
     */
    @Select("SELECT COUNT(*) FROM pms_operation_project WHERE status = #{status}")
    Integer countByStatus(@Param("status") String status);

    /**
     * 统计项目预算总额
     * @param projectType 项目类型
     * @return 预算总额
     */
    @Select("SELECT COALESCE(SUM(budget), 0) FROM pms_operation_project WHERE project_type = #{projectType}")
    BigDecimal totalBudget(@Param("projectType") String projectType);

    /**
     * 统计项目实际成本
     * @param projectType 项目类型
     * @return 实际成本
     */
    @Select("SELECT COALESCE(SUM(actual_cost), 0) FROM pms_operation_project WHERE project_type = #{projectType}")
    BigDecimal totalActualCost(@Param("projectType") String projectType);

    /**
     * 查询项目进度
     * @param projectId 项目 ID
     * @return 项目进度
     */
    @Select("SELECT progress FROM pms_operation_project WHERE id = #{projectId}")
    Integer getProjectProgress(@Param("projectId") Integer projectId);
}
