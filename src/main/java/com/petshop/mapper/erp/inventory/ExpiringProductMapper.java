package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ExpiringProduct;
import org.apache.ibatis.annotations.Mapper;

/**
 * 临期商品 Mapper 接口
 */
@Mapper
public interface ExpiringProductMapper extends BaseMapper<ExpiringProduct> {
}
