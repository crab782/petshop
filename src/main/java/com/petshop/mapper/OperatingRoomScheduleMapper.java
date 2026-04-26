package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OperatingRoomSchedule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface OperatingRoomScheduleMapper extends BaseMapper<OperatingRoomSchedule> {

    @Select("SELECT * FROM operating_room_schedule WHERE scheduled_date = #{date} ORDER BY start_time")
    List<OperatingRoomSchedule> selectByDate(@Param("date") LocalDate date);

    @Select("SELECT * FROM operating_room_schedule WHERE room_number = #{roomNumber} AND scheduled_date = #{date} AND status = 'scheduled'")
    List<OperatingRoomSchedule> selectByRoomAndDate(@Param("roomNumber") String roomNumber, @Param("date") LocalDate date);
}
