package com.petshop.mapper.erp.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.finance.FinanceInvoice;
import org.apache.ibatis.annotations.Mapper;

/**
 * 发票管理 Mapper 接口
 */
@Mapper
public interface FinanceInvoiceMapper extends BaseMapper<FinanceInvoice> {
}
