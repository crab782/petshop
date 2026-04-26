package com.petshop.mapper.erp.shop;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopViolation;
import org.apache.ibatis.annotations.Mapper;

/**
 * 店铺违规 Mapper 接口
 */
@Mapper
public interface ShopViolationMapper extends BaseMapper<ShopViolation> {
}
