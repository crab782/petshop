package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsViolationRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 违规记录 Mapper 接口
 * 用于记录商家服务违规行为
 */
@Mapper
public interface PmsViolationRecordMapper extends BaseMapper<PmsViolationRecord> {

    /**
     * 根据商家 ID 查询违规记录
     * @param merchantId 商家 ID
     * @return 违规记录列表
     */
    @Select("SELECT * FROM pms_violation_record WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<PmsViolationRecord> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据违规类型查询
     * @param violationType 违规类型
     * @return 违规记录列表
     */
    @Select("SELECT * FROM pms_violation_record WHERE violation_type = #{violationType} ORDER BY created_at DESC")
    List<PmsViolationRecord> selectByViolationType(@Param("violationType") String violationType);

    /**
     * 根据严重程度查询
     * @param severityLevel 严重程度
     * @return 违规记录列表
     */
    @Select("SELECT * FROM pms_violation_record WHERE severity_level = #{severityLevel} ORDER BY created_at DESC")
    List<PmsViolationRecord> selectBySeverityLevel(@Param("severityLevel") String severityLevel);

    /**
     * 根据处理状态查询
     * @param status 状态
     * @return 违规记录列表
     */
    @Select("SELECT * FROM pms_violation_record WHERE status = #{status} ORDER BY created_at DESC")
    List<PmsViolationRecord> selectByStatus(@Param("status") String status);

    /**
     * 查询待处理的违规记录
     * @return 违规记录列表
     */
    @Select("SELECT * FROM pms_violation_record WHERE status = 'pending' ORDER BY created_at ASC")
    List<PmsViolationRecord> selectPendingViolations();

    /**
     * 查询指定时间范围内的违规记录
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 违规记录列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_violation_record " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC" +
            "</script>")
    List<PmsViolationRecord> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计违规数量
     * @param merchantId 商家 ID
     * @param status 状态
     * @return 违规数量
     */
    @Select("SELECT COUNT(*) FROM pms_violation_record WHERE merchant_id = #{merchantId} AND status = #{status}")
    Integer countByMerchantAndStatus(@Param("merchantId") Integer merchantId, @Param("status") String status);

    /**
     * 统计罚款总额
     * @param merchantId 商家 ID
     * @return 罚款总额
     */
    @Select("SELECT COALESCE(SUM(penalty_amount), 0) FROM pms_violation_record WHERE merchant_id = #{merchantId}")
    BigDecimal totalPenaltyAmount(@Param("merchantId") Integer merchantId);

    /**
     * 统计各严重程度违规数量
     * @return 统计结果列表
     */
    @Select("SELECT severity_level, COUNT(*) as count FROM pms_violation_record GROUP BY severity_level")
    List<Map<String, Object>> countBySeverity();
}
