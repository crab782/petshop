package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantQualification;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

/**
 * 商户资质 Mapper 接口
 */
@Mapper
public interface MerchantQualificationMapper extends BaseMapper<MerchantQualification> {

    /**
     * 根据商户 ID 查询资质列表
     *
     * @param merchantId 商户 ID
     * @return 资质列表
     */
    @Select("SELECT * FROM `merchant_qualification` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<MerchantQualification> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据商户 ID 和审核状态查询资质列表
     *
     * @param merchantId 商户 ID
     * @param reviewStatus 审核状态
     * @return 资质列表
     */
    @Select("SELECT * FROM `merchant_qualification` WHERE merchant_id = #{merchantId} AND review_status = #{reviewStatus}")
    List<MerchantQualification> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("reviewStatus") String reviewStatus);

    /**
     * 查询过期的资质
     *
     * @param date 日期
     * @return 过期资质列表
     */
    @Select("SELECT * FROM `merchant_qualification` WHERE expiry_date < #{date} AND is_verified = 1")
    List<MerchantQualification> selectExpiredQualifications(@Param("date") LocalDate date);
}
