package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.RecommendationAlgorithm;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface RecommendationAlgorithmMapper extends BaseMapper<RecommendationAlgorithm> {

    @Select("SELECT * FROM recommendation_algorithm WHERE status = 'enabled' ORDER BY priority ASC")
    List<RecommendationAlgorithm> findAllEnabled();

    @Select("SELECT * FROM recommendation_algorithm WHERE algorithm_type = #{algorithmType} AND status = 'enabled'")
    RecommendationAlgorithm findByType(@Param("algorithmType") String algorithmType);
}
