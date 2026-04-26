package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Schedule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface ScheduleMapper extends BaseMapper<Schedule> {

    @Select("SELECT s.*, m.name as merchant_name, sv.name as service_name " +
            "FROM schedule s " +
            "LEFT JOIN merchant m ON s.merchant_id = m.id " +
            "LEFT JOIN service sv ON s.service_id = sv.id " +
            "WHERE s.merchant_id = #{merchantId} AND s.schedule_date = #{date}")
    Schedule selectByMerchantAndDate(@Param("merchantId") Integer merchantId, @Param("date") LocalDate date);

    @Select("SELECT s.*, m.name as merchant_name, sv.name as service_name " +
            "FROM schedule s " +
            "LEFT JOIN merchant m ON s.merchant_id = m.id " +
            "LEFT JOIN service sv ON s.service_id = sv.id " +
            "WHERE s.merchant_id = #{merchantId} " +
            "ORDER BY s.schedule_date DESC")
    IPage<Schedule> selectPageByMerchantId(Page<Schedule> page, @Param("merchantId") Integer merchantId);

    @Select("SELECT s.*, m.name as merchant_name, sv.name as service_name " +
            "FROM schedule s " +
            "LEFT JOIN merchant m ON s.merchant_id = m.id " +
            "LEFT JOIN service sv ON s.service_id = sv.id " +
            "WHERE s.merchant_id = #{merchantId} AND s.schedule_date BETWEEN #{startDate} AND #{endDate} " +
            "ORDER BY s.schedule_date ASC")
    List<Schedule> selectByMerchantIdAndDateRange(@Param("merchantId") Integer merchantId, 
                                                   @Param("startDate") LocalDate startDate, 
                                                   @Param("endDate") LocalDate endDate);

    @Select("SELECT s.*, m.name as merchant_name, sv.name as service_name " +
            "FROM schedule s " +
            "LEFT JOIN merchant m ON s.merchant_id = m.id " +
            "LEFT JOIN service sv ON s.service_id = sv.id " +
            "WHERE s.service_id = #{serviceId} AND s.schedule_date >= #{startDate} " +
            "ORDER BY s.schedule_date ASC")
    List<Schedule> selectAvailableByServiceId(@Param("serviceId") Integer serviceId, @Param("startDate") LocalDate startDate);
}
