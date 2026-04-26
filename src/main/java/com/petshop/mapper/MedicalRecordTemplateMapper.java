package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MedicalRecordTemplate;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MedicalRecordTemplateMapper extends BaseMapper<MedicalRecordTemplate> {

    @Select("SELECT * FROM medical_record_template WHERE status = 'active' ORDER BY name")
    List<MedicalRecordTemplate> selectAllActive();

    @Select("SELECT t.* FROM medical_record_template t WHERE t.pet_type_id = #{petTypeId} AND t.status = 'active'")
    List<MedicalRecordTemplate> selectByPetTypeId(@Param("petTypeId") Integer petTypeId);

    @Select("SELECT t.* FROM medical_record_template t WHERE t.department_id = #{departmentId} AND t.status = 'active'")
    List<MedicalRecordTemplate> selectByDepartmentId(@Param("departmentId") Integer departmentId);
}
