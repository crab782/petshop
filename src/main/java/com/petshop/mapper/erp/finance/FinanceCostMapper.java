package com.petshop.mapper.erp.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.finance.FinanceCost;
import org.apache.ibatis.annotations.Mapper;

/**
 * 成本核算 Mapper 接口
 */
@Mapper
public interface FinanceCostMapper extends BaseMapper<FinanceCost> {
}
