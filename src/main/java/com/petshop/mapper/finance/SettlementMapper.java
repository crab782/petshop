package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.Settlement;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 结算单 Mapper 接口
 */
@Mapper
public interface SettlementMapper extends BaseMapper<Settlement> {

    /**
     * 根据结算单号查询结算单
     *
     * @param settlementNo 结算单号
     * @return 结算单
     */
    Settlement selectBySettlementNo(@Param("settlementNo") String settlementNo);

    /**
     * 查询商家的结算单列表
     *
     * @param merchantId 商家 ID
     * @param settlementStatus 结算状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 结算单列表
     */
    List<Settlement> selectMerchantSettlements(
            @Param("merchantId") Integer merchantId,
            @Param("settlementStatus") String settlementStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按状态查询结算单列表
     *
     * @param settlementStatus 结算状态
     * @return 结算单列表
     */
    List<Settlement> selectByStatus(@Param("settlementStatus") String settlementStatus);

    /**
     * 统计商家结算总金额
     *
     * @param merchantId 商家 ID
     * @param settlementStatus 结算状态
     * @return 结算总金额
     */
    BigDecimal sumSettlementAmount(
            @Param("merchantId") Integer merchantId,
            @Param("settlementStatus") String settlementStatus);

    /**
     * 统计结算周期内的订单数量
     *
     * @param merchantId 商家 ID
     * @param periodStart 周期开始时间
     * @param periodEnd 周期结束时间
     * @return 订单数量
     */
    Integer countByPeriod(
            @Param("merchantId") Integer merchantId,
            @Param("periodStart") LocalDateTime periodStart,
            @Param("periodEnd") LocalDateTime periodEnd);
}
