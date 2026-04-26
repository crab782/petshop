package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PromotionRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PromotionRuleMapper extends BaseMapper<PromotionRule> {

    @Select("SELECT * FROM `promotion_rule` WHERE promotion_type = #{promotionType}")
    List<PromotionRule> selectByPromotionType(@Param("promotionType") String promotionType);

    @Select("SELECT * FROM `promotion_rule` WHERE status = #{status}")
    List<PromotionRule> selectByStatus(@Param("status") String status);
}
