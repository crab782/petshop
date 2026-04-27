package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.GrayRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface GrayRuleMapper extends BaseMapper<GrayRule> {

    @Select("SELECT * FROM gray_rule WHERE gray_release_id = #{grayReleaseId} ORDER BY priority DESC")
    List<GrayRule> selectByGrayReleaseId(@Param("grayReleaseId") Integer grayReleaseId);

    @Select("SELECT * FROM gray_rule WHERE gray_release_id = #{grayReleaseId} AND status = 'enabled' ORDER BY priority DESC")
    List<GrayRule> selectEnabledByGrayReleaseId(@Param("grayReleaseId") Integer grayReleaseId);
}
