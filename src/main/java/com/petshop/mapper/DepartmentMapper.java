package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Department;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface DepartmentMapper extends BaseMapper<Department> {

    @Select("SELECT d.* FROM department d WHERE d.pet_type_id = #{petTypeId} AND d.status = 'active'")
    List<Department> selectByPetTypeId(@Param("petTypeId") Integer petTypeId);

    @Select("SELECT d.* FROM department d WHERE d.status = 'active' ORDER BY d.name")
    List<Department> selectAllActive();
}
