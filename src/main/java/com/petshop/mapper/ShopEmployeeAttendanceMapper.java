package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopEmployeeAttendance;
import org.apache.ibatis.annotations.Mapper;

/**
 * 店铺员工考勤 Mapper 接口
 */
@Mapper
public interface ShopEmployeeAttendanceMapper extends BaseMapper<ShopEmployeeAttendance> {
}
