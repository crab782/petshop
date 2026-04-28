package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsHourlyStats;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AnalyticsHourlyStatsMapper extends BaseMapper<AnalyticsHourlyStats> {
}
