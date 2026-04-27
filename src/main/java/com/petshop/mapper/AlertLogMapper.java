package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.monitor.AlertLog;
import org.apache.ibatis.annotations.Mapper;

/**
 * 告警日志 Mapper 接口
 */
@Mapper
public interface AlertLogMapper extends BaseMapper<AlertLog> {
}
