package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MembershipLevel;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MembershipLevelMapper extends BaseMapper<MembershipLevel> {

    @Select("SELECT * FROM membership_level WHERE status = 'active' ORDER BY discount_rate DESC")
    List<MembershipLevel> selectAllActive();
}
