package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisSurgeryRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 手术记录 Mapper 接口
 * 用于手术记录数据的数据库访问
 */
@Mapper
public interface HisSurgeryRecordMapper extends BaseMapper<HisSurgeryRecord> {

}
