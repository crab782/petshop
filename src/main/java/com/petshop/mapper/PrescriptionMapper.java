package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Prescription;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PrescriptionMapper extends BaseMapper<Prescription> {

    @Select("SELECT p.* FROM prescription p WHERE p.medical_record_id = #{medicalRecordId} ORDER BY p.prescription_date DESC")
    List<Prescription> selectByMedicalRecordId(@Param("medicalRecordId") Integer medicalRecordId);

    @Select("SELECT p.* FROM prescription p WHERE p.doctor_id = #{doctorId} ORDER BY p.prescription_date DESC")
    List<Prescription> selectByDoctorId(@Param("doctorId") Integer doctorId);
}
