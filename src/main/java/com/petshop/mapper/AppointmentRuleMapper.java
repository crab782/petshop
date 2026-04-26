package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.AppointmentRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface AppointmentRuleMapper extends BaseMapper<AppointmentRule> {

    @Select("SELECT * FROM `appointment_rule` WHERE rule_type = #{ruleType}")
    List<AppointmentRule> selectByRuleType(@Param("ruleType") String ruleType);

    @Select("SELECT * FROM `appointment_rule` WHERE status = #{status}")
    List<AppointmentRule> selectByStatus(@Param("status") String status);
}
