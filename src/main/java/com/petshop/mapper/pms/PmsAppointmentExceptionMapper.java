package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsAppointmentException;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PmsAppointmentExceptionMapper extends BaseMapper<PmsAppointmentException> {

    @Select("SELECT * FROM pms_appointment_exception WHERE merchant_id = #{merchantId} AND status = #{status} ORDER BY created_at DESC")
    List<PmsAppointmentException> selectByMerchantAndStatus(@Param("merchantId") Integer merchantId, @Param("status") String status);
}
