package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.AbTestGroup;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface AbTestGroupMapper extends BaseMapper<AbTestGroup> {

    @Select("SELECT * FROM ab_test_group WHERE ab_test_id = #{abTestId} AND status = 'enabled'")
    List<AbTestGroup> selectEnabledByAbTestId(@Param("abTestId") Integer abTestId);

    @Select("SELECT * FROM ab_test_group WHERE ab_test_id = #{abTestId} ORDER BY traffic_weight DESC")
    List<AbTestGroup> selectByAbTestId(@Param("abTestId") Integer abTestId);
}
