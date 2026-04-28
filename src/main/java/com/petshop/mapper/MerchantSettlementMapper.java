package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantSettlement;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface MerchantSettlementMapper extends BaseMapper<MerchantSettlement> {

    @Select("SELECT * FROM merchant_settlement WHERE merchant_id = #{merchantId} AND period = #{period}")
    MerchantSettlement selectByMerchantIdAndPeriod(@Param("merchantId") Long merchantId, @Param("period") String period);
}
