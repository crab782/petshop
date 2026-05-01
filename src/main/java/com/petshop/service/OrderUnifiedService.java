package com.petshop.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.petshop.dto.CreateOrderRequest;
import com.petshop.dto.CreateOrderResponse;
import com.petshop.dto.OrderDTO;
import com.petshop.orderhub.entity.OrderUnified;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 统一订单服务接口
 * 支持预约单、商品单、混合单的创建和管理
 */
public interface OrderUnifiedService {

    /**
     * 创建预约订单
     *
     * @param userId 用户 ID
     * @param request 创建订单请求
     * @return 创建订单响应
     */
    CreateOrderResponse createAppointmentOrder(Integer userId, CreateOrderRequest request);

    /**
     * 创建商品订单
     *
     * @param userId 用户 ID
     * @param request 创建订单请求
     * @return 创建订单响应
     */
    CreateOrderResponse createProductOrder(Integer userId, CreateOrderRequest request);

    /**
     * 创建混合订单（预约 + 商品）
     *
     * @param userId 用户 ID
     * @param request 创建订单请求
     * @return 创建订单响应
     */
    CreateOrderResponse createMixedOrder(Integer userId, CreateOrderRequest request);

    /**
     * 根据 ID 获取订单
     *
     * @param orderId 订单 ID
     * @return 订单实体
     */
    OrderUnified getOrderById(Integer orderId);

    /**
     * 根据用户 ID 获取订单列表
     *
     * @param userId 用户 ID
     * @param page 页码
     * @param pageSize 每页大小
     * @return 订单分页列表
     */
    IPage<OrderUnified> getOrdersByUserId(Integer userId, int page, int pageSize);

    /**
     * 根据用户 ID 和状态获取订单列表
     *
     * @param userId 用户 ID
     * @param status 订单状态
     * @param page 页码
     * @param pageSize 每页大小
     * @return 订单分页列表
     */
    IPage<OrderUnified> getOrdersByUserIdAndStatus(Integer userId, String status, int page, int pageSize);

    /**
     * 根据商家 ID 获取订单列表
     *
     * @param merchantId 商家 ID
     * @param page 页码
     * @param pageSize 每页大小
     * @return 订单分页列表
     */
    IPage<OrderUnified> getOrdersByMerchantId(Integer merchantId, int page, int pageSize);

    /**
     * 根据商家 ID 和状态获取订单列表
     *
     * @param merchantId 商家 ID
     * @param status 订单状态
     * @param page 页码
     * @param pageSize 每页大小
     * @return 订单分页列表
     */
    IPage<OrderUnified> getOrdersByMerchantIdAndStatus(Integer merchantId, String status, int page, int pageSize);

    /**
     * 带筛选条件的订单查询
     *
     * @param userId 用户 ID（可选）
     * @param merchantId 商家 ID（可选）
     * @param orderType 订单类型（可选）
     * @param status 订单状态（可选）
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @param keyword 关键词（可选）
     * @param page 页码
     * @param pageSize 每页大小
     * @return 订单分页列表
     */
    IPage<OrderUnified> getOrdersWithFilters(Integer userId, Integer merchantId, String orderType,
                                              String status, LocalDateTime startDate, LocalDateTime endDate,
                                              String keyword, int page, int pageSize);

    /**
     * 获取订单详情
     *
     * @param orderId 订单 ID
     * @param userId 用户 ID（用于权限验证，可选）
     * @return 订单详情 DTO
     */
    OrderDTO getOrderDetail(Integer orderId, Integer userId);

    /**
     * 更新订单
     *
     * @param orderId 订单 ID
     * @param status 新状态
     * @param userId 操作用户 ID
     * @return 更新后的订单
     */
    OrderUnified updateOrder(Integer orderId, String status, Integer userId);

    /**
     * 取消订单
     *
     * @param orderId 订单 ID
     * @param userId 用户 ID
     * @param cancelReason 取消原因
     * @return 是否取消成功
     */
    boolean cancelOrder(Integer orderId, Integer userId, String cancelReason);

    /**
     * 确认订单（支付确认）
     *
     * @param orderId 订单 ID
     * @param userId 用户 ID
     * @param transactionId 支付交易 ID
     * @return 更新后的订单
     */
    OrderUnified confirmOrder(Integer orderId, Integer userId, String transactionId);

    /**
     * 完成订单
     *
     * @param orderId 订单 ID
     * @param userId 用户 ID
     * @return 更新后的订单
     */
    OrderUnified completeOrder(Integer orderId, Integer userId);

    /**
     * 退款订单
     *
     * @param orderId 订单 ID
     * @param userId 用户 ID
     * @param refundReason 退款原因
     * @param refundAmount 退款金额
     * @return 是否退款成功
     */
    boolean refundOrder(Integer orderId, Integer userId, String refundReason, java.math.BigDecimal refundAmount);

    /**
     * 订单状态机 - 状态转换
     *
     * @param orderId 订单 ID
     * @param fromStatus 原状态
     * @param toStatus 目标状态
     * @return 是否转换成功
     */
    boolean transitionOrderStatus(Integer orderId, String fromStatus, String toStatus);

    /**
     * 验证订单状态转换是否合法
     *
     * @param fromStatus 原状态
     * @param toStatus 目标状态
     * @return 是否合法
     */
    boolean isValidStatusTransition(String fromStatus, String toStatus);

    /**
     * 获取订单状态机允许的所有状态
     *
     * @return 状态列表
     */
    List<String> getAllowedStatuses();

    /**
     * 获取从指定状态可以转换到的所有状态
     *
     * @param fromStatus 原状态
     * @return 可转换的目标状态列表
     */
    List<String> getAllowableToStatuses(String fromStatus);

    /**
     * 计算退款金额
     *
     * @param orderId 订单 ID
     * @param refundReason 退款原因
     * @return 退款金额
     */
    java.math.BigDecimal calculateRefundAmount(Integer orderId, String refundReason);

    /**
     * 释放库存
     *
     * @param orderId 订单 ID
     * @return 是否释放成功
     */
    boolean releaseStock(Integer orderId);

    /**
     * 锁定库存
     *
     * @param orderId 订单 ID
     * @return 是否锁定成功
     */
    boolean lockStock(Integer orderId);

    /**
     * 锁定时间段（预约单专用）
     *
     * @param appointmentId 预约 ID
     * @param scheduleId 排班 ID
     * @param timeSlotId 时间段 ID
     * @return 是否锁定成功
     */
    boolean lockTimeSlot(Integer appointmentId, Integer scheduleId, Integer timeSlotId);

    /**
     * 释放时间段（预约单专用）
     *
     * @param appointmentId 预约 ID
     * @param scheduleId 排班 ID
     * @param timeSlotId 时间段 ID
     * @return 是否释放成功
     */
    boolean releaseTimeSlot(Integer appointmentId, Integer scheduleId, Integer timeSlotId);

    /**
     * 批量取消订单
     *
     * @param orderIds 订单 ID 列表
     * @param userId 用户 ID
     * @param cancelReason 取消原因
     * @return 取消结果
     */
    Map<Integer, Boolean> batchCancelOrders(List<Integer> orderIds, Integer userId, String cancelReason);

    /**
     * 获取订单数量统计
     *
     * @param userId 用户 ID（可选）
     * @param merchantId 商家 ID（可选）
     * @param status 状态（可选）
     * @return 订单数量
     */
    long countOrders(Integer userId, Integer merchantId, String status);
}
