package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Appointment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface AppointmentMapper extends BaseMapper<Appointment> {

    /**
     * 根据ID查询预约，同时加载所有关联信息（用户、服务、商家、宠物）
     *
     * @param id 预约ID
     * @return 包含所有关联信息的预约对象
     */
    Appointment selectByIdWithRelations(@Param("id") Integer id);

    /**
     * 查询指定日期的预约，同时加载关联信息
     *
     * @param date 日期
     * @param status 预约状态
     * @return 预约列表
     */
    List<Appointment> selectByDateWithRelations(@Param("date") LocalDate date, @Param("status") String status);
}
