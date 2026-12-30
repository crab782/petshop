package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.merchant.lifecycle.dto.CreditAdjustRequest;
import com.petshop.merchant.lifecycle.dto.CreditScoreLogDTO;
import com.petshop.merchant.lifecycle.dto.MerchantCreditDTO;
import com.petshop.merchant.lifecycle.entity.MerchantCredit;

import java.util.List;
import java.util.Map;

/**
 * 商户信用服务接口
 * 
 * 提供商户信用管理的核心业务操作，包括计算信用分数、查询信用信息、手动调整信用等。
 */
public interface MerchantCreditService extends IService<MerchantCredit> {

    /**
     * 计算信用分数
     * 
     * @param merchantId 商户 ID
     * @return 商户信用 DTO
     */
    MerchantCreditDTO calculateCreditScore(Long merchantId);

    /**
     * 获取信用等级
     * 
     * @param score 信用分数
     * @return 信用等级
     */
    String getCreditLevel(Integer score);

    /**
     * 根据商户 ID 查询信用
     * 
     * @param merchantId 商户 ID
     * @return 商户信用 DTO
     */
    MerchantCreditDTO getCreditByMerchantId(Long merchantId);

    /**
     * 获取信用分数详情
     * 
     * @param merchantId 商户 ID
     * @return 商户信用 DTO（包含各项指标详情）
     */
    MerchantCreditDTO getCreditScoreDetail(Long merchantId);

    /**
     * 手动调整信用（需审批）
     * 
     * @param request 调整请求
     * @return 调整后的商户信用 DTO
     */
    MerchantCreditDTO adjustCredit(CreditAdjustRequest request);

    /**
     * 信用列表（管理端）
     * 
     * @param merchantName 商户名称（可选）
     * @param creditLevel 信用等级（可选）
     * @param pageNum 页码
     * @param pageSize 每页数量
     * @return 商户信用分页结果
     */
    Map<String, Object> getCreditList(String merchantName, String creditLevel, int pageNum, int pageSize);

    /**
     * 信用调整日志分页列表（管理端）
     *
     * @param merchantId 商户 ID（可选）
     * @param eventType 事件类型（可选）
     * @param pageNum 页码
     * @param pageSize 每页数量
     * @return 分页日志
     */
    Map<String, Object> getCreditLogList(Long merchantId, String eventType, int pageNum, int pageSize);

    /**
     * 信用统计（管理端）
     * 
     * @return 统计数据
     */
    Map<String, Object> getCreditStatistics();

    /**
     * 定时任务：批量计算所有商户信用
     */
    void calculateAllCredits();

    /**
     * 获取信用变更日志
     * 
     * @param merchantId 商户 ID
     * @return 信用日志列表
     */
    List<CreditScoreLogDTO> getCreditLogs(Long merchantId);
}
