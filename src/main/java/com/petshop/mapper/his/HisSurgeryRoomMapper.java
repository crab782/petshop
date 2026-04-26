package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisSurgeryRoom;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 手术室 Mapper 接口
 * 用于手术室数据的数据库访问
 */
@Mapper
public interface HisSurgeryRoomMapper extends BaseMapper<HisSurgeryRoom> {

}
