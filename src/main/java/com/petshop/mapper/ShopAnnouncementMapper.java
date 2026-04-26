package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopAnnouncement;
import org.apache.ibatis.annotations.Mapper;

/**
 * 店铺公告 Mapper 接口
 */
@Mapper
public interface ShopAnnouncementMapper extends BaseMapper<ShopAnnouncement> {
}
