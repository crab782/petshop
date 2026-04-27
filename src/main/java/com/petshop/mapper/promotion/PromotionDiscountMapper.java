package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionDiscount;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 折扣活动 Mapper
 */
@Mapper
public interface PromotionDiscountMapper extends BaseMapper<PromotionDiscount> {

    @Select("SELECT * FROM promotion_discount WHERE merchant_id = #{merchantId}")
    List<PromotionDiscount> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM promotion_discount WHERE merchant_id = #{merchantId} AND status = #{status}")
    List<PromotionDiscount> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("status") Integer status);

    @Select("SELECT * FROM promotion_discount WHERE start_time <= #{currentTime} AND end_time >= #{currentTime} AND status = 1")
    List<PromotionDiscount> selectActivePromotions(@Param("currentTime") LocalDateTime currentTime);

    @Select("SELECT * FROM promotion_discount WHERE discount_type = #{discountType} AND status = 1")
    List<PromotionDiscount> selectByDiscountType(@Param("discountType") Integer discountType);
}
