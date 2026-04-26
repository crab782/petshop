package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.SlowMovingProduct;
import org.apache.ibatis.annotations.Mapper;

/**
 * 滞销商品 Mapper 接口
 */
@Mapper
public interface SlowMovingProductMapper extends BaseMapper<SlowMovingProduct> {
}
