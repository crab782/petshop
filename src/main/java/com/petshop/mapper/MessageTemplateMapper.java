package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MessageTemplate;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MessageTemplateMapper extends BaseMapper<MessageTemplate> {

    @Select("SELECT * FROM message_template WHERE code = #{code} AND status = 'active' AND is_deleted = false")
    MessageTemplate findByCode(@Param("code") String code);

    @Select("SELECT * FROM message_template WHERE type = #{type} AND status = 'active' AND is_deleted = false")
    List<MessageTemplate> findByType(@Param("type") String type);

    @Select("SELECT * FROM message_template WHERE status = 'active' AND is_deleted = false ORDER BY created_at DESC")
    List<MessageTemplate> findAllActive();

    @Select("SELECT * FROM message_template WHERE is_deleted = false ORDER BY created_at DESC")
    List<MessageTemplate> findAllNotDeleted();

    @Select("SELECT MAX(version) FROM message_template WHERE code = #{code}")
    Integer findMaxVersionByCode(@Param("code") String code);
}
