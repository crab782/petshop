package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.MerchantLoanApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 商户贷款申请 Mapper 接口
 * 提供贷款申请的数据库操作
 */
@Mapper
public interface MerchantLoanApplicationMapper extends BaseMapper<MerchantLoanApplication> {

    /**
     * 根据申请编号查询申请
     *
     * @param applicationNo 申请编号
     * @return 贷款申请
     */
    MerchantLoanApplication selectByApplicationNo(@Param("applicationNo") String applicationNo);

    /**
     * 根据商户ID查询申请列表
     *
     * @param merchantId 商户ID
     * @return 贷款申请列表
     */
    List<MerchantLoanApplication> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据状态查询申请列表
     *
     * @param status 申请状态
     * @return 贷款申请列表
     */
    List<MerchantLoanApplication> selectByStatus(@Param("status") String status);

    /**
     * 根据商户ID和状态查询申请列表
     *
     * @param merchantId 商户ID
     * @param status     申请状态
     * @return 贷款申请列表
     */
    List<MerchantLoanApplication> selectByMerchantIdAndStatus(
            @Param("merchantId") Integer merchantId,
            @Param("status") String status);

    /**
     * 根据产品ID查询申请列表
     *
     * @param productId 产品ID
     * @return 贷款申请列表
     */
    List<MerchantLoanApplication> selectByProductId(@Param("productId") Integer productId);

    /**
     * 统计商户指定状态的申请数量
     *
     * @param merchantId 商户ID
     * @param status     申请状态
     * @return 申请数量
     */
    int countByMerchantIdAndStatus(
            @Param("merchantId") Integer merchantId,
            @Param("status") String status);

    /**
     * 检查商户是否有进行中的申请
     *
     * @param merchantId 商户ID
     * @return 是否存在进行中的申请
     */
    boolean hasPendingApplication(@Param("merchantId") Integer merchantId);
}
