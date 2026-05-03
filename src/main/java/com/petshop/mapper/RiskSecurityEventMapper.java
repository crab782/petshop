package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskSecurityEvent;
import org.apache.ibatis.annotations.Mapper;

/**
 * 风险安全事件 Mapper 接口
 */
@Mapper
public interface RiskSecurityEventMapper extends BaseMapper<RiskSecurityEvent> {
}
