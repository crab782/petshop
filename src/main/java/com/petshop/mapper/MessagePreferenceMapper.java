package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MessagePreference;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface MessagePreferenceMapper extends BaseMapper<MessagePreference> {

    @Select("SELECT * FROM message_preference WHERE user_id = #{userId}")
    MessagePreference findByUserId(@Param("userId") Long userId);

    @org.apache.ibatis.annotations.Insert("INSERT INTO message_preference (user_id, email_enabled, sms_enabled, push_enabled, created_at, updated_at) " +
            "VALUES (#{userId}, #{emailEnabled}, #{smsEnabled}, #{pushEnabled}, NOW(), NOW()) " +
            "ON DUPLICATE KEY UPDATE email_enabled = #{emailEnabled}, sms_enabled = #{smsEnabled}, " +
            "push_enabled = #{pushEnabled}, updated_at = NOW()")
    int insertOrUpdate(MessagePreference preference);
}
