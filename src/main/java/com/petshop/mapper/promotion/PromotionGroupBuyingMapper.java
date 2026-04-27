package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionGroupBuying;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 拼团活动 Mapper
 */
@Mapper
public interface PromotionGroupBuyingMapper extends BaseMapper<PromotionGroupBuying> {

    @Select("SELECT * FROM promotion_group_buying WHERE merchant_id = #{merchantId}")
    List<PromotionGroupBuying> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM promotion_group_buying WHERE merchant_id = #{merchantId} AND status = #{status}")
    List<PromotionGroupBuying> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("status") Integer status);

    @Select("SELECT * FROM promotion_group_buying WHERE start_time <= #{currentTime} AND end_time >= #{currentTime} AND status = 1")
    List<PromotionGroupBuying> selectActiveGroupBuyings(@Param("currentTime") LocalDateTime currentTime);

    @Select("SELECT * FROM promotion_group_buying WHERE product_id = #{productId} AND status = 1")
    List<PromotionGroupBuying> selectByProductId(@Param("productId") Integer productId);

    @Select("SELECT * FROM promotion_group_buying WHERE service_id = #{serviceId} AND status = 1")
    List<PromotionGroupBuying> selectByServiceId(@Param("serviceId") Integer serviceId);

    @Update("UPDATE promotion_group_buying SET created_groups = created_groups + 1 WHERE id = #{id}")
    int increaseCreatedGroups(@Param("id") Integer id);

    @Select("SELECT COUNT(*) FROM promotion_group_order WHERE group_buying_id = #{groupBuyingId} AND user_id = #{userId} AND order_status != 3")
    int countUserJoinCount(@Param("groupBuyingId") Integer groupBuyingId, @Param("userId") Integer userId);
}
