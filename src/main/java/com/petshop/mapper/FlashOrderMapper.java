package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.FlashOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface FlashOrderMapper extends BaseMapper<FlashOrder> {
    
    @Select("SELECT * FROM `platform_flash_order` WHERE flash_sale_id = #{flashSaleId}")
    List<FlashOrder> selectByFlashSaleId(@Param("flashSaleId") Integer flashSaleId);

    @Select("SELECT * FROM `platform_flash_order` WHERE user_id = #{userId}")
    List<FlashOrder> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM `platform_flash_order` WHERE flash_sale_id = #{flashSaleId} AND user_id = #{userId}")
    List<FlashOrder> selectByFlashSaleIdAndUserId(@Param("flashSaleId") Integer flashSaleId, @Param("userId") Integer userId);

    @Select("SELECT COUNT(*) FROM `platform_flash_order` WHERE flash_sale_id = #{flashSaleId} AND user_id = #{userId}")
    Integer countUserPurchases(@Param("flashSaleId") Integer flashSaleId, @Param("userId") Integer userId);

    @Select("SELECT * FROM `platform_flash_order` WHERE order_status = #{orderStatus}")
    List<FlashOrder> selectByOrderStatus(@Param("orderStatus") String orderStatus);
}
