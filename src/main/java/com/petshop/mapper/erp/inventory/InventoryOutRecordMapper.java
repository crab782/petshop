package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.inventory.InventoryOutRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * 出库记录 Mapper 接口
 */
@Mapper
public interface InventoryOutRecordMapper extends BaseMapper<InventoryOutRecord> {
}
