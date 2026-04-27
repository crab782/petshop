package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.monitor.MonitorMetric;
import org.apache.ibatis.annotations.Mapper;

/**
 * 监控指标 Mapper 接口
 */
@Mapper
public interface MonitorMetricMapper extends BaseMapper<MonitorMetric> {
}
