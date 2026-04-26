package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.TreatmentOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TreatmentOrderMapper extends BaseMapper<TreatmentOrder> {

    @Select("SELECT t.* FROM treatment_order t WHERE t.medical_record_id = #{medicalRecordId} ORDER BY t.created_at DESC")
    List<TreatmentOrder> selectByMedicalRecordId(@Param("medicalRecordId") Integer medicalRecordId);
}
