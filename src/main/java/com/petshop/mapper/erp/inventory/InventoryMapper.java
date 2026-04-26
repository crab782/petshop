package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.inventory.Inventory;
import org.apache.ibatis.annotations.Mapper;

/**
 * 库存信息 Mapper 接口
 */
@Mapper
public interface InventoryMapper extends BaseMapper<Inventory> {
}
