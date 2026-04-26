package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskRule;
import org.apache.ibatis.annotations.Mapper;

/**
 * 风控规则 Mapper 接口
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Mapper
public interface RiskRuleMapper extends BaseMapper<RiskRule> {

}
