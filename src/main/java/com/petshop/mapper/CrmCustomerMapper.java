package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmCustomer;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface CrmCustomerMapper extends BaseMapper<CrmCustomer> {
    
    @Select("SELECT * FROM `crm_customer` WHERE user_id = #{userId}")
    CrmCustomer selectByUserId(@Param("userId") Integer userId);
    
    @Select("SELECT * FROM `crm_customer` WHERE phone = #{phone}")
    CrmCustomer selectByPhone(@Param("phone") String phone);
    
    @Select("SELECT * FROM `crm_customer` WHERE email = #{email}")
    CrmCustomer selectByEmail(@Param("email") String email);
}
