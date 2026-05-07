package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.TierBenefits;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 分层权益 Mapper 接口
 * 
 * 提供分层权益的数据库操作
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Mapper
public interface TierBenefitsMapper extends BaseMapper<TierBenefits> {

    /**
     * 根据分层等级查询权益列表
     *
     * @param tierLevel 分层等级
     * @return 权益列表
     */
    @Select("SELECT * FROM tier_benefits WHERE tier_level = #{tierLevel} AND is_active = 1 ORDER BY sort_order ASC")
    List<TierBenefits> selectByTierLevel(@Param("tierLevel") String tierLevel);

    /**
     * 查询所有启用的权益
     *
     * @return 权益列表
     */
    @Select("SELECT * FROM tier_benefits WHERE is_active = 1 ORDER BY tier_level, sort_order ASC")
    List<TierBenefits> selectAllActiveBenefits();
}
