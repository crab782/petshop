package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.MerchantQualification;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

/**
 * 商户资质 Mapper 接口
 * 
 * 提供商户资质数据的数据库访问操作，支持按商户、状态、到期时间等条件查询。
 */
@Mapper
public interface MerchantQualificationMapper extends BaseMapper<MerchantQualification> {

    /**
     * 根据商户 ID 查询资质列表
     *
     * @param merchantId 商户 ID
     * @return 资质列表
     */
    @Select("SELECT * FROM merchant_qualification WHERE merchant_id = #{merchantId} ORDER BY created_time DESC")
    List<MerchantQualification> selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 根据商户 ID 和状态查询资质列表
     *
     * @param merchantId 商户 ID
     * @param status 状态
     * @return 资质列表
     */
    @Select("SELECT * FROM merchant_qualification WHERE merchant_id = #{merchantId} AND status = #{status} ORDER BY created_time DESC")
    List<MerchantQualification> selectByMerchantIdAndStatus(
            @Param("merchantId") Long merchantId,
            @Param("status") String status);

    /**
     * 查询即将到期的资质
     *
     * @param days 天数（查询多少天内到期的资质）
     * @return 即将到期的资质列表
     */
    @Select("SELECT * FROM merchant_qualification WHERE status = 'approved' AND expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL #{days} DAY) ORDER BY expiry_date ASC")
    List<MerchantQualification> selectExpiringQualifications(@Param("days") Integer days);

    /**
     * 查询已审核通过的资质（按资质类型）
     *
     * @param merchantId 商户 ID
     * @param qualificationType 资质类型
     * @return 资质信息
     */
    @Select("SELECT * FROM merchant_qualification WHERE merchant_id = #{merchantId} AND qualification_type = #{qualificationType} AND status = 'approved' ORDER BY created_time DESC LIMIT 1")
    MerchantQualification selectApprovedQualification(
            @Param("merchantId") Long merchantId,
            @Param("qualificationType") String qualificationType);
}
