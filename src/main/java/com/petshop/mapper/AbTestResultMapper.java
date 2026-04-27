package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.AbTestResult;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface AbTestResultMapper extends BaseMapper<AbTestResult> {

    @Select("SELECT * FROM ab_test_result WHERE ab_test_id = #{abTestId} AND user_id = #{userId}")
    List<AbTestResult> selectByAbTestIdAndUserId(@Param("abTestId") Integer abTestId, @Param("userId") Integer userId);

    @Select("SELECT * FROM ab_test_result WHERE ab_test_id = #{abTestId} AND group_id = #{groupId}")
    List<AbTestResult> selectByAbTestIdAndGroupId(@Param("abTestId") Integer abTestId, @Param("groupId") Integer groupId);
}
