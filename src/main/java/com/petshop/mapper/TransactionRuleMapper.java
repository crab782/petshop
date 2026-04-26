package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.TransactionRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TransactionRuleMapper extends BaseMapper<TransactionRule> {

    @Select("SELECT * FROM `transaction_rule` WHERE rule_type = #{ruleType}")
    List<TransactionRule> selectByRuleType(@Param("ruleType") String ruleType);

    @Select("SELECT * FROM `transaction_rule` WHERE status = #{status}")
    List<TransactionRule> selectByStatus(@Param("status") String status);
}
