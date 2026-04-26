package com.petshop.mapper.erp.warehouse;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.warehouse.ColdChainRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * 冷链温度记录 Mapper 接口
 */
@Mapper
public interface ColdChainRecordMapper extends BaseMapper<ColdChainRecord> {
}
