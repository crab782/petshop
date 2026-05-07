package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.MerchantCredit;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 商户信用 Mapper 接口
 * 
 * 提供商户信用信息的数据库操作。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
public interface MerchantCreditMapper extends BaseMapper<MerchantCredit> {

    /**
     * 根据商户 ID 查询信用记录
     *
     * @param merchantId 商户 ID
     * @return 商户信用信息
     */
    @Select("SELECT * FROM merchant_credit WHERE merchant_id = #{merchantId} ORDER BY created_time DESC LIMIT 1")
    MerchantCredit selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 查询所有商户的信用记录（用于定时任务批量计算）
     *
     * @return 商户信用列表
     */
    @Select("SELECT * FROM merchant_credit ORDER BY merchant_id")
    List<MerchantCredit> selectAllCredits();
}
