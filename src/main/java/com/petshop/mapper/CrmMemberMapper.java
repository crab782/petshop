package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmMember;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CrmMemberMapper extends BaseMapper<CrmMember> {
    
    @Select("SELECT * FROM `crm_member` WHERE user_id = #{userId}")
    CrmMember selectByUserId(@Param("userId") Integer userId);
    
    @Select("SELECT * FROM `crm_member` WHERE phone = #{phone}")
    CrmMember selectByPhone(@Param("phone") String phone);
    
    @Select("SELECT * FROM `crm_member` WHERE level_id = #{levelId}")
    List<CrmMember> selectByLevelId(@Param("levelId") Integer levelId);
}
