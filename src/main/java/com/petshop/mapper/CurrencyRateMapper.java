package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CurrencyRate;
import org.apache.ibatis.annotations.Mapper;

/**
 * 货币汇率Mapper接口
 */
@Mapper
public interface CurrencyRateMapper extends BaseMapper<CurrencyRate> {
}
