package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ProductRecommendation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface ProductRecommendationMapper extends BaseMapper<ProductRecommendation> {
    
    @Update("UPDATE product_recommendation SET enabled = #{enabled} WHERE id = #{id}")
    void updateEnabled(@Param("id") Integer id, @Param("enabled") Boolean enabled);
}
