package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionFullReduction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 满减活动 Mapper
 */
@Mapper
public interface PromotionFullReductionMapper extends BaseMapper<PromotionFullReduction> {

    @Select("SELECT * FROM promotion_full_reduction WHERE merchant_id = #{merchantId}")
    List<PromotionFullReduction> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM promotion_full_reduction WHERE merchant_id = #{merchantId} AND status = #{status}")
    List<PromotionFullReduction> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("status") Integer status);

    @Select("SELECT * FROM promotion_full_reduction WHERE start_time <= #{currentTime} AND end_time >= #{currentTime} AND status = 1")
    List<PromotionFullReduction> selectActivePromotions(@Param("currentTime") LocalDateTime currentTime);

    @Select("SELECT * FROM promotion_full_reduction WHERE applicable_scope = 1 AND status = 1")
    List<PromotionFullReduction> selectStoreWidePromotions();
}
