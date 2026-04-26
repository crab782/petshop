package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.audit.AuditIpBlacklist;
import org.apache.ibatis.annotations.Mapper;

/**
 * IP 黑名单 Mapper 接口
 */
@Mapper
public interface AuditIpBlacklistMapper extends BaseMapper<AuditIpBlacklist> {
}
