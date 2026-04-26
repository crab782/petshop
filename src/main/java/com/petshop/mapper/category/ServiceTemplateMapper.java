package com.petshop.mapper.category;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.category.ServiceTemplate;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ServiceTemplateMapper extends BaseMapper<ServiceTemplate> {

    List<ServiceTemplate> selectByCategoryId(@Param("categoryId") Integer categoryId);
}
