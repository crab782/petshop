package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaReminder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaReminderMapper extends BaseMapper<OaReminder> {
    
    @Select("SELECT COUNT(*) FROM oa_reminder WHERE user_id = #{userId} AND is_read = 0")
    int countUnread(@Param("userId") Long userId);
    
    @Select("SELECT COUNT(*) FROM oa_reminder WHERE user_id = #{userId} AND is_read = 1")
    int countRead(@Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_reminder WHERE user_id = #{userId} AND is_read = 0 ORDER BY created_at DESC")
    List<OaReminder> findUnread(@Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_reminder WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<OaReminder> findAll(@Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_reminder WHERE user_id = #{userId} AND reminder_type = #{reminderType} AND is_read = 0 ORDER BY created_at DESC")
    List<OaReminder> findUnreadByType(@Param("userId") Long userId, @Param("reminderType") String reminderType);
    
    @Select("""
        DELETE FROM oa_reminder 
        WHERE user_id = #{userId} AND is_read = 1 
        AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
        """)
    int clearOldReadReminders(@Param("userId") Long userId);
}
