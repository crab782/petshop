package com.petshop.mapper.erp.warehouse;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.warehouse.StockOutRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * 出库记录 Mapper 接口
 */
@Mapper
public interface StockOutRecordMapper extends BaseMapper<StockOutRecord> {
}
