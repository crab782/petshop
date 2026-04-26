package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskTransactionWarning;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 交易预警 Mapper 接口
 * 用于交易风险预警的生成和管理
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "交易预警 Mapper", description = "用于交易风险预警的生成和管理")
public interface RiskTransactionWarningMapper extends BaseMapper<RiskTransactionWarning> {

    /**
     * 按预警等级统计预警记录
     * 
     * @param warningLevel 预警等级
     * @return 预警记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_warning WHERE warning_level = #{warningLevel}")
    Long countByWarningLevel(@Param("warningLevel") String warningLevel);

    /**
     * 按处理状态统计预警记录
     * 
     * @param handleStatus 处理状态
     * @return 预警记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_warning WHERE handle_status = #{handleStatus}")
    Long countByHandleStatus(@Param("handleStatus") String handleStatus);

    /**
     * 按预警类型统计预警记录
     * 
     * @param warningType 预警类型
     * @return 预警记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_warning WHERE warning_type = #{warningType}")
    Long countByWarningType(@Param("warningType") String warningType);

    /**
     * 按时间范围统计预警记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 预警记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_transaction_warning WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理的预警记录
     * 
     * @return 待处理的预警记录列表
     */
    @Select("SELECT * FROM risk_transaction_warning WHERE handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskTransactionWarning> selectPendingRecords();

    /**
     * 查询未处理的预警记录
     * 
     * @return 未处理的预警记录列表
     */
    @Select("SELECT * FROM risk_transaction_warning WHERE is_handled = 0 ORDER BY created_at DESC")
    List<RiskTransactionWarning> selectUnhandledRecords();

    /**
     * 查询高风险预警记录
     * 
     * @return 高风险预警记录列表
     */
    @Select("SELECT * FROM risk_transaction_warning WHERE warning_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskTransactionWarning> selectHighRiskRecords();

    /**
     * 按用户 ID 查询预警记录
     * 
     * @param userId 用户 ID
     * @return 预警记录列表
     */
    @Select("SELECT * FROM risk_transaction_warning WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<RiskTransactionWarning> selectByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围和预警等级查询预警记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param warningLevel 预警等级
     * @return 预警记录列表
     */
    @Select("SELECT * FROM risk_transaction_warning WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND warning_level = #{warningLevel} ORDER BY created_at DESC")
    List<RiskTransactionWarning> selectByTimeRangeAndWarningLevel(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("warningLevel") String warningLevel);

    /**
     * 统计各预警等级的预警数量
     * 
     * @return 预警等级和数量映射
     */
    @Select("SELECT warning_level, COUNT(*) as count FROM risk_transaction_warning " +
            "GROUP BY warning_level")
    List<Map<String, Object>> groupByWarningLevel();

    /**
     * 统计各处理状态的预警数量
     * 
     * @return 处理状态和数量映射
     */
    @Select("SELECT handle_status, COUNT(*) as count FROM risk_transaction_warning " +
            "GROUP BY handle_status")
    List<Map<String, Object>> groupByHandleStatus();

    /**
     * 统计各预警类型的预警数量
     * 
     * @return 预警类型和数量映射
     */
    @Select("SELECT warning_type, COUNT(*) as count FROM risk_transaction_warning " +
            "GROUP BY warning_type")
    List<Map<String, Object>> groupByWarningType();

    /**
     * 查询用户的未处理预警记录
     * 
     * @param userId 用户 ID
     * @return 未处理预警记录列表
     */
    @Select("SELECT * FROM risk_transaction_warning WHERE user_id = #{userId} " +
            "AND is_handled = 0 ORDER BY created_at DESC")
    List<RiskTransactionWarning> selectByUserIdAndUnhandled(@Param("userId") Long userId);

    /**
     * 查询关联商家的预警统计
     * 
     * @return 商家 ID 和预警数量映射
     */
    @Select("SELECT merchant_id, COUNT(*) as warning_count FROM risk_transaction_warning " +
            "GROUP BY merchant_id ORDER BY warning_count DESC")
    List<Map<String, Object>> countByMerchantId();
}
