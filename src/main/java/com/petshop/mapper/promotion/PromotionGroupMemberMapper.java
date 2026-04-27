package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionGroupMember;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 拼团成员 Mapper
 */
@Mapper
public interface PromotionGroupMemberMapper extends BaseMapper<PromotionGroupMember> {

    @Select("SELECT * FROM promotion_group_member WHERE group_no = #{groupNo}")
    List<PromotionGroupMember> selectByGroupNo(@Param("groupNo") String groupNo);

    @Select("SELECT * FROM promotion_group_member WHERE user_id = #{userId}")
    List<PromotionGroupMember> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM promotion_group_member WHERE group_order_id = #{groupOrderId}")
    PromotionGroupMember selectByGroupOrderId(@Param("groupOrderId") Integer groupOrderId);

    @Select("SELECT COUNT(*) FROM promotion_group_member WHERE group_no = #{groupNo}")
    int countByGroupNo(@Param("groupNo") String groupNo);
}
