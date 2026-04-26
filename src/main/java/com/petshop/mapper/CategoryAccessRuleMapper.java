package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.category.CategoryAccessRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CategoryAccessRuleMapper extends BaseMapper<CategoryAccessRule> {

    @Select("SELECT * FROM category_access_rule WHERE category_id = #{categoryId} AND category_type = #{categoryType} AND status = 'enabled' ORDER BY sort_order")
    List<CategoryAccessRule> selectByCategoryId(@Param("categoryId") Integer categoryId, @Param("categoryType") String categoryType);

    @Select("SELECT * FROM category_access_rule WHERE category_type = #{categoryType} ORDER BY category_id, sort_order")
    List<CategoryAccessRule> selectByCategoryType(@Param("categoryType") String categoryType);

    @Select("SELECT * FROM category_access_rule WHERE rule_type = #{ruleType} AND status = 'enabled' ORDER BY sort_order")
    List<CategoryAccessRule> selectByRuleType(@Param("ruleType") String ruleType);

    @Select("SELECT COUNT(*) FROM category_access_rule WHERE category_id = #{categoryId} AND category_type = #{categoryType} AND status = 'enabled'")
    int countByCategoryId(@Param("categoryId") Integer categoryId, @Param("categoryType") String categoryType);
}
