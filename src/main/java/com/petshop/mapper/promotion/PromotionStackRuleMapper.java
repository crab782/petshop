package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionStackRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 活动叠加规则 Mapper
 */
@Mapper
public interface PromotionStackRuleMapper extends BaseMapper<PromotionStackRule> {

    @Select("SELECT * FROM promotion_stack_rule WHERE merchant_id = #{merchantId} AND status = 1 ORDER BY priority DESC")
    List<PromotionStackRule> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM promotion_stack_rule WHERE merchant_id = #{merchantId} AND rule_name = #{ruleName}")
    PromotionStackRule selectByMerchantIdAndRuleName(@Param("merchantId") Integer merchantId, @Param("ruleName") String ruleName);
}
