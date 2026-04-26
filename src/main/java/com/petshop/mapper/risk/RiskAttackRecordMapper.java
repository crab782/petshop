package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskAttackRecord;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 攻击记录 Mapper 接口
 * 用于记录和追踪系统攻击行为
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "攻击记录 Mapper", description = "用于记录和追踪系统攻击行为")
public interface RiskAttackRecordMapper extends BaseMapper<RiskAttackRecord> {

    /**
     * 按攻击类型统计攻击记录
     * 
     * @param attackType 攻击类型
     * @return 攻击记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_attack_record WHERE attack_type = #{attackType}")
    Long countByAttackType(@Param("attackType") String attackType);

    /**
     * 按风险等级统计攻击记录
     * 
     * @param riskLevel 风险等级
     * @return 攻击记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_attack_record WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按处理状态统计攻击记录
     * 
     * @param handleStatus 处理状态
     * @return 攻击记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_attack_record WHERE handle_status = #{handleStatus}")
    Long countByHandleStatus(@Param("handleStatus") String handleStatus);

    /**
     * 按时间范围统计攻击记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 攻击记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_attack_record WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理的攻击记录
     * 
     * @return 待处理的攻击记录列表
     */
    @Select("SELECT * FROM risk_attack_record WHERE handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskAttackRecord> selectPendingRecords();

    /**
     * 查询已处理的攻击记录
     * 
     * @return 已处理的攻击记录列表
     */
    @Select("SELECT * FROM risk_attack_record WHERE handle_status = 'HANDLED' ORDER BY handled_time DESC")
    List<RiskAttackRecord> selectHandledRecords();

    /**
     * 查询高风险攻击记录
     * 
     * @return 高风险攻击记录列表
     */
    @Select("SELECT * FROM risk_attack_record WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskAttackRecord> selectHighRiskRecords();

    /**
     * 按 IP 地址查询攻击记录
     * 
     * @param ipAddress IP 地址
     * @return 攻击记录列表
     */
    @Select("SELECT * FROM risk_attack_record WHERE ip_address = #{ipAddress} " +
            "ORDER BY created_at DESC")
    List<RiskAttackRecord> selectByIpAddress(@Param("ipAddress") String ipAddress);

    /**
     * 按时间范围和处理状态查询攻击记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param handleStatus 处理状态
     * @return 攻击记录列表
     */
    @Select("SELECT * FROM risk_attack_record WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND handle_status = #{handleStatus} ORDER BY created_at DESC")
    List<RiskAttackRecord> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("handleStatus") String handleStatus);

    /**
     * 统计各攻击类型的攻击数量
     * 
     * @return 攻击类型和数量映射
     */
    @Select("SELECT attack_type, COUNT(*) as count FROM risk_attack_record " +
            "GROUP BY attack_type")
    List<Map<String, Object>> groupByAttackType();

    /**
     * 统计各风险等级的攻击数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_attack_record " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 统计各处理状态的攻击数量
     * 
     * @return 处理状态和数量映射
     */
    @Select("SELECT handle_status, COUNT(*) as count FROM risk_attack_record " +
            "GROUP BY handle_status")
    List<Map<String, Object>> groupByHandleStatus();

    /**
     * 查询最近的攻击记录
     * 
     * @param limit 限制数量
     * @return 攻击记录列表
     */
    @Select("SELECT * FROM risk_attack_record ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskAttackRecord> selectRecentRecords(@Param("limit") Integer limit);

    /**
     * 查询同一 IP 地址的攻击次数统计
     * 
     * @return IP 地址和攻击次数映射
     */
    @Select("SELECT ip_address, COUNT(*) as attack_count FROM risk_attack_record " +
            "GROUP BY ip_address ORDER BY attack_count DESC")
    List<Map<String, Object>> countByIpAddress();

    /**
     * 查询频繁攻击的 IP 地址（攻击次数超过阈值）
     * 
     * @param threshold 攻击次数阈值
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return IP 地址和攻击次数映射
     */
    @Select("SELECT ip_address, COUNT(*) as attack_count FROM risk_attack_record " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY ip_address HAVING attack_count >= #{threshold} ORDER BY attack_count DESC")
    List<Map<String, Object>> countFrequentAttackIps(
            @Param("threshold") Integer threshold,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询已拦截的攻击记录
     * 
     * @return 已拦截的攻击记录列表
     */
    @Select("SELECT * FROM risk_attack_record WHERE is_blocked = 1 ORDER BY created_at DESC")
    List<RiskAttackRecord> selectBlockedRecords();
}
