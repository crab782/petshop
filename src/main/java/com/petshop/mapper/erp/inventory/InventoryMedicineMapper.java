package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.inventory.InventoryMedicine;
import org.apache.ibatis.annotations.Mapper;

/**
 * 药品库存 Mapper 接口
 */
@Mapper
public interface InventoryMedicineMapper extends BaseMapper<InventoryMedicine> {
}
