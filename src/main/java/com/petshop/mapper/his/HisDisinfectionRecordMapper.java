package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDisinfectionRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 消毒记录 Mapper 接口
 * 用于消毒记录数据的数据库访问
 */
@Mapper
public interface HisDisinfectionRecordMapper extends BaseMapper<HisDisinfectionRecord> {

}
