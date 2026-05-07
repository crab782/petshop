package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.CreditScoreLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 信用评分日志 Mapper 接口
 * 
 * 提供信用评分日志的数据库操作。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
public interface CreditScoreLogMapper extends BaseMapper<CreditScoreLog> {

    /**
     * 根据商户 ID 查询信用日志列表
     *
     * @param merchantId 商户 ID
     * @return 信用日志列表
     */
    @Select("SELECT * FROM credit_score_log WHERE merchant_id = #{merchantId} ORDER BY created_time DESC")
    List<CreditScoreLog> selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 根据商户 ID 查询最新的信用日志
     *
     * @param merchantId 商户 ID
     * @return 最新信用日志
     */
    @Select("SELECT * FROM credit_score_log WHERE merchant_id = #{merchantId} ORDER BY created_time DESC LIMIT 1")
    CreditScoreLog selectLatestByMerchantId(@Param("merchantId") Long merchantId);
}
