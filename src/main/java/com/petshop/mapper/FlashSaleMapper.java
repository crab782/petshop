package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.FlashSale;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface FlashSaleMapper extends BaseMapper<FlashSale> {
    
    @Select("SELECT * FROM `platform_flash_sale` WHERE merchant_id = #{merchantId}")
    List<FlashSale> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM `platform_flash_sale` WHERE activity_status = #{activityStatus}")
    List<FlashSale> selectByActivityStatus(@Param("activityStatus") String activityStatus);

    @Select("SELECT * FROM `platform_flash_sale` WHERE activity_type = #{activityType}")
    List<FlashSale> selectByActivityType(@Param("activityType") String activityType);

    @Select("SELECT * FROM `platform_flash_sale` WHERE purchase_start_time <= #{currentTime} AND purchase_end_time >= #{currentTime} AND activity_status = 'ongoing' ORDER BY sort DESC")
    List<FlashSale> selectOngoingFlashSales(@Param("currentTime") LocalDateTime currentTime);

    @Select("SELECT * FROM `platform_flash_sale` WHERE service_id = #{serviceId}")
    List<FlashSale> selectByServiceId(@Param("serviceId") Integer serviceId);

    @Select("SELECT * FROM `platform_flash_sale` WHERE product_id = #{productId}")
    List<FlashSale> selectByProductId(@Param("productId") Integer productId);
}
