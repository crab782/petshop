package com.petshop.mapper.erp.purchase;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.purchase.Supplier;
import org.apache.ibatis.annotations.Mapper;

/**
 * 供应商信息 Mapper 接口
 */
@Mapper
public interface SupplierMapper extends BaseMapper<Supplier> {
}
