package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskDataAnomaly;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 数据异常 Mapper 接口
 * 用于检测和记录数据异常行为
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "数据异常 Mapper", description = "用于检测和记录数据异常行为")
public interface RiskDataAnomalyMapper extends BaseMapper<RiskDataAnomaly> {

    /**
     * 按异常类型统计异常记录
     * 
     * @param anomalyType 异常类型
     * @return 异常记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_anomaly WHERE anomaly_type = #{anomalyType}")
    Long countByAnomalyType(@Param("anomalyType") String anomalyType);

    /**
     * 按风险等级统计异常记录
     * 
     * @param riskLevel 风险等级
     * @return 异常记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_anomaly WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按处理状态统计异常记录
     * 
     * @param handleStatus 处理状态
     * @return 异常记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_anomaly WHERE handle_status = #{handleStatus}")
    Long countByHandleStatus(@Param("handleStatus") String handleStatus);

    /**
     * 按时间范围统计异常记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 异常记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_anomaly WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理的异常记录
     * 
     * @return 待处理的异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly WHERE handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskDataAnomaly> selectPendingRecords();

    /**
     * 查询已处理的异常记录
     * 
     * @return 已处理的异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly WHERE handle_status = 'HANDLED' ORDER BY handled_time DESC")
    List<RiskDataAnomaly> selectHandledRecords();

    /**
     * 查询高风险异常记录
     * 
     * @return 高风险异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskDataAnomaly> selectHighRiskRecords();

    /**
     * 按用户 ID 查询异常记录
     * 
     * @param userId 用户 ID
     * @return 异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<RiskDataAnomaly> selectByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围和处理状态查询异常记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param handleStatus 处理状态
     * @return 异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND handle_status = #{handleStatus} ORDER BY created_at DESC")
    List<RiskDataAnomaly> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("handleStatus") String handleStatus);

    /**
     * 统计各异常类型的异常数量
     * 
     * @return 异常类型和数量映射
     */
    @Select("SELECT anomaly_type, COUNT(*) as count FROM risk_data_anomaly " +
            "GROUP BY anomaly_type")
    List<Map<String, Object>> groupByAnomalyType();

    /**
     * 统计各风险等级的异常数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_data_anomaly " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 统计各处理状态的异常数量
     * 
     * @return 处理状态和数量映射
     */
    @Select("SELECT handle_status, COUNT(*) as count FROM risk_data_anomaly " +
            "GROUP BY handle_status")
    List<Map<String, Object>> groupByHandleStatus();

    /**
     * 查询用户的未处理异常记录
     * 
     * @param userId 用户 ID
     * @return 未处理异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly WHERE user_id = #{userId} " +
            "AND handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskDataAnomaly> selectByUserIdAndPending(@Param("userId") Long userId);

    /**
     * 查询最近的异常记录
     * 
     * @param limit 限制数量
     * @return 异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskDataAnomaly> selectRecentRecords(@Param("limit") Integer limit);

    /**
     * 查询需要紧急处理的高风险异常
     * 
     * @return 高风险且未处理的异常记录列表
     */
    @Select("SELECT * FROM risk_data_anomaly WHERE risk_level = 'CRITICAL' " +
            "AND handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskDataAnomaly> selectCriticalRecords();
}
