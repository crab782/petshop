package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskTransactionRecord;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 交易记录风险 Mapper 接口
 * 用于交易风控系统的交易记录查询和统计
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "交易记录风险 Mapper", description = "用于交易风控系统的交易记录查询和统计")
public interface RiskTransactionRecordMapper extends BaseMapper<RiskTransactionRecord> {

    /**
     * 按风险等级统计交易记录数量
     * 
     * @param riskLevel 风险等级
     * @return 交易记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_record WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按状态统计交易记录数量
     * 
     * @param status 状态
     * @return 交易记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_record WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 按时间范围统计交易记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_record WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 按用户 ID 统计风险交易记录
     * 
     * @param userId 用户 ID
     * @return 交易记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_record WHERE user_id = #{userId}")
    Long countByUserId(@Param("userId") Long userId);

    /**
     * 按风险类型统计交易记录
     * 
     * @param riskType 风险类型
     * @return 交易记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_record WHERE risk_type = #{riskType}")
    Long countByRiskType(@Param("riskType") String riskType);

    /**
     * 查询高风险交易记录
     * 
     * @return 高风险交易记录列表
     */
    @Select("SELECT * FROM risk_transaction_record WHERE risk_level IN ('HIGH', 'CRITICAL') ORDER BY created_at DESC")
    List<RiskTransactionRecord> selectHighRiskRecords();

    /**
     * 查询待处理的风险交易记录
     * 
     * @return 待处理的风险交易记录列表
     */
    @Select("SELECT * FROM risk_transaction_record WHERE status = 'PENDING' ORDER BY created_at DESC")
    List<RiskTransactionRecord> selectPendingRecords();

    /**
     * 按时间范围查询风险交易记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param riskLevel 风险等级
     * @return 风险交易记录列表
     */
    @Select("SELECT * FROM risk_transaction_record WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND risk_level = #{riskLevel} ORDER BY created_at DESC")
    List<RiskTransactionRecord> selectByTimeRangeAndRiskLevel(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("riskLevel") String riskLevel);

    /**
     * 统计各风险等级的交易数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_transaction_record GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 统计各状态的交易数量
     * 
     * @return 状态和数量映射
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_transaction_record GROUP BY status")
    List<Map<String, Object>> groupByStatus();

    /**
     * 查询用户的风险交易记录
     * 
     * @param userId 用户 ID
     * @param riskLevel 风险等级
     * @return 风险交易记录列表
     */
    @Select("SELECT * FROM risk_transaction_record WHERE user_id = #{userId} " +
            "AND risk_level = #{riskLevel} ORDER BY created_at DESC")
    List<RiskTransactionRecord> selectByUserIdAndRiskLevel(
            @Param("userId") Long userId,
            @Param("riskLevel") String riskLevel);
}
