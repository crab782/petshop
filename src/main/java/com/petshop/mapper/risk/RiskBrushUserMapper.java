package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskBrushUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 刷单风险用户 Mapper 接口
 * 用于刷单风险用户的管理和查询
 *
 * @author PetShop
 * @since 2026-04-27
 */
@Mapper
@Tag(name = "刷单风险用户 Mapper", description = "用于刷单风险用户的管理和查询")
public interface RiskBrushUserMapper extends BaseMapper<RiskBrushUser> {

    /**
     * 按风险等级统计
     *
     * @param riskLevel 风险等级
     * @return 用户数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_user WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按状态统计
     *
     * @param status 状态
     * @return 用户数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_user WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 统计黑名单用户数量
     *
     * @return 黑名单用户数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_user WHERE blacklisted = TRUE")
    Long countBlacklisted();

    /**
     * 按 IP 地址统计
     *
     * @param ipAddress IP 地址
     * @return 用户数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_user WHERE ip_address = #{ipAddress}")
    Long countByIpAddress(@Param("ipAddress") String ipAddress);

    /**
     * 按设备 ID 统计
     *
     * @param deviceId 设备 ID
     * @return 用户数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_user WHERE device_id = #{deviceId}")
    Long countByDeviceId(@Param("deviceId") String deviceId);

    /**
     * 查询高风险用户（风险评分>=80）
     *
     * @return 高风险用户列表
     */
    @Select("SELECT * FROM risk_brush_user WHERE risk_score >= 80 " +
            "ORDER BY risk_score DESC")
    List<RiskBrushUser> selectHighRiskUsers();

    /**
     * 查询黑名单用户
     *
     * @return 黑名单用户列表
     */
    @Select("SELECT * FROM risk_brush_user WHERE blacklisted = TRUE " +
            "ORDER BY blacklisted_at DESC")
    List<RiskBrushUser> selectBlacklistedUsers();

    /**
     * 按 IP 地址查询风险用户
     *
     * @param ipAddress IP 地址
     * @return 用户列表
     */
    @Select("SELECT * FROM risk_brush_user WHERE ip_address = #{ipAddress} " +
            "ORDER BY risk_score DESC")
    List<RiskBrushUser> selectByIpAddress(@Param("ipAddress") String ipAddress);

    /**
     * 按设备 ID 查询风险用户
     *
     * @param deviceId 设备 ID
     * @return 用户列表
     */
    @Select("SELECT * FROM risk_brush_user WHERE device_id = #{deviceId} " +
            "ORDER BY risk_score DESC")
    List<RiskBrushUser> selectByDeviceId(@Param("deviceId") String deviceId);

    /**
     * 按用户 ID 查询风险用户
     *
     * @param userId 用户 ID
     * @return 用户记录
     */
    @Select("SELECT * FROM risk_brush_user WHERE user_id = #{userId} " +
            "ORDER BY risk_score DESC LIMIT 1")
    RiskBrushUser selectByUserId(@Param("userId") Integer userId);

    /**
     * 按时间范围查询风险用户
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 用户列表
     */
    @Select("SELECT * FROM risk_brush_user WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC")
    List<RiskBrushUser> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计各风险等级的用户数量
     *
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_brush_user " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 统计各状态的用户数量
     *
     * @return 状态和数量映射
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_brush_user " +
            "GROUP BY status")
    List<Map<String, Object>> groupByStatus();

    /**
     * 统计各模式类型的用户数量
     *
     * @return 模式类型和数量映射
     */
    @Select("SELECT pattern_type, COUNT(*) as count FROM risk_brush_user " +
            "GROUP BY pattern_type")
    List<Map<String, Object>> groupByPatternType();

    /**
     * 更新用户风险评分
     *
     * @param userId     用户 ID
     * @param riskScore  风险评分
     * @param riskLevel  风险等级
     * @param detectionCount 检测次数
     */
    @Update("UPDATE risk_brush_user SET risk_score = #{riskScore}, " +
            "risk_level = #{riskLevel}, detection_count = #{detectionCount}, " +
            "updated_at = NOW() WHERE user_id = #{userId}")
    void updateRiskScore(
            @Param("userId") Integer userId,
            @Param("riskScore") Integer riskScore,
            @Param("riskLevel") String riskLevel,
            @Param("detectionCount") Integer detectionCount);

    /**
     * 将用户加入黑名单
     *
     * @param userId 用户 ID
     * @param reason 拉黑原因
     */
    @Update("UPDATE risk_brush_user SET blacklisted = TRUE, " +
            "blacklisted_at = NOW(), blacklist_reason = #{reason}, " +
            "updated_at = NOW() WHERE user_id = #{userId}")
    void blacklistUser(@Param("userId") Integer userId, @Param("reason") String reason);

    /**
     * 从黑名单移除
     *
     * @param userId 用户 ID
     */
    @Update("UPDATE risk_brush_user SET blacklisted = FALSE, " +
            "blacklisted_at = NULL, blacklist_reason = NULL, " +
            "updated_at = NOW() WHERE user_id = #{userId}")
    void removeFromBlacklist(@Param("userId") Integer userId);

    /**
     * 统计每日新增风险用户数量
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 日期和数量映射
     */
    @Select("SELECT DATE(created_at) as date, COUNT(*) as count FROM risk_brush_user " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY DATE(created_at) ORDER BY date")
    List<Map<String, Object>> countByDate(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
