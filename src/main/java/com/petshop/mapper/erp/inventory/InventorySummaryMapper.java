package com.petshop.mapper.erp.inventory;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.InventorySummary;
import org.apache.ibatis.annotations.Mapper;

/**
 * 库存汇总 Mapper 接口
 */
@Mapper
public interface InventorySummaryMapper extends BaseMapper<InventorySummary> {
}
