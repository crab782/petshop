package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisSurgeryInstrument;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 手术器械 Mapper 接口
 * 用于手术器械数据的数据库访问
 */
@Mapper
public interface HisSurgeryInstrumentMapper extends BaseMapper<HisSurgeryInstrument> {

}
