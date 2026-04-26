package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmUserTag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CrmUserTagMapper extends BaseMapper<CrmUserTag> {

    @Select("SELECT * FROM crm_user_tag WHERE user_id = #{userId}")
    List<CrmUserTag> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM crm_user_tag WHERE user_id = #{userId} AND tag_type = #{tagType}")
    List<CrmUserTag> selectByUserIdAndTagType(@Param("userId") Integer userId, @Param("tagType") String tagType);

    @Select("DELETE FROM crm_user_tag WHERE user_id = #{userId}")
    void deleteByUserId(@Param("userId") Integer userId);
}
