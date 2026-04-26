package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmCustomerTag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmCustomerTagMapper extends BaseMapper<CrmCustomerTag> {
    
    @Select("SELECT * FROM `crm_customer_tag` WHERE customer_id = #{customerId}")
    List<CrmCustomerTag> selectByCustomerId(@Param("customerId") Integer customerId);
    
    @Select("DELETE FROM `crm_customer_tag` WHERE customer_id = #{customerId}")
    void deleteByCustomerId(@Param("customerId") Integer customerId);
}
