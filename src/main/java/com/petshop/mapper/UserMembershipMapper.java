package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.UserMembership;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserMembershipMapper extends BaseMapper<UserMembership> {

    @Select("SELECT um.* FROM user_membership um WHERE um.user_id = #{userId} AND um.status = 'active' AND um.end_date >= CURDATE() ORDER BY um.end_date DESC LIMIT 1")
    UserMembership selectActiveMembership(@Param("userId") Integer userId);
}
