package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CurrencyConfig;
import org.apache.ibatis.annotations.Mapper;

/**
 * 货币配置Mapper接口
 */
@Mapper
public interface CurrencyConfigMapper extends BaseMapper<CurrencyConfig> {
}
