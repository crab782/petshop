package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PricingRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PricingRuleMapper extends BaseMapper<PricingRule> {

    @Select("SELECT * FROM `pricing_rule` WHERE rule_type = #{ruleType}")
    List<PricingRule> selectByRuleType(@Param("ruleType") String ruleType);

    @Select("SELECT * FROM `pricing_rule` WHERE status = #{status}")
    List<PricingRule> selectByStatus(@Param("status") String status);
}
