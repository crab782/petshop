package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantTier;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 商户分层 Mapper 接口
 */
@Mapper
public interface MerchantTierMapper extends BaseMapper<MerchantTier> {

    /**
     * 根据商户 ID 查询分层信息
     *
     * @param merchantId 商户 ID
     * @return 分层信息
     */
    @Select("SELECT * FROM `merchant_tier` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC LIMIT 1")
    MerchantTier selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据分层级别查询商户列表
     *
     * @param tierLevel 分层级别
     * @return 商户分层列表
     */
    @Select("SELECT * FROM `merchant_tier` WHERE tier_level = #{tierLevel} ORDER BY monthly_gmv DESC")
    List<MerchantTier> selectByTierLevel(@Param("tierLevel") Integer tierLevel);

    /**
     * 查询需要升级的商户
     *
     * @param currentTierLevel 当前层级
     * @param minUpgradeScore 最低升级分数
     * @return 需要升级的商户列表
     */
    @Select("SELECT * FROM `merchant_tier` WHERE tier_level = #{tierLevel} AND monthly_gmv >= (SELECT min_upgrade_score FROM merchant_tier WHERE tier_level = #{tierLevel} + 1 LIMIT 1)")
    List<MerchantTier> selectMerchantsForUpgrade(@Param("tierLevel") Integer tierLevel);

    /**
     * 查询需要降级的商户
     *
     * @param currentTierLevel 当前层级
     * @param minDowngradeScore 最低降级分数
     * @return 需要降级的商户列表
     */
    @Select("SELECT * FROM `merchant_tier` WHERE tier_level = #{tierLevel} AND monthly_gmv < #{minDowngradeScore} AND auto_adjust = 1")
    List<MerchantTier> selectMerchantsForDowngrade(@Param("tierLevel") Integer tierLevel, @Param("minDowngradeScore") Integer minDowngradeScore);
}
