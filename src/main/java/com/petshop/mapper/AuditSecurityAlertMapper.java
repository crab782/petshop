package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.audit.AuditSecurityAlert;
import org.apache.ibatis.annotations.Mapper;

/**
 * 安全告警 Mapper 接口
 */
@Mapper
public interface AuditSecurityAlertMapper extends BaseMapper<AuditSecurityAlert> {
}
