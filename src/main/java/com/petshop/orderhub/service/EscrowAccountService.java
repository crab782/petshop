package com.petshop.orderhub.service;

import com.petshop.orderhub.entity.EscrowAccount;
import com.petshop.orderhub.entity.EscrowTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 托管账户服务接口
 */
public interface EscrowAccountService {

    /**
     * 创建托管账户
     *
     * @param userId 用户 ID
     * @param merchantId 商家 ID
     * @param accountType 账户类型 (USER/MERCHANT)
     * @return 创建的托管账户
     */
    EscrowAccount createAccount(Integer userId, Integer merchantId, String accountType);

    /**
     * 获取托管账户
     *
     * @param userId 用户 ID
     * @param merchantId 商家 ID
     * @return 托管账户
     */
    EscrowAccount getAccount(Integer userId, Integer merchantId);

    /**
     * 获取用户托管账户
     *
     * @param userId 用户 ID
     * @return 托管账户
     */
    EscrowAccount getUserAccount(Integer userId);

    /**
     * 获取商家托管账户
     *
     * @param merchantId 商家 ID
     * @return 托管账户
     */
    EscrowAccount getMerchantAccount(Integer merchantId);

    /**
     * 冻结金额
     *
     * @param accountId 账户 ID
     * @param amount 金额
     * @param orderId 关联订单 ID
     * @param description 描述
     * @return 交易记录
     */
    EscrowTransaction freezeAmount(Integer accountId, BigDecimal amount, Integer orderId, String description);

    /**
     * 解冻金额
     *
     * @param accountId 账户 ID
     * @param amount 金额
     * @param orderId 关联订单 ID
     * @param description 描述
     * @return 交易记录
     */
    EscrowTransaction unfreezeAmount(Integer accountId, BigDecimal amount, Integer orderId, String description);

    /**
     * 转入资金
     *
     * @param accountId 账户 ID
     * @param amount 金额
     * @param orderId 关联订单 ID
     * @param description 描述
     * @return 交易记录
     */
    EscrowTransaction transferIn(Integer accountId, BigDecimal amount, Integer orderId, String description);

    /**
     * 转出资金
     *
     * @param accountId 账户 ID
     * @param amount 金额
     * @param orderId 关联订单 ID
     * @param description 描述
     * @return 交易记录
     */
    EscrowTransaction transferOut(Integer accountId, BigDecimal amount, Integer orderId, String description);

    /**
     * 获取交易历史
     *
     * @param accountId 账户 ID
     * @param startDate 开始时间
     * @param endDate 结束时间
     * @param transactionType 交易类型
     * @param pageable 分页参数
     * @return 交易历史分页
     */
    Page<EscrowTransaction> getTransactionHistory(Integer accountId, LocalDateTime startDate, 
                                                  LocalDateTime endDate, String transactionType, 
                                                  Pageable pageable);

    /**
     * 确认收货（商品订单）
     * 触发资金释放给商家
     *
     * @param orderId 订单 ID
     * @param userId 用户 ID
     * @return 处理结果
     */
    boolean confirmReceipt(Integer orderId, Integer userId);

    /**
     * 确认服务完成（服务订单）
     * 触发资金释放给商家
     *
     * @param orderId 订单 ID
     * @param userId 用户 ID
     * @return 处理结果
     */
    boolean confirmServiceCompletion(Integer orderId, Integer userId);

    /**
     * 确认发货
     * 更新订单状态，资金仍在托管中
     *
     * @param orderId 订单 ID
     * @param merchantId 商家 ID
     * @return 处理结果
     */
    boolean confirmDelivery(Integer orderId, Integer merchantId);

    /**
     * 自动确认收货（超过保证期后）
     * 用于定时任务
     *
     * @return 处理的订单数量
     */
    int autoConfirmReceipt();

    /**
     * 自动释放资金（超过保证期后）
     * 用于定时任务
     *
     * @return 处理的订单数量
     */
    int autoReleaseFunds();

    /**
     * 释放资金并分账
     *
     * @param orderId 订单 ID
     * @return 处理结果
     */
    boolean releaseFundsAndDistribute(Integer orderId);
}
