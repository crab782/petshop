package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.audit.AuditApiLog;
import org.apache.ibatis.annotations.Mapper;

/**
 * API 调用日志 Mapper 接口
 */
@Mapper
public interface AuditApiLogMapper extends BaseMapper<AuditApiLog> {
}
