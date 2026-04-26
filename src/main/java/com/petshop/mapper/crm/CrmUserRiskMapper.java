package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmUserRisk;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CrmUserRiskMapper extends BaseMapper<CrmUserRisk> {

    @Select("SELECT * FROM crm_user_risk WHERE user_id = #{userId}")
    CrmUserRisk selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM crm_user_risk WHERE risk_level = #{riskLevel}")
    List<CrmUserRisk> selectByRiskLevel(@Param("riskLevel") String riskLevel);

    @Select("SELECT * FROM crm_user_risk WHERE warning_level = #{warningLevel}")
    List<CrmUserRisk> selectByWarningLevel(@Param("warningLevel") String warningLevel);

    @Select("SELECT * FROM crm_user_risk WHERE status = #{status}")
    List<CrmUserRisk> selectByStatus(@Param("status") String status);

    @Select("SELECT * FROM crm_user_risk WHERE churn_probability >= #{threshold}")
    List<CrmUserRisk> selectByChurnProbability(@Param("threshold") Double threshold);
}
