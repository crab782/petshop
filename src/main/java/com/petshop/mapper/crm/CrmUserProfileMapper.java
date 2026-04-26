package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmUserProfile;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CrmUserProfileMapper extends BaseMapper<CrmUserProfile> {

    @Select("SELECT * FROM crm_user_profile WHERE user_id = #{userId}")
    CrmUserProfile selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM crm_user_profile WHERE risk_level = #{riskLevel}")
    List<CrmUserProfile> selectByRiskLevel(@Param("riskLevel") String riskLevel);

    @Select("SELECT * FROM crm_user_profile WHERE churn_risk = #{churnRisk}")
    List<CrmUserProfile> selectByChurnRisk(@Param("churnRisk") String churnRisk);
}
