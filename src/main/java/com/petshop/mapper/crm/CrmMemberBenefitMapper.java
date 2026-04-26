package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmMemberBenefit;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CrmMemberBenefitMapper extends BaseMapper<CrmMemberBenefit> {
    
    @Select("SELECT * FROM `crm_member_benefit` WHERE level_id = #{levelId} AND status = 'active' ORDER BY sort_order")
    List<CrmMemberBenefit> selectByLevelId(@Param("levelId") Integer levelId);
    
    @Select("SELECT * FROM `crm_member_benefit` WHERE benefit_type = #{benefitType} AND status = 'active'")
    List<CrmMemberBenefit> selectByBenefitType(@Param("benefitType") String benefitType);
    
    @Select("SELECT * FROM `crm_member_benefit` WHERE status = 'active' ORDER BY level_id, sort_order")
    List<CrmMemberBenefit> selectAllEnabled();
}
