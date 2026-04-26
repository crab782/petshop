package com.petshop.mapper.category;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.category.CategoryAttribute;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CategoryAttributeMapper extends BaseMapper<CategoryAttribute> {

    List<CategoryAttribute> selectByCategoryId(@Param("categoryType") String categoryType, @Param("categoryId") Integer categoryId);
}
