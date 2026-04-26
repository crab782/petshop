package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Reminder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ReminderMapper extends BaseMapper<Reminder> {

    @Select("SELECT r.* FROM reminder r WHERE r.user_id = #{userId} AND r.status = 'pending' ORDER BY r.reminder_date")
    List<Reminder> selectPendingByUserId(@Param("userId") Integer userId);

    @Select("SELECT r.* FROM reminder r WHERE r.pet_id = #{petId} ORDER BY r.reminder_date DESC")
    List<Reminder> selectByPetId(@Param("petId") Integer petId);
}
