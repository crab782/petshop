package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.TimeSlot;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface TimeSlotMapper extends BaseMapper<TimeSlot> {

    @Select("SELECT * FROM time_slot WHERE schedule_id = #{scheduleId} ORDER BY start_time")
    List<TimeSlot> selectByScheduleId(@Param("scheduleId") Integer scheduleId);

    @Select("SELECT * FROM time_slot WHERE schedule_id = #{scheduleId} AND available_slots > 0 AND status = 'available' ORDER BY start_time")
    List<TimeSlot> selectAvailableSlots(@Param("scheduleId") Integer scheduleId);

    @Update("UPDATE time_slot SET available_slots = available_slots - 1 WHERE id = #{id} AND available_slots > 0")
    int lockSlot(@Param("id") Integer id);

    @Update("UPDATE time_slot SET available_slots = available_slots + 1 WHERE id = #{id} AND available_slots < total_slots")
    int releaseSlot(@Param("id") Integer id);

    @Select("SELECT * FROM time_slot WHERE schedule_id = #{scheduleId} AND start_time = #{startTime} LIMIT 1")
    TimeSlot selectByScheduleIdAndStartTime(@Param("scheduleId") Integer scheduleId, @Param("startTime") String startTime);

    @Update("UPDATE time_slot SET status = #{status} WHERE id = #{id}")
    int updateStatus(@Param("id") Integer id, @Param("status") String status);
}
