package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.AbTest;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface AbTestMapper extends BaseMapper<AbTest> {

    @Select("SELECT * FROM ab_test WHERE experiment_key = #{experimentKey} AND status = 'running'")
    AbTest selectRunningByExperimentKey(@Param("experimentKey") String experimentKey);

    @Select("SELECT * FROM ab_test WHERE status = #{status}")
    List<AbTest> selectByStatus(@Param("status") String status);
}
