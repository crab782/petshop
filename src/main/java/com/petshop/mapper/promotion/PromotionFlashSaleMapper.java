package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionFlashSale;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 秒杀活动 Mapper
 */
@Mapper
public interface PromotionFlashSaleMapper extends BaseMapper<PromotionFlashSale> {

    @Select("SELECT * FROM promotion_flash_sale WHERE merchant_id = #{merchantId}")
    List<PromotionFlashSale> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM promotion_flash_sale WHERE merchant_id = #{merchantId} AND status = #{status}")
    List<PromotionFlashSale> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("status") Integer status);

    @Select("SELECT * FROM promotion_flash_sale WHERE purchase_start_time <= #{currentTime} AND purchase_end_time >= #{currentTime} AND status = 1")
    List<PromotionFlashSale> selectOngoingFlashSales(@Param("currentTime") LocalDateTime currentTime);

    @Select("SELECT * FROM promotion_flash_sale WHERE product_id = #{productId} AND status = 1")
    List<PromotionFlashSale> selectByProductId(@Param("productId") Integer productId);

    @Select("SELECT * FROM promotion_flash_sale WHERE service_id = #{serviceId} AND status = 1")
    List<PromotionFlashSale> selectByServiceId(@Param("serviceId") Integer serviceId);

    @Update("UPDATE promotion_flash_sale SET sold_quantity = sold_quantity + #{quantity} WHERE id = #{id} AND sold_quantity + #{quantity} <= total_quantity")
    int increaseSoldQuantity(@Param("id") Integer id, @Param("quantity") Integer quantity);

    @Select("SELECT sold_quantity FROM promotion_flash_sale WHERE id = #{id} FOR UPDATE")
    Integer getSoldQuantityForUpdate(@Param("id") Integer id);
}
