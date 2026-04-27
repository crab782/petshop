package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CurrencyRateHistory;
import org.apache.ibatis.annotations.Mapper;

/**
 * 汇率历史Mapper接口
 */
@Mapper
public interface CurrencyRateHistoryMapper extends BaseMapper<CurrencyRateHistory> {
}
