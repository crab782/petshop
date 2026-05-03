package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsAppointmentReminder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface PmsAppointmentReminderMapper extends BaseMapper<PmsAppointmentReminder> {

    @Select("SELECT * FROM pms_appointment_reminder WHERE merchant_id = #{merchantId} AND appointment_id = #{appointmentId}")
    List<PmsAppointmentReminder> selectByAppointmentId(@Param("merchantId") Integer merchantId, @Param("appointmentId") Integer appointmentId);

    @Select("SELECT * FROM pms_appointment_reminder WHERE send_status = 'pending' AND reminder_time <= #{now}")
    List<PmsAppointmentReminder> selectPendingReminders(@Param("now") LocalDateTime now);
}
