package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.CreditScoreRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 信用评分规则 Mapper 接口
 * 
 * 提供信用评分规则的数据库操作。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
public interface CreditScoreRuleMapper extends BaseMapper<CreditScoreRule> {

    /**
     * 查询所有启用的信用评分规则
     *
     * @return 规则列表
     */
    @Select("SELECT * FROM credit_score_rule WHERE is_active = 1 ORDER BY weight DESC")
    List<CreditScoreRule> selectActiveRules();

    /**
     * 根据指标查询规则
     *
     * @param indicator 指标名称
     * @return 规则信息
     */
    @Select("SELECT * FROM credit_score_rule WHERE indicator = #{indicator} AND is_active = 1")
    CreditScoreRule selectByIndicator(@Param("indicator") String indicator);
}
