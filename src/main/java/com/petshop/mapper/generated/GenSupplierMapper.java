package com.petshop.mapper.generated;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.purchase.Supplier;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("genSupplierMapper")
public interface GenSupplierMapper extends BaseMapper<Supplier> {
}
