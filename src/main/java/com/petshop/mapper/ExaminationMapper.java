package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Examination;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ExaminationMapper extends BaseMapper<Examination> {

    @Select("SELECT e.* FROM examination e WHERE e.medical_record_id = #{medicalRecordId} ORDER BY e.examination_date DESC")
    List<Examination> selectByMedicalRecordId(@Param("medicalRecordId") Integer medicalRecordId);
}
