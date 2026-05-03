package com.petshop.mapper.erp.product;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ProductCategory;
import org.apache.ibatis.annotations.Mapper;

/**
 * 商品分类 Mapper 接口
 */
@Mapper("erpProductCategoryMapper")
public interface ProductCategoryMapper extends BaseMapper<ProductCategory> {
}
