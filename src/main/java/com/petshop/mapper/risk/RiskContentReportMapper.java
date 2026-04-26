package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskContentReport;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 内容举报 Mapper 接口
 * 用于用户举报内容的管理和处理
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "内容举报 Mapper", description = "用于用户举报内容的管理和处理")
public interface RiskContentReportMapper extends BaseMapper<RiskContentReport> {

    /**
     * 按举报类型统计举报记录
     * 
     * @param reportType 举报类型
     * @return 举报记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_content_report WHERE report_type = #{reportType}")
    Long countByReportType(@Param("reportType") String reportType);

    /**
     * 按处理状态统计举报记录
     * 
     * @param handleStatus 处理状态
     * @return 举报记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_content_report WHERE handle_status = #{handleStatus}")
    Long countByHandleStatus(@Param("handleStatus") String handleStatus);

    /**
     * 按时间范围统计举报记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 举报记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_content_report WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理的举报记录
     * 
     * @return 待处理的举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskContentReport> selectPendingRecords();

    /**
     * 查询已处理的举报记录
     * 
     * @return 已处理的举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE handle_status = 'HANDLED' ORDER BY created_at DESC")
    List<RiskContentReport> selectHandledRecords();

    /**
     * 查询高风险举报记录
     * 
     * @param urgencyLevel 紧急程度
     * @return 高风险举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE urgency_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskContentReport> selectHighUrgencyRecords(@Param("urgencyLevel") String urgencyLevel);

    /**
     * 按被举报用户 ID 查询举报记录
     * 
     * @param reportedUserId 被举报用户 ID
     * @return 举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE reported_user_id = #{reportedUserId} " +
            "ORDER BY created_at DESC")
    List<RiskContentReport> selectByReportedUserId(@Param("reportedUserId") Long reportedUserId);

    /**
     * 按举报用户 ID 查询举报记录
     * 
     * @param reporterId 举报用户 ID
     * @return 举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE reporter_id = #{reporterId} ORDER BY created_at DESC")
    List<RiskContentReport> selectByReporterId(@Param("reporterId") Long reporterId);

    /**
     * 按时间范围和处理状态查询举报记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param handleStatus 处理状态
     * @return 举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND handle_status = #{handleStatus} ORDER BY created_at DESC")
    List<RiskContentReport> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("handleStatus") String handleStatus);

    /**
     * 统计各举报类型的举报数量
     * 
     * @return 举报类型和数量映射
     */
    @Select("SELECT report_type, COUNT(*) as count FROM risk_content_report " +
            "GROUP BY report_type")
    List<Map<String, Object>> groupByReportType();

    /**
     * 统计各处理状态的举报数量
     * 
     * @return 处理状态和数量映射
     */
    @Select("SELECT handle_status, COUNT(*) as count FROM risk_content_report " +
            "GROUP BY handle_status")
    List<Map<String, Object>> groupByHandleStatus();

    /**
     * 统计各紧急程度的举报数量
     * 
     * @return 紧急程度和数量映射
     */
    @Select("SELECT urgency_level, COUNT(*) as count FROM risk_content_report " +
            "GROUP BY urgency_level")
    List<Map<String, Object>> groupByUrgencyLevel();

    /**
     * 查询被举报次数最多的用户
     * 
     * @param limit 限制数量
     * @return 用户 ID 和被举报次数映射
     */
    @Select("SELECT reported_user_id, COUNT(*) as report_count FROM risk_content_report " +
            "GROUP BY reported_user_id ORDER BY report_count DESC LIMIT #{limit}")
    List<Map<String, Object>> countTopReportedUsers(@Param("limit") Integer limit);

    /**
     * 查询有效举报记录（举报属实的）
     * 
     * @return 有效举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE audit_result = 'VALID' " +
            "ORDER BY created_at DESC")
    List<RiskContentReport> selectValidReports();

    /**
     * 查询恶意举报记录（举报不属实且为恶意举报）
     * 
     * @return 恶意举报记录列表
     */
    @Select("SELECT * FROM risk_content_report WHERE audit_result = 'INVALID' " +
            "AND is_malicious_report = 1 ORDER BY created_at DESC")
    List<RiskContentReport> selectMaliciousReports();
}
