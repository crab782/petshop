package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsServiceQualityMonitor;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务质量监控 Mapper 接口
 * 用于监控服务质量指标
 */
@Mapper
public interface PmsServiceQualityMonitorMapper extends BaseMapper<PmsServiceQualityMonitor> {

    /**
     * 根据商家 ID 查询监控记录
     * @param merchantId 商家 ID
     * @return 监控记录列表
     */
    @Select("SELECT * FROM pms_service_quality_monitor WHERE merchant_id = #{merchantId} ORDER BY monitor_time DESC")
    List<PmsServiceQualityMonitor> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据服务项 ID 查询监控记录
     * @param serviceItemId 服务项 ID
     * @return 监控记录列表
     */
    @Select("SELECT * FROM pms_service_quality_monitor WHERE service_item_id = #{serviceItemId} ORDER BY monitor_time DESC")
    List<PmsServiceQualityMonitor> selectByServiceItemId(@Param("serviceItemId") Integer serviceItemId);

    /**
     * 根据监控类型查询
     * @param monitorType 监控类型
     * @return 监控记录列表
     */
    @Select("SELECT * FROM pms_service_quality_monitor WHERE monitor_type = #{monitorType} ORDER BY monitor_time DESC")
    List<PmsServiceQualityMonitor> selectByMonitorType(@Param("monitorType") String monitorType);

    /**
     * 根据评价结果查询
     * @param evaluationResult 评价结果
     * @return 监控记录列表
     */
    @Select("SELECT * FROM pms_service_quality_monitor WHERE evaluation_result = #{evaluationResult} ORDER BY monitor_time DESC")
    List<PmsServiceQualityMonitor> selectByEvaluationResult(@Param("evaluationResult") String evaluationResult);

    /**
     * 查询指定时间范围内的监控记录
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 监控记录列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_service_quality_monitor " +
            "WHERE merchant_id = #{merchantId} " +
            "AND monitor_time BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY monitor_time DESC" +
            "</script>")
    List<PmsServiceQualityMonitor> selectByTimeRange(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计合格率
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 合格率
     */
    @Select("<script>" +
            "SELECT COUNT(CASE WHEN evaluation_result = 'qualified' THEN 1 END) * 1.0 / COUNT(*) " +
            "FROM pms_service_quality_monitor " +
            "WHERE merchant_id = #{merchantId} " +
            "AND monitor_time BETWEEN #{startTime} AND #{endTime}" +
            "</script>")
    Double calculateQualificationRate(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计监控数量
     * @param merchantId 商家 ID
     * @param monitorType 监控类型
     * @return 监控数量
     */
    @Select("SELECT COUNT(*) FROM pms_service_quality_monitor WHERE merchant_id = #{merchantId} AND monitor_type = #{monitorType}")
    Integer countByMerchantAndType(@Param("merchantId") Integer merchantId, @Param("monitorType") String monitorType);
}
