package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopEmployee;
import org.apache.ibatis.annotations.Mapper;

/**
 * 店铺员工 Mapper 接口
 */
@Mapper
public interface ShopEmployeeMapper extends BaseMapper<ShopEmployee> {
}
