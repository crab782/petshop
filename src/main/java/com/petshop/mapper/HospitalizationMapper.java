package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Hospitalization;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface HospitalizationMapper extends BaseMapper<Hospitalization> {

    @Select("SELECT h.* FROM hospitalization h WHERE h.pet_id = #{petId} ORDER BY h.admission_date DESC")
    List<Hospitalization> selectByPetId(@Param("petId") Integer petId);

    @Select("SELECT h.* FROM hospitalization h WHERE h.status = 'admitted' ORDER BY h.admission_date")
    List<Hospitalization> selectAllAdmitted();
}
