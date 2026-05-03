package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.inventory.InventoryTransfer;
import org.apache.ibatis.annotations.Mapper;

/**
 * 库存调拨 Mapper 接口
 */
@Mapper
public interface InventoryTransferMapper extends BaseMapper<InventoryTransfer> {
}
