package com.petshop.mapper.erp.sales;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.sales.SalesOrderItem;
import org.apache.ibatis.annotations.Mapper;

/**
 * 销售订单明细 Mapper 接口
 */
@Mapper
public interface SalesOrderItemMapper extends BaseMapper<SalesOrderItem> {
}
