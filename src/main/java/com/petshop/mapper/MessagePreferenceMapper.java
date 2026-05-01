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
}
