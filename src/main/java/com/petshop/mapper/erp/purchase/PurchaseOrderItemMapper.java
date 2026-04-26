package com.petshop.mapper.erp.purchase;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.purchase.PurchaseOrderItem;
import org.apache.ibatis.annotations.Mapper;

/**
 * 采购订单明细 Mapper 接口
 */
@Mapper
public interface PurchaseOrderItemMapper extends BaseMapper<PurchaseOrderItem> {
}
