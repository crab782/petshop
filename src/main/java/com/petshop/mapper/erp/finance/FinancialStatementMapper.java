package com.petshop.mapper.erp.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.finance.FinanceStatement;
import org.apache.ibatis.annotations.Mapper;

/**
 * 财务报表 Mapper 接口
 */
@Mapper
public interface FinancialStatementMapper extends BaseMapper<FinancialStatement> {
}
