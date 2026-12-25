package com.petshop.mapper.generated;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.category.ProductCategory;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("genProductCategoryMapper")
public interface GenProductCategoryMapper extends BaseMapper<ProductCategory> {
}
