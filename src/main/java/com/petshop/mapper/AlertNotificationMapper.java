package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.monitor.AlertNotification;
import org.apache.ibatis.annotations.Mapper;

/**
 * 告警通知 Mapper 接口
 */
@Mapper
public interface AlertNotificationMapper extends BaseMapper<AlertNotification> {
}
