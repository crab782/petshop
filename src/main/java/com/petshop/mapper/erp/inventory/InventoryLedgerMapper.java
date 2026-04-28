package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.inventory.InventoryLedger;
import org.apache.ibatis.annotations.Mapper;

/**
 * 库存台账 Mapper 接口
 */
@Mapper
public interface InventoryLedgerMapper extends BaseMapper<InventoryLedger> {
}
