package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.MerchantTier;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

/**
 * 商户分层 Mapper 接口
 * 
 * 提供商户分层信息的数据库操作
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Mapper
public interface MerchantTierMapper extends BaseMapper<MerchantTier> {

    /**
     * 根据商户 ID 查询分层信息
     *
     * @param merchantId 商户 ID
     * @return 商户分层信息
     */
    @Select("SELECT * FROM merchant_tier_info WHERE merchant_id = #{merchantId} ORDER BY created_time DESC LIMIT 1")
    MerchantTier selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 查询所有商户的分层信息（用于定时任务）
     *
     * @return 商户分层列表
     */
    @Select("SELECT * FROM merchant_tier_info ORDER BY merchant_id")
    List<MerchantTier> selectAllTiers();

    /**
     * 分层统计
     *
     * @return 各分层的商户数
     */
    @Select("SELECT tier_level, COUNT(*) as count FROM merchant_tier_info GROUP BY tier_level")
    List<Map<String, Object>> countByTierLevel();

    /**
     * 查询需要升级的商户
     *
     * @param currentTier 当前层级
     * @param minGmv 最低升级 GMV
     * @return 需要升级的商户列表
     */
    @Select("SELECT * FROM merchant_tier_info WHERE tier_level = #{currentTier} AND monthly_gmv >= #{minGmv} AND auto_upgrade = 1")
    List<MerchantTier> selectMerchantsForUpgrade(@Param("currentTier") String currentTier, @Param("minGmv") java.math.BigDecimal minGmv);

    /**
     * 查询需要降级的商户
     *
     * @param currentTier 当前层级
     * @param maxGmv 最高降级 GMV
     * @return 需要降级的商户列表
     */
    @Select("SELECT * FROM merchant_tier_info WHERE tier_level = #{currentTier} AND monthly_gmv < #{maxGmv} AND auto_downgrade = 1")
    List<MerchantTier> selectMerchantsForDowngrade(@Param("currentTier") String currentTier, @Param("maxGmv") java.math.BigDecimal maxGmv);
}
