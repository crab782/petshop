package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskLoginRecord;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 登录记录 Mapper 接口
 * 用于用户登录行为的记录和分析
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "登录记录 Mapper", description = "用于用户登录行为的记录和分析")
public interface RiskLoginRecordMapper extends BaseMapper<RiskLoginRecord> {

    /**
     * 按登录状态统计登录记录
     * 
     * @param loginStatus 登录状态
     * @return 登录记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_login_record WHERE login_status = #{loginStatus}")
    Long countByLoginStatus(@Param("loginStatus") String loginStatus);

    /**
     * 按用户 ID 统计登录记录
     * 
     * @param userId 用户 ID
     * @return 登录记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_login_record WHERE user_id = #{userId}")
    Long countByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围统计登录记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 登录记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_login_record WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询失败的登录记录
     * 
     * @return 失败的登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE login_status = 'FAILED' ORDER BY created_at DESC")
    List<RiskLoginRecord> selectFailedRecords();

    /**
     * 查询成功的登录记录
     * 
     * @return 成功的登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE login_status = 'SUCCESS' ORDER BY created_at DESC")
    List<RiskLoginRecord> selectSuccessfulRecords();

    /**
     * 查询异常的登录记录
     * 
     * @return 异常的登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE is_abnormal = 1 ORDER BY created_at DESC")
    List<RiskLoginRecord> selectAbnormalRecords();

    /**
     * 按用户 ID 查询登录记录
     * 
     * @param userId 用户 ID
     * @return 登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<RiskLoginRecord> selectByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围和登录状态查询登录记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param loginStatus 登录状态
     * @return 登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND login_status = #{loginStatus} ORDER BY created_at DESC")
    List<RiskLoginRecord> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("loginStatus") String loginStatus);

    /**
     * 统计各登录状态的登录数量
     * 
     * @return 登录状态和数量映射
     */
    @Select("SELECT login_status, COUNT(*) as count FROM risk_login_record " +
            "GROUP BY login_status")
    List<Map<String, Object>> groupByLoginStatus();

    /**
     * 统计各用户的登录数量
     * 
     * @return 用户 ID 和数量映射
     */
    @Select("SELECT user_id, COUNT(*) as count FROM risk_login_record " +
            "GROUP BY user_id ORDER BY count DESC")
    List<Map<String, Object>> groupByUserId();

    /**
     * 查询用户的失败登录记录
     * 
     * @param userId 用户 ID
     * @return 失败登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE user_id = #{userId} " +
            "AND login_status = 'FAILED' ORDER BY created_at DESC")
    List<RiskLoginRecord> selectByUserIdAndFailed(@Param("userId") Long userId);

    /**
     * 查询频繁失败登录的用户（失败次数超过阈值）
     * 
     * @param threshold 失败次数阈值
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 用户 ID 和失败次数映射
     */
    @Select("SELECT user_id, COUNT(*) as fail_count FROM risk_login_record " +
            "WHERE login_status = 'FAILED' AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY user_id HAVING fail_count >= #{threshold} ORDER BY fail_count DESC")
    List<Map<String, Object>> countFrequentFailedUsers(
            @Param("threshold") Integer threshold,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询最近的登录记录
     * 
     * @param limit 限制数量
     * @return 登录记录列表
     */
    @Select("SELECT * FROM risk_login_record ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskLoginRecord> selectRecentRecords(@Param("limit") Integer limit);

    /**
     * 查询同一 IP 地址的多次登录记录
     * 
     * @param ipAddress IP 地址
     * @param limit 限制数量
     * @return 登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE ip_address = #{ipAddress} " +
            "ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskLoginRecord> selectByIpAddress(@Param("ipAddress") String ipAddress, @Param("limit") Integer limit);

    /**
     * 查询可疑的登录记录（异地登录、异常设备等）
     * 
     * @return 可疑登录记录列表
     */
    @Select("SELECT * FROM risk_login_record WHERE is_suspicious = 1 ORDER BY created_at DESC")
    List<RiskLoginRecord> selectSuspiciousRecords();
}
