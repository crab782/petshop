package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmCustomerFollowup;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmCustomerFollowupMapper extends BaseMapper<CrmCustomerFollowup> {
    
    @Select("SELECT * FROM `crm_customer_followup` WHERE customer_id = #{customerId} ORDER BY followup_time DESC")
    List<CrmCustomerFollowup> selectByCustomerId(@Param("customerId") Integer customerId);
    
    @Select("SELECT * FROM `crm_customer_followup` WHERE followup_staff = #{staffId} ORDER BY followup_time DESC")
    List<CrmCustomerFollowup> selectByFollowupStaff(@Param("staffId") Integer staffId);
}
