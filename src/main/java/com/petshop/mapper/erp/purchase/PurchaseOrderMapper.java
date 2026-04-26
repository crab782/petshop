package com.petshop.mapper.erp.purchase;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.purchase.PurchaseOrder;
import org.apache.ibatis.annotations.Mapper;

/**
 * 采购订单 Mapper 接口
 */
@Mapper
public interface PurchaseOrderMapper extends BaseMapper<PurchaseOrder> {
}
