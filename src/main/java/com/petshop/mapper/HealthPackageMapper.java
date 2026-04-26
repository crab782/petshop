package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.HealthPackage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface HealthPackageMapper extends BaseMapper<HealthPackage> {

    @Select("SELECT hp.* FROM health_package hp WHERE hp.status = 'active' ORDER BY hp.price")
    List<HealthPackage> selectAllActive();

    @Select("SELECT hp.* FROM health_package hp WHERE hp.pet_type_id = #{petTypeId} AND hp.status = 'active'")
    List<HealthPackage> selectByPetTypeId(@Param("petTypeId") Integer petTypeId);
}
