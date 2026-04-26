package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.MerchantLoanProduct;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 商户贷款产品 Mapper 接口
 * 提供贷款产品的数据库操作
 */
@Mapper
public interface MerchantLoanProductMapper extends BaseMapper<MerchantLoanProduct> {

    /**
     * 根据状态查询贷款产品列表
     *
     * @param status 产品状态
     * @return 贷款产品列表
     */
    List<MerchantLoanProduct> selectByStatus(@Param("status") String status);

    /**
     * 根据金额范围查询可用的贷款产品
     *
     * @param amount 申请金额
     * @return 符合条件的贷款产品列表
     */
    List<MerchantLoanProduct> selectByAmountRange(@Param("amount") java.math.BigDecimal amount);

    /**
     * 根据期限范围查询可用的贷款产品
     *
     * @param period 申请期限（月）
     * @return 符合条件的贷款产品列表
     */
    List<MerchantLoanProduct> selectByPeriodRange(@Param("period") Integer period);

    /**
     * 根据金额和期限查询可用的贷款产品
     *
     * @param amount 申请金额
     * @param period 申请期限（月）
     * @return 符合条件的贷款产品列表
     */
    List<MerchantLoanProduct> selectByAmountAndPeriod(
            @Param("amount") java.math.BigDecimal amount,
            @Param("period") Integer period);
}
