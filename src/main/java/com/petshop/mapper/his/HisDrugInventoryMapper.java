package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDrugInventory;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 药品库存 Mapper 接口
 * 用于药品库存数据的数据库访问
 */
@Mapper
public interface HisDrugInventoryMapper extends BaseMapper<HisDrugInventory> {

}
