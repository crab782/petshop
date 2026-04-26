package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ServiceDepartment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ServiceDepartmentMapper extends BaseMapper<ServiceDepartment> {

    @Select("SELECT sd.* FROM service_department sd WHERE sd.service_id = #{serviceId}")
    List<ServiceDepartment> selectByServiceId(@Param("serviceId") Integer serviceId);

    @Select("SELECT sd.* FROM service_department sd WHERE sd.department_id = #{departmentId}")
    List<ServiceDepartment> selectByDepartmentId(@Param("departmentId") Integer departmentId);
}
