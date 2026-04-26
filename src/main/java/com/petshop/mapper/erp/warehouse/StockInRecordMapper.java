package com.petshop.mapper.erp.warehouse;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.warehouse.StockInRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * 入库记录 Mapper 接口
 */
@Mapper
public interface StockInRecordMapper extends BaseMapper<StockInRecord> {
}
