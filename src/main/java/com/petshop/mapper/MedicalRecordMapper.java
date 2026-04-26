package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MedicalRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MedicalRecordMapper extends BaseMapper<MedicalRecord> {

    @Select("SELECT m.* FROM medical_record m WHERE m.pet_id = #{petId} ORDER BY m.visit_date DESC")
    List<MedicalRecord> selectByPetId(@Param("petId") Integer petId);

    @Select("SELECT m.* FROM medical_record m WHERE m.doctor_id = #{doctorId} ORDER BY m.visit_date DESC")
    List<MedicalRecord> selectByDoctorId(@Param("doctorId") Integer doctorId);

    @Select("SELECT m.* FROM medical_record m WHERE m.appointment_id = #{appointmentId}")
    MedicalRecord selectByAppointmentId(@Param("appointmentId") Integer appointmentId);
}
