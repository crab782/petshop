package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ServiceCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ServiceCategoryMapper extends BaseMapper<ServiceCategory> {

    @Select("SELECT * FROM service_category WHERE parent_id IS NULL ORDER BY sort_order")
    List<ServiceCategory> selectRootCategories();

    @Select("SELECT * FROM service_category WHERE parent_id = #{parentId} ORDER BY sort_order")
    List<ServiceCategory> selectByParentId(@Param("parentId") Integer parentId);

    @Select("SELECT sc.* FROM service_category sc " +
            "LEFT JOIN service_department sd ON sc.id = sd.service_id " +
            "WHERE sd.department_id = #{departmentId}")
    List<ServiceCategory> selectByDepartmentId(@Param("departmentId") Integer departmentId);
}
