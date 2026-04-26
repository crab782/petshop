package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmMemberLevel;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CrmMemberLevelMapper extends BaseMapper<CrmMemberLevel> {
    
    @Select("SELECT * FROM `crm_member_level` WHERE level_code = #{levelCode}")
    CrmMemberLevel selectByLevelCode(@Param("levelCode") String levelCode);
    
    @Select("SELECT * FROM `crm_member_level` WHERE status = 'active' ORDER BY min_points DESC")
    List<CrmMemberLevel> selectAllActive();
    
    @Select("SELECT * FROM `crm_member_level` WHERE id = #{id} AND status = 'active'")
    CrmMemberLevel selectActiveById(@Param("id") Integer id);
}
