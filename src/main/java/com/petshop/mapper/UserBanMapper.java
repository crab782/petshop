package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.UserBan;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserBanMapper extends BaseMapper<UserBan> {

    @Select("SELECT * FROM user_ban WHERE user_id = #{userId} AND status = 'active' AND ban_end > NOW() ORDER BY ban_end DESC LIMIT 1")
    UserBan selectActiveBan(@Param("userId") Integer userId);

    @Select("SELECT * FROM user_ban WHERE user_id = #{userId} ORDER BY ban_start DESC")
    List<UserBan> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT ub.*, u.username, u.email FROM user_ban ub " +
            "LEFT JOIN user u ON ub.user_id = u.id " +
            "WHERE ub.status = 'active' AND ub.ban_end > NOW() " +
            "ORDER BY ub.ban_start DESC")
    List<UserBan> selectAllActiveBans();

    @Select("SELECT COUNT(*) FROM user_ban WHERE user_id = #{userId} AND status = 'active' AND ban_end > NOW()")
    int countActiveBansByUserId(@Param("userId") Integer userId);
}
