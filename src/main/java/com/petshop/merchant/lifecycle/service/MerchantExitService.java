package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.MerchantExit;
import com.petshop.merchant.lifecycle.dto.ExitFreezeRequest;
import com.petshop.merchant.lifecycle.dto.ExitReviewRequest;
import com.petshop.merchant.lifecycle.dto.MerchantExitRequest;

import java.util.Map;

/**
 * 商户退出服务接口
 * <p>
 * 提供商户退出的相关业务操作，包括申请退出、审核退出、冻结/解冻商户、
 * 注销资质、关闭账户、自动注销等功能
 * </p>
 *
 * @author PetShop
 * @since 2026-05-07
 */
public interface MerchantExitService extends IService<MerchantExit> {

    /**
     * 申请退出
     * <p>
     * 商户提交退出申请，系统检查退出条件（未完成订单、待结算金额等）
     * </p>
     *
     * @param request 退出申请请求 DTO
     * @return 创建的商户退出实体
     * @throws IllegalArgumentException 当退出条件不满足时抛出
     */
    MerchantExit applyExit(MerchantExitRequest request);

    /**
     * 根据 ID 查询退出详情
     *
     * @param id 退出申请 ID
     * @return 商户退出实体，不存在则返回 null
     */
    MerchantExit getExitById(Long id);

    /**
     * 审核退出申请（管理端）
     * <p>
     * 平台管理员对商户退出申请进行审核，可审核通过或驳回
     * </p>
     *
     * @param request 退出审核请求 DTO
     * @return 审核后的商户退出实体
     * @throws IllegalArgumentException 当申请不存在或状态不合法时抛出
     */
    MerchantExit reviewExit(ExitReviewRequest request);

    /**
     * 冻结商户（管理端）
     * <p>
     * 因违规或其他原因冻结商户账户，限制商户经营活动
     * </p>
     *
     * @param request 冻结请求 DTO
     * @return 冻结后的商户退出实体
     * @throws IllegalArgumentException 当商户不存在时抛出
     */
    MerchantExit freezeMerchant(ExitFreezeRequest request);

    /**
     * 解冻商户（管理端）
     * <p>
     * 解除商户冻结状态，恢复商户正常经营权限
     * </p>
     *
     * @param merchantId 商户 ID
     * @param operatorId 操作人 ID
     * @return 解冻后的商户退出实体
     * @throws IllegalArgumentException 当商户不存在或未处于冻结状态时抛出
     */
    MerchantExit unfreezeMerchant(Integer merchantId, Integer operatorId);

    /**
     * 退出列表查询（管理端）
     * <p>
     * 根据条件搜索退出申请列表，支持按退出类型、审核状态、时间范围等条件筛选
     * </p>
     *
     * @param params 搜索参数 Map，支持的键：
     *               - exitType: 退出类型
     *               - reviewStatus: 审核状态
     *               - status: 退出状态
     *               - keyword: 关键字
     *               - startDate: 开始日期
     *               - endDate: 结束日期
     * @param page 页码（从 1 开始）
     * @param size 每页大小
     * @return 分页查询结果
     */
    Page<MerchantExit> getExitList(Map<String, Object> params, int page, int size);

    /**
     * 检查退出条件
     * <p>
     * 检查商户是否满足退出条件，包括：
     * - 是否有未完成的订单
     * - 是否有待结算金额
     * - 是否有待处理的退款
     * - 是否有未完成的预约
     * </p>
     *
     * @param merchantId 商户 ID
     * @return 检查结果 Map，包含以下键：
     *         - eligible: 是否满足退出条件
     *         - pendingOrderCount: 未完成订单数
     *         - pendingSettlementAmount: 待结算金额
     *         - pendingRefundAmount: 待退款金额
     *         - message: 提示信息
     */
    Map<String, Object> checkExitEligibility(Integer merchantId);

    /**
     * 注销资质
     * <p>
     * 注销商户相关的经营资质，包括营业执照、食品经营许可证等
     * </p>
     *
     * @param merchantId 商户 ID
     * @param operatorId 操作人 ID
     * @return 是否注销成功
     */
    boolean cancelQualifications(Integer merchantId, Integer operatorId);

    /**
     * 关闭账户
     * <p>
     * 关闭商户账户，停止商户所有经营活动
     * </p>
     *
     * @param merchantId 商户 ID
     * @param operatorId 操作人 ID
     * @param closureReason 关闭原因
     * @return 是否关闭成功
     */
    boolean closeAccount(Integer merchantId, Integer operatorId, String closureReason);

    /**
     * 退出申请统计（管理端）
     * <p>
     * 按审核状态与退出状态统计退出申请数量
     * </p>
     *
     * @return 统计结果 Map
     */
    Map<String, Object> getStatistics();

    /**
     * 自动注销长期未经营商户（定时任务）
     * <p>
     * 检测 180 天无订单的商户，提前 30 天通知后自动注销
     * </p>
     *
     * @return 自动注销的商户数量
     */
    int autoCancelInactiveMerchants();
}
