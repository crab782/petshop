package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.MerchantLoan;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

/**
 * 商户贷款 Mapper 接口
 * 提供贷款的数据库操作
 */
@Mapper
public interface MerchantLoanMapper extends BaseMapper<MerchantLoan> {

    /**
     * 根据贷款编号查询贷款
     *
     * @param loanNo 贷款编号
     * @return 贷款信息
     */
    MerchantLoan selectByLoanNo(@Param("loanNo") String loanNo);

    /**
     * 根据商户ID查询贷款列表
     *
     * @param merchantId 商户ID
     * @return 贷款列表
     */
    List<MerchantLoan> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据状态查询贷款列表
     *
     * @param status 贷款状态
     * @return 贷款列表
     */
    List<MerchantLoan> selectByStatus(@Param("status") String status);

    /**
     * 根据商户ID和状态查询贷款列表
     *
     * @param merchantId 商户ID
     * @param status     贷款状态
     * @return 贷款列表
     */
    List<MerchantLoan> selectByMerchantIdAndStatus(
            @Param("merchantId") Integer merchantId,
            @Param("status") String status);

    /**
     * 根据申请ID查询贷款
     *
     * @param applicationId 申请ID
     * @return 贷款信息
     */
    MerchantLoan selectByApplicationId(@Param("applicationId") Integer applicationId);

    /**
     * 统计商户指定状态的贷款数量
     *
     * @param merchantId 商户ID
     * @param status     贷款状态
     * @return 贷款数量
     */
    int countByMerchantIdAndStatus(
            @Param("merchantId") Integer merchantId,
            @Param("status") String status);

    /**
     * 计算商户贷款总金额
     *
     * @param merchantId 商户ID
     * @return 贷款总金额
     */
    BigDecimal sumLoanAmountByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 计算商户待还款总额
     *
     * @param merchantId 商户ID
     * @return 待还款总额
     */
    BigDecimal sumRemainingAmountByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 查询即将到期的贷款列表
     *
     * @param days 天数
     * @return 即将到期的贷款列表
     */
    List<MerchantLoan> selectUpcomingDueLoans(@Param("days") Integer days);

    /**
     * 查询逾期贷款列表
     *
     * @return 逾期贷款列表
     */
    List<MerchantLoan> selectOverdueLoans();
}
