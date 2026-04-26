package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmMemberPoints;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;

@Mapper
public interface CrmMemberPointsMapper extends BaseMapper<CrmMemberPoints> {
    
    @Select("SELECT * FROM `crm_member_points` WHERE user_id = #{userId} LIMIT 1")
    CrmMemberPoints selectByUserId(@Param("userId") Integer userId);
    
    @Select("SELECT * FROM `crm_member_points` WHERE member_id = #{memberId} LIMIT 1")
    CrmMemberPoints selectByMemberId(@Param("memberId") Integer memberId);
    
    @Update("UPDATE `crm_member_points` SET available_points = available_points + #{points}, " +
            "used_points = used_points - #{points}, last_change_time = #{changeTime} " +
            "WHERE member_id = #{memberId} AND available_points >= #{points}")
    int decreasePoints(@Param("memberId") Integer memberId, 
                       @Param("points") Integer points, 
                       @Param("changeTime") LocalDateTime changeTime);
    
    @Update("UPDATE `crm_member_points` SET available_points = available_points + #{points}, " +
            "total_points = total_points + #{points}, last_change_time = #{changeTime} " +
            "WHERE member_id = #{memberId}")
    int increasePoints(@Param("memberId") Integer memberId, 
                       @Param("points") Integer points, 
                       @Param("changeTime") LocalDateTime changeTime);
}
