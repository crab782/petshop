package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmMemberPointsLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmMemberPointsLogMapper extends BaseMapper<CrmMemberPointsLog> {
    
    @Select("SELECT * FROM `crm_member_points_log` WHERE member_id = #{memberId} ORDER BY created_at DESC")
    List<CrmMemberPointsLog> selectByMemberId(@Param("memberId") Integer memberId);
    
    @Select("SELECT SUM(points) FROM `crm_member_points_log` WHERE member_id = #{memberId}")
    Integer sumByMemberId(@Param("memberId") Integer memberId);
}
