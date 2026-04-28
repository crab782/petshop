package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MonitoringAlert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MonitoringAlertMapper extends BaseMapper<MonitoringAlert> {

    @Select("SELECT * FROM monitoring_alert WHERE status = #{status} ORDER BY alert_level DESC, created_at DESC")
    List<MonitoringAlert> findByStatus(@Param("status") String status);

    @Select("SELECT * FROM monitoring_alert WHERE alert_type = #{alertType} ORDER BY created_at DESC")
    List<MonitoringAlert> findByAlertType(@Param("alertType") String alertType);

    @Select("SELECT * FROM monitoring_alert WHERE alert_level = #{alertLevel} ORDER BY created_at DESC")
    List<MonitoringAlert> findByAlertLevel(@Param("alertLevel") String alertLevel);

    @Select("SELECT * FROM monitoring_alert WHERE service_name = #{serviceName} ORDER BY created_at DESC")
    List<MonitoringAlert> findByServiceName(@Param("serviceName") String serviceName);

    @Select("SELECT * FROM monitoring_alert WHERE metric_type = #{metricType} ORDER BY created_at DESC")
    List<MonitoringAlert> findByMetricType(@Param("metricType") String metricType);

    @Select("SELECT COUNT(*) FROM monitoring_alert WHERE status = #{status}")
    int countByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM monitoring_alert WHERE alert_level = #{alertLevel} AND status IN ('pending', 'processing')")
    int countActiveByAlertLevel(@Param("alertLevel") String alertLevel);

    @Select("SELECT COUNT(*) FROM monitoring_alert WHERE service_name = #{serviceName} AND status IN ('pending', 'processing')")
    int countActiveByServiceName(@Param("serviceName") String serviceName);
}
