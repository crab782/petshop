package com.petshop.mapper.erp.sales;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.sales.SalesOrder;
import org.apache.ibatis.annotations.Mapper;

/**
 * 销售订单 Mapper 接口
 */
@Mapper
public interface SalesOrderMapper extends BaseMapper<SalesOrder> {
}
