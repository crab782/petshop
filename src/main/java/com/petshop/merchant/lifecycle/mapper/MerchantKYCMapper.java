package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.MerchantKYC;
import org.apache.ibatis.annotations.Mapper;

/**
 * 商户 KYC 认证 Mapper 接口
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Mapper
public interface MerchantKYCMapper extends BaseMapper<MerchantKYC> {
}
