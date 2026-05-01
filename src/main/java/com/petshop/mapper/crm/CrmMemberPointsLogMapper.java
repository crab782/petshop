package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmMemberPointsLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CrmMemberPointsLogMapper extends BaseMapper<CrmMemberPointsLog> {
    
    @Select("SELECT * FROM `crm_member_points_log` WHERE member_id = #{memberId} ORDER BY created_at DESC LIMIT #{limit}")
    List<CrmMemberPointsLog> selectByMemberId(@Param("memberId") Integer memberId, @Param("limit") Integer limit);
    
    @Select("SELECT * FROM `crm_member_points_log` WHERE member_id = #{memberId} AND change_type = #{changeType} ORDER BY created_at DESC")
    List<CrmMemberPointsLog> selectByMemberIdAndType(@Param("memberId") Integer memberId, @Param("changeType") String changeType);
}
