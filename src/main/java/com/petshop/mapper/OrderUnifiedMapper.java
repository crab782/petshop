package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.orderhub.entity.OrderUnified;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface OrderUnifiedMapper extends BaseMapper<OrderUnified> {
}
