package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.GroupBuying;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface GroupBuyingMapper extends BaseMapper<GroupBuying> {
    
    @Select("SELECT * FROM `platform_group_buying` WHERE merchant_id = #{merchantId}")
    List<GroupBuying> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM `platform_group_buying` WHERE status = #{status}")
    List<GroupBuying> selectByStatus(@Param("status") String status);

    @Select("SELECT * FROM `platform_group_buying` WHERE activity_type = #{activityType}")
    List<GroupBuying> selectByActivityType(@Param("activityType") String activityType);

    @Select("SELECT * FROM `platform_group_buying` WHERE start_time <= #{currentTime} AND end_time >= #{currentTime} AND status = 'ongoing'")
    List<GroupBuying> selectOngoingActivities(@Param("currentTime") LocalDateTime currentTime);

    @Select("SELECT * FROM `platform_group_buying` WHERE service_id = #{serviceId}")
    List<GroupBuying> selectByServiceId(@Param("serviceId") Integer serviceId);

    @Select("SELECT * FROM `platform_group_buying` WHERE product_id = #{productId}")
    List<GroupBuying> selectByProductId(@Param("productId") Integer productId);
}
