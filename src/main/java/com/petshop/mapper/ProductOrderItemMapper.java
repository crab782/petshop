package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ProductOrderItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ProductOrderItemMapper extends BaseMapper<ProductOrderItem> {

    /**
     * 根据订单 ID 列表查询订单项
     * @param orderIds 订单 ID 列表
     * @return 订单项列表
     */
    List<ProductOrderItem> selectByOrderIds(@Param("orderIds") List<Integer> orderIds);
}
