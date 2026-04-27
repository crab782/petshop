package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.RiskRuleConfig;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface RiskRuleConfigMapper extends BaseMapper<RiskRuleConfig> {

    List<RiskRuleConfig> selectByRuleType(@Param("ruleType") String ruleType);

    List<RiskRuleConfig> selectEnabledRules();

    List<RiskRuleConfig> selectRulesByPriority(@Param("minPriority") Integer minPriority);

    RiskRuleConfig selectByRuleCode(@Param("ruleCode") String ruleCode);

    int incrementVersion(@Param("id") Integer id);
}
