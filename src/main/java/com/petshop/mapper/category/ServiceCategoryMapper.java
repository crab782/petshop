package com.petshop.mapper.category;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.category.ServiceCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ServiceCategoryMapper extends BaseMapper<ServiceCategory> {

    List<ServiceCategory> selectChildren(@Param("parentId") Integer parentId);

    List<ServiceCategory> selectTree(@Param("parentId") Integer parentId);
}
