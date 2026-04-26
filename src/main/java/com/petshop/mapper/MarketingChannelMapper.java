package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MarketingChannel;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MarketingChannelMapper extends BaseMapper<MarketingChannel> {
    
    @Select("SELECT * FROM `platform_marketing_channel` WHERE channel_code = #{channelCode}")
    MarketingChannel selectByChannelCode(@Param("channelCode") String channelCode);

    @Select("SELECT * FROM `platform_marketing_channel` WHERE status = #{status}")
    List<MarketingChannel> selectByStatus(@Param("status") String status);

    @Select("SELECT * FROM `platform_marketing_channel` WHERE channel_type = #{channelType}")
    List<MarketingChannel> selectByChannelType(@Param("channelType") String channelType);
}
