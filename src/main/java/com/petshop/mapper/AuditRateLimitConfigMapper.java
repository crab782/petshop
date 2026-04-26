package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.audit.AuditRateLimitConfig;
import org.apache.ibatis.annotations.Mapper;

/**
 * 限流配置 Mapper 接口
 */
@Mapper
public interface AuditRateLimitConfigMapper extends BaseMapper<AuditRateLimitConfig> {
}
