package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionGroupOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 拼团订单 Mapper
 */
@Mapper
public interface PromotionGroupOrderMapper extends BaseMapper<PromotionGroupOrder> {

    @Select("SELECT * FROM promotion_group_order WHERE group_buying_id = #{groupBuyingId}")
    List<PromotionGroupOrder> selectByGroupBuyingId(@Param("groupBuyingId") Integer groupBuyingId);

    @Select("SELECT * FROM promotion_group_order WHERE group_no = #{groupNo}")
    List<PromotionGroupOrder> selectByGroupNo(@Param("groupNo") String groupNo);

    @Select("SELECT * FROM promotion_group_order WHERE user_id = #{userId}")
    List<PromotionGroupOrder> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT COUNT(*) FROM promotion_group_order WHERE group_no = #{groupNo} AND order_status != 3")
    int countGroupMembers(@Param("groupNo") String groupNo);

    @Select("SELECT * FROM promotion_group_order WHERE group_status = 0 AND group_buying_id = #{groupBuyingId}")
    List<PromotionGroupOrder> selectPendingGroupOrders(@Param("groupBuyingId") Integer groupBuyingId);
}
