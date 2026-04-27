package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.SettlementDetail;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

/**
 * 结算明细 Mapper 接口
 */
@Mapper
public interface SettlementDetailMapper extends BaseMapper<SettlementDetail> {

    /**
     * 根据结算单 ID 查询明细列表
     *
     * @param settlementId 结算单 ID
     * @return 结算明细列表
     */
    List<SettlementDetail> selectBySettlementId(@Param("settlementId") Long settlementId);

    /**
     * 根据订单 ID 查询结算明细
     *
     * @param orderId 订单 ID
     * @param orderType 订单类型
     * @return 结算明细
     */
    SettlementDetail selectByOrderId(
            @Param("orderId") Integer orderId,
            @Param("orderType") String orderType);

    /**
     * 统计结算单的明细数量
     *
     * @param settlementId 结算单 ID
     * @return 明细数量
     */
    Integer countBySettlementId(@Param("settlementId") Long settlementId);

    /**
     * 统计结算单的结算总金额
     *
     * @param settlementId 结算单 ID
     * @return 结算总金额
     */
    BigDecimal sumSettlementAmount(@Param("settlementId") Long settlementId);

    /**
     * 批量插入结算明细
     *
     * @param details 结算明细列表
     * @return 插入数量
     */
    Integer batchInsert(@Param("details") List<SettlementDetail> details);
}
