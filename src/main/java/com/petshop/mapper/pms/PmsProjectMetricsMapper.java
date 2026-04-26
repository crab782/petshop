package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsProjectMetrics;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 项目指标 Mapper 接口
 * 用于管理运营项目指标
 */
@Mapper
public interface PmsProjectMetricsMapper extends BaseMapper<PmsProjectMetrics> {

    /**
     * 根据项目 ID 查询指标
     * @param projectId 项目 ID
     * @return 指标列表
     */
    @Select("SELECT * FROM pms_project_metrics WHERE project_id = #{projectId} ORDER BY created_at DESC")
    List<PmsProjectMetrics> selectByProjectId(@Param("projectId") Integer projectId);

    /**
     * 根据指标类型查询
     * @param metricsType 指标类型
     * @return 指标列表
     */
    @Select("SELECT * FROM pms_project_metrics WHERE metrics_type = #{metricsType} ORDER BY created_at DESC")
    List<PmsProjectMetrics> selectByMetricsType(@Param("metricsType") String metricsType);

    /**
     * 根据评价结果查询
     * @param evaluationResult 评价结果
     * @return 指标列表
     */
    @Select("SELECT * FROM pms_project_metrics WHERE evaluation_result = #{evaluationResult} ORDER BY created_at DESC")
    List<PmsProjectMetrics> selectByEvaluationResult(@Param("evaluationResult") String evaluationResult);

    /**
     * 查询指定时间范围内的指标
     * @param projectId 项目 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 指标列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_project_metrics " +
            "WHERE project_id = #{projectId} " +
            "AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC" +
            "</script>")
    List<PmsProjectMetrics> selectByTimeRange(
            @Param("projectId") Integer projectId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计指标数量
     * @param projectId 项目 ID
     * @return 指标数量
     */
    @Select("SELECT COUNT(*) FROM pms_project_metrics WHERE project_id = #{projectId}")
    Integer countByProject(@Param("projectId") Integer projectId);

    /**
     * 统计优秀率
     * @param projectId 项目 ID
     * @return 优秀率
     */
    @Select("<script>" +
            "SELECT COUNT(CASE WHEN evaluation_result = 'excellent' THEN 1 END) * 1.0 / COUNT(*) " +
            "FROM pms_project_metrics WHERE project_id = #{projectId}" +
            "</script>")
    Double calculateExcellentRate(@Param("projectId") Integer projectId);

    /**
     * 统计平均权重
     * @param projectId 项目 ID
     * @return 平均权重
     */
    @Select("SELECT AVG(weight) FROM pms_project_metrics WHERE project_id = #{projectId}")
    BigDecimal avgWeight(@Param("projectId") Integer projectId);

    /**
     * 根据指标名称查询
     * @param projectId 项目 ID
     * @param metricsName 指标名称
     * @return 指标信息
     */
    @Select("SELECT * FROM pms_project_metrics WHERE project_id = #{projectId} AND metrics_name = #{metricsName}")
    PmsProjectMetrics selectByName(@Param("projectId") Integer projectId, @Param("metricsName") String metricsName);
}
