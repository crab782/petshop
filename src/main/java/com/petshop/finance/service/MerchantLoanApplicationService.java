package com.petshop.finance.service;

import com.petshop.finance.entity.MerchantLoanApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * 商户贷款申请服务接口
 * 提供贷款申请的业务逻辑操作
 */
public interface MerchantLoanApplicationService {

    /**
     * 根据ID查询贷款申请
     *
     * @param id 申请ID
     * @return 贷款申请
     */
    MerchantLoanApplication findById(Integer id);

    /**
     * 根据申请编号查询贷款申请
     *
     * @param applicationNo 申请编号
     * @return 贷款申请
     */
    MerchantLoanApplication findByApplicationNo(String applicationNo);

    /**
     * 根据商户ID查询申请列表
     *
     * @param merchantId 商户ID
     * @return 贷款申请列表
     */
    List<MerchantLoanApplication> findByMerchantId(Integer merchantId);

    /**
     * 根据状态查询申请列表
     *
     * @param status 申请状态
     * @return 贷款申请列表
     */
    List<MerchantLoanApplication> findByStatus(String status);

    /**
     * 分页查询商户的贷款申请
     *
     * @param merchantId 商户ID
     * @param pageable   分页参数
     * @return 分页结果
     */
    Page<MerchantLoanApplication> findByMerchantId(Integer merchantId, Pageable pageable);

    /**
     * 搜索贷款申请
     *
     * @param merchantId   商户ID（可选）
     * @param status       申请状态（可选）
     * @param applicationNo 申请编号（可选）
     * @param pageable     分页参数
     * @return 分页结果
     */
    Page<MerchantLoanApplication> searchApplications(
            Integer merchantId,
            String status,
            String applicationNo,
            Pageable pageable);

    /**
     * 提交贷款申请
     *
     * @param application 贷款申请信息
     * @return 创建后的贷款申请
     */
    MerchantLoanApplication submit(MerchantLoanApplication application);

    /**
     * 评估贷款额度
     * 基于商户流水数据进行额度评估
     *
     * @param applicationId 申请ID
     * @return 评估后的申请信息
     */
    MerchantLoanApplication evaluateCredit(Integer applicationId);

    /**
     * 计算利率定价
     *
     * @param applicationId 申请ID
     * @return 计算后的申请信息
     */
    MerchantLoanApplication calculateInterestRate(Integer applicationId);

    /**
     * 审核贷款申请（通过）
     *
     * @param id            申请ID
     * @param reviewerId    审核人ID
     * @param approvedAmount 批准金额
     * @param approvedPeriod 批准期限
     * @param interestRate  批准利率
     * @param reviewComment 审核意见
     * @return 审核后的贷款申请
     */
    MerchantLoanApplication approve(
            Integer id,
            Integer reviewerId,
            BigDecimal approvedAmount,
            Integer approvedPeriod,
            BigDecimal interestRate,
            String reviewComment);

    /**
     * 审核贷款申请（拒绝）
     *
     * @param id            申请ID
     * @param reviewerId    审核人ID
     * @param reviewComment 拒绝原因
     * @return 审核后的贷款申请
     */
    MerchantLoanApplication reject(Integer id, Integer reviewerId, String reviewComment);

    /**
     * 取消贷款申请
     *
     * @param id 申请ID
     * @return 取消后的贷款申请
     */
    MerchantLoanApplication cancel(Integer id);

    /**
     * 检查商户是否有进行中的申请
     *
     * @param merchantId 商户ID
     * @return 是否存在进行中的申请
     */
    boolean hasPendingApplication(Integer merchantId);

    /**
     * 获取待审核的申请列表
     *
     * @return 待审核申请列表
     */
    List<MerchantLoanApplication> getPendingApplications();

    /**
     * 统计指定状态的申请数量
     *
     * @param status 申请状态
     * @return 申请数量
     */
    long countByStatus(String status);

    /**
     * 获取商户申请统计
     *
     * @param merchantId 商户ID
     * @return 统计信息
     */
    java.util.Map<String, Object> getMerchantApplicationStats(Integer merchantId);
}
