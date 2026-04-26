package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.GroupOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface GroupOrderMapper extends BaseMapper<GroupOrder> {
    
    @Select("SELECT * FROM `platform_group_order` WHERE group_buying_id = #{groupBuyingId}")
    List<GroupOrder> selectByGroupBuyingId(@Param("groupBuyingId") Integer groupBuyingId);

    @Select("SELECT * FROM `platform_group_order` WHERE group_id = #{groupId}")
    List<GroupOrder> selectByGroupId(@Param("groupId") String groupId);

    @Select("SELECT * FROM `platform_group_order` WHERE user_id = #{userId}")
    List<GroupOrder> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM `platform_group_order` WHERE group_buying_id = #{groupBuyingId} AND user_id = #{userId}")
    List<GroupOrder> selectByGroupBuyingIdAndUserId(@Param("groupBuyingId") Integer groupBuyingId, @Param("userId") Integer userId);

    @Select("SELECT COUNT(*) FROM `platform_group_order` WHERE group_id = #{groupId} AND group_status = 'success'")
    Integer countSuccessfulGroups(@Param("groupId") String groupId);
}
