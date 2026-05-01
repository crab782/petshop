package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsAppointment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.time.LocalTime;

@Mapper
public interface PmsAppointmentMapper extends BaseMapper<PmsAppointment> {
    
    @Select("SELECT COUNT(*) FROM pms_appointment WHERE merchant_id = #{merchantId} " +
            "AND technician_id = #{technicianId} AND appointment_date = #{date} " +
            "AND appointment_time = #{time} AND id != #{excludeId}")
    int checkConflict(@Param("merchantId") Integer merchantId, 
                      @Param("technicianId") Integer technicianId,
                      @Param("date") LocalDate date, 
                      @Param("time") LocalTime time, 
                      @Param("excludeId") Integer excludeId);
}
