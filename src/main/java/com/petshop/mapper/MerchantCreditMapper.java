package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantCredit;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

/**
 * 商户信用记录 Mapper 接口
 */
@Mapper
public interface MerchantCreditMapper extends BaseMapper<MerchantCredit> {

    /**
     * 根据商户 ID 查询信用记录列表
     *
     * @param merchantId 商户 ID
     * @return 信用记录列表
     */
    @Select("SELECT * FROM `merchant_credit` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<MerchantCredit> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据商户 ID 和事件类型查询
     *
     * @param merchantId 商户 ID
     * @param eventType 事件类型
     * @return 信用记录列表
     */
    @Select("SELECT * FROM `merchant_credit` WHERE merchant_id = #{merchantId} AND event_type = #{eventType}")
    List<MerchantCredit> selectByMerchantIdAndEventType(@Param("merchantId") Integer merchantId, @Param("eventType") String eventType);

    /**
     * 查询商户的总信用分
     *
     * @param merchantId 商户 ID
     * @return 总信用分
     */
    @Select("SELECT IFNULL(SUM(event_score), 0) FROM `merchant_credit` WHERE merchant_id = #{merchantId} AND review_status = 'approved'")
    Integer getTotalCreditScore(@Param("merchantId") Integer merchantId);

    /**
     * 查询过期的信用记录
     *
     * @param date 日期
     * @return 过期信用记录列表
     */
    @Select("SELECT * FROM `merchant_credit` WHERE expire_date < #{date}")
    List<MerchantCredit> selectExpiredCredits(@Param("date") LocalDate date);
}
