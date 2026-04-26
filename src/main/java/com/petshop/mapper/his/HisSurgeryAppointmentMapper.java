package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisSurgeryAppointment;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 手术预约 Mapper 接口
 * 用于手术预约数据的数据库访问
 */
@Mapper
public interface HisSurgeryAppointmentMapper extends BaseMapper<HisSurgeryAppointment> {

}
