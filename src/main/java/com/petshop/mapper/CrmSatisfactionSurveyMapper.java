package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmSatisfactionSurvey;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmSatisfactionSurveyMapper extends BaseMapper<CrmSatisfactionSurvey> {
    
    @Select("SELECT * FROM `crm_satisfaction_survey` WHERE customer_id = #{customerId} ORDER BY created_at DESC")
    List<CrmSatisfactionSurvey> selectByCustomerId(@Param("customerId") Integer customerId);
    
    @Select("SELECT * FROM `crm_satisfaction_survey` WHERE order_id = #{orderId}")
    CrmSatisfactionSurvey selectByOrderId(@Param("orderId") Integer orderId);
    
    @Select("SELECT AVG(satisfaction_score) FROM `crm_satisfaction_survey` WHERE staff_id = #{staffId}")
    Double getAverageScoreByStaff(@Param("staffId") Integer staffId);
}
