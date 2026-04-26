package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskDataAccessLog;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 数据访问日志 Mapper 接口
 * 用于记录和审计数据访问行为
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "数据访问日志 Mapper", description = "用于记录和审计数据访问行为")
public interface RiskDataAccessLogMapper extends BaseMapper<RiskDataAccessLog> {

    /**
     * 按访问类型统计访问日志
     * 
     * @param accessType 访问类型
     * @return 访问日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_access_log WHERE access_type = #{accessType}")
    Long countByAccessType(@Param("accessType") String accessType);

    /**
     * 按用户 ID 统计访问日志
     * 
     * @param userId 用户 ID
     * @return 访问日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_access_log WHERE user_id = #{userId}")
    Long countByUserId(@Param("userId") Long userId);

    /**
     * 按数据表名统计访问日志
     * 
     * @param tableName 数据表名
     * @return 访问日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_access_log WHERE table_name = #{tableName}")
    Long countByTableName(@Param("tableName") String tableName);

    /**
     * 按时间范围统计访问日志
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 访问日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_access_log WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询异常的访问日志
     * 
     * @return 异常的访问日志列表
     */
    @Select("SELECT * FROM risk_data_access_log WHERE is_abnormal = 1 ORDER BY created_at DESC")
    List<RiskDataAccessLog> selectAbnormalLogs();

    /**
     * 查询最近的访问日志
     * 
     * @param limit 限制数量
     * @return 访问日志列表
     */
    @Select("SELECT * FROM risk_data_access_log ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskDataAccessLog> selectRecentLogs(@Param("limit") Integer limit);

    /**
     * 按用户 ID 查询访问日志
     * 
     * @param userId 用户 ID
     * @return 访问日志列表
     */
    @Select("SELECT * FROM risk_data_access_log WHERE user_id = #{userId} " +
            "ORDER BY created_at DESC")
    List<RiskDataAccessLog> selectByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围和访问类型查询访问日志
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param accessType 访问类型
     * @return 访问日志列表
     */
    @Select("SELECT * FROM risk_data_access_log WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND access_type = #{accessType} ORDER BY created_at DESC")
    List<RiskDataAccessLog> selectByTimeRangeAndType(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("accessType") String accessType);

    /**
     * 统计各访问类型的访问数量
     * 
     * @return 访问类型和数量映射
     */
    @Select("SELECT access_type, COUNT(*) as count FROM risk_data_access_log " +
            "GROUP BY access_type")
    List<Map<String, Object>> groupByAccessType();

    /**
     * 统计各数据表的访问数量
     * 
     * @return 数据表名和数量映射
     */
    @Select("SELECT table_name, COUNT(*) as count FROM risk_data_access_log " +
            "GROUP BY table_name ORDER BY count DESC")
    List<Map<String, Object>> groupByTableName();

    /**
     * 统计各用户的访问数量
     * 
     * @return 用户 ID 和数量映射
     */
    @Select("SELECT user_id, COUNT(*) as count FROM risk_data_access_log " +
            "GROUP BY user_id ORDER BY count DESC")
    List<Map<String, Object>> groupByUserId();

    /**
     * 查询用户的异常访问记录
     * 
     * @param userId 用户 ID
     * @return 异常访问日志列表
     */
    @Select("SELECT * FROM risk_data_access_log WHERE user_id = #{userId} " +
            "AND is_abnormal = 1 ORDER BY created_at DESC")
    List<RiskDataAccessLog> selectByUserIdAndAbnormal(@Param("userId") Long userId);

    /**
     * 查询特定数据表的异常访问记录
     * 
     * @param tableName 数据表名
     * @return 异常访问日志列表
     */
    @Select("SELECT * FROM risk_data_access_log WHERE table_name = #{tableName} " +
            "AND is_abnormal = 1 ORDER BY created_at DESC")
    List<RiskDataAccessLog> selectByTableNameAndAbnormal(@Param("tableName") String tableName);

    /**
     * 查询高频访问记录（访问次数超过阈值）
     * 
     * @param threshold 访问次数阈值
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 用户 ID 和访问次数映射
     */
    @Select("SELECT user_id, COUNT(*) as access_count FROM risk_data_access_log " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY user_id HAVING access_count >= #{threshold} ORDER BY access_count DESC")
    List<Map<String, Object>> countHighFrequencyAccess(
            @Param("threshold") Integer threshold,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
