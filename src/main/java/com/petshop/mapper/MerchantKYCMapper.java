package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantKYC;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 商户 KYC 认证 Mapper 接口
 */
@Mapper
public interface MerchantKYCMapper extends BaseMapper<MerchantKYC> {

    /**
     * 根据商户 ID 查询 KYC 信息
     *
     * @param merchantId 商户 ID
     * @return KYC 信息
     */
    @Select("SELECT * FROM `merchant_kyc` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC LIMIT 1")
    MerchantKYC selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据审核状态查询 KYC 列表
     *
     * @param reviewStatus 审核状态
     * @return KYC 列表
     */
    @Select("SELECT * FROM `merchant_kyc` WHERE review_status = #{reviewStatus} ORDER BY created_at DESC")
    List<MerchantKYC> selectByReviewStatus(@Param("reviewStatus") String reviewStatus);

    /**
     * 根据身份证号查询
     *
     * @param idCard 身份证号
     * @return KYC 信息
     */
    @Select("SELECT * FROM `merchant_kyc` WHERE legal_person_id_card = #{idCard}")
    MerchantKYC selectByIdCard(@Param("idCard") String idCard);
}
