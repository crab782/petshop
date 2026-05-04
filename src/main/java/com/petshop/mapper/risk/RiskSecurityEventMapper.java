package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskSecurityEvent;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 安全事件 Mapper 接口
 * 用于安全事件的记录和处理
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Tag(name = "安全事件 Mapper", description = "用于安全事件的记录和处理")
@Mapper
@Component("riskSecurityEventMapper")
public interface RiskSecurityEventMapper extends BaseMapper<RiskSecurityEvent> {

    /**
     * 按事件类型统计安全事件
     * 
     * @param eventType 事件类型
     * @return 安全事件数量
     */
    @Select("SELECT COUNT(*) FROM risk_security_event WHERE event_type = #{eventType}")
    Long countByEventType(@Param("eventType") String eventType);

    /**
     * 按风险等级统计安全事件
     * 
     * @param riskLevel 风险等级
     * @return 安全事件数量
     */
    @Select("SELECT COUNT(*) FROM risk_security_event WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按处理状态统计安全事件
     * 
     * @param handleStatus 处理状态
     * @return 安全事件数量
     */
    @Select("SELECT COUNT(*) FROM risk_security_event WHERE handle_status = #{handleStatus}")
    Long countByHandleStatus(@Param("handleStatus") String handleStatus);

    /**
     * 按时间范围统计安全事件
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 安全事件数量
     */
    @Select("SELECT COUNT(*) FROM risk_security_event WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理的安全事件
     * 
     * @return 待处理的安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskSecurityEvent> selectPendingRecords();

    /**
     * 查询已处理的安全事件
     * 
     * @return 已处理的安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE handle_status = 'HANDLED' ORDER BY handled_time DESC")
    List<RiskSecurityEvent> selectHandledRecords();

    /**
     * 查询高风险安全事件
     * 
     * @return 高风险安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskSecurityEvent> selectHighRiskRecords();

    /**
     * 按用户 ID 查询安全事件
     * 
     * @param userId 用户 ID
     * @return 安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<RiskSecurityEvent> selectByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围和处理状态查询安全事件
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param handleStatus 处理状态
     * @return 安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND handle_status = #{handleStatus} ORDER BY created_at DESC")
    List<RiskSecurityEvent> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("handleStatus") String handleStatus);

    /**
     * 统计各事件类型的安全事件数量
     * 
     * @return 事件类型和数量映射
     */
    @Select("SELECT event_type, COUNT(*) as count FROM risk_security_event " +
            "GROUP BY event_type")
    List<Map<String, Object>> groupByEventType();

    /**
     * 统计各风险等级的安全事件数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_security_event " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 统计各处理状态的安全事件数量
     * 
     * @return 处理状态和数量映射
     */
    @Select("SELECT handle_status, COUNT(*) as count FROM risk_security_event " +
            "GROUP BY handle_status")
    List<Map<String, Object>> groupByHandleStatus();

    /**
     * 查询最近的未处理安全事件
     * 
     * @param limit 限制数量
     * @return 未处理安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE handle_status = 'PENDING' " +
            "ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskSecurityEvent> selectRecentPendingRecords(@Param("limit") Integer limit);

    /**
     * 查询需要紧急处理的高风险安全事件
     * 
     * @return 高风险且未处理的安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE risk_level = 'CRITICAL' " +
            "AND handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskSecurityEvent> selectCriticalRecords();

    /**
     * 查询特定 IP 地址的安全事件
     * 
     * @param ipAddress IP 地址
     * @return 安全事件列表
     */
    @Select("SELECT * FROM risk_security_event WHERE ip_address = #{ipAddress} " +
            "ORDER BY created_at DESC")
    List<RiskSecurityEvent> selectByIpAddress(@Param("ipAddress") String ipAddress);
}
