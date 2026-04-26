package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmServiceRequest;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmServiceRequestMapper extends BaseMapper<CrmServiceRequest> {
    
    @Select("SELECT * FROM `crm_service_request` WHERE customer_id = #{customerId} ORDER BY created_at DESC")
    List<CrmServiceRequest> selectByCustomerId(@Param("customerId") Integer customerId);
    
    @Select("SELECT * FROM `crm_service_request` WHERE status = #{status} ORDER BY created_at DESC")
    List<CrmServiceRequest> selectByStatus(@Param("status") String status);
    
    @Select("SELECT * FROM `crm_service_request` WHERE handler_id = #{handlerId} ORDER BY created_at DESC")
    List<CrmServiceRequest> selectByHandlerId(@Param("handlerId") Integer handlerId);
}
