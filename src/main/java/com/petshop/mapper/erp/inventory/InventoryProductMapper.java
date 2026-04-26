package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.inventory.InventoryProduct;
import org.apache.ibatis.annotations.Mapper;

/**
 * 商品库存 Mapper 接口
 */
@Mapper
public interface InventoryProductMapper extends BaseMapper<InventoryProduct> {
}
