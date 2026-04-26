package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.OrderUnified;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface OrderUnifiedMapper extends BaseMapper<OrderUnified> {

    /**
     * 根据订单号查询订单
     *
     * @param orderNo 订单号
     * @return 订单信息
     */
    OrderUnified selectByOrderNo(@Param("orderNo") String orderNo);

    /**
     * 查询用户的订单列表
     *
     * @param userId 用户 ID
     * @param status 订单状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 订单列表
     */
    List<OrderUnified> selectUserOrders(
            @Param("userId") Integer userId,
            @Param("status") String status,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询商家的订单列表
     *
     * @param merchantId 商家 ID
     * @param status 订单状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 订单列表
     */
    List<OrderUnified> selectMerchantOrders(
            @Param("merchantId") Integer merchantId,
            @Param("status") String status,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计订单数量
     *
     * @param status 订单状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 订单数量
     */
    Long countOrders(
            @Param("status") String status,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计订单总金额
     *
     * @param status 订单状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 订单总金额
     */
    Map<String, Object> statisticsOrderAmount(
            @Param("status") String status,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按订单类型统计
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 订单类型统计列表
     */
    List<Map<String, Object>> statisticsByOrderType(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按状态统计订单数量
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 状态统计列表
     */
    List<Map<String, Object>> statisticsOrderStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待支付订单
     *
     * @param userId 用户 ID
     * @return 待支付订单列表
     */
    List<OrderUnified> selectPendingPaymentOrders(@Param("userId") Integer userId);

    /**
     * 查询待发货订单
     *
     * @param merchantId 商家 ID
     * @return 待发货订单列表
     */
    List<OrderUnified> selectPendingShipmentOrders(@Param("merchantId") Integer merchantId);

    /**
     * 查询待收货订单
     *
     * @param userId 用户 ID
     * @return 待收货订单列表
     */
    List<OrderUnified> selectPendingReceiptOrders(@Param("userId") Integer userId);

    /**
     * 更新订单状态
     *
     * @param id 订单 ID
     * @param status 新状态
     * @return 影响行数
     */
    int updateOrderStatus(@Param("id") Integer id, @Param("status") String status);

    /**
     * 取消订单
     *
     * @param id 订单 ID
     * @param cancelReason 取消原因
     * @return 影响行数
     */
    int cancelOrder(@Param("id") Integer id, @Param("cancelReason") String cancelReason);

    /**
     * 查询订单详情，包含订单项信息
     *
     * @param id 订单 ID
     * @return 订单详情
     */
    OrderUnified selectOrderWithItems(@Param("id") Integer id);

    /**
     * 按日期分组统计订单数量
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 日期分组统计列表
     */
    List<Map<String, Object>> groupOrdersByDate(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询商家的待处理订单
     *
     * @param merchantId 商家 ID
     * @return 待处理订单列表
     */
    List<OrderUnified> selectPendingMerchantOrders(@Param("merchantId") Integer merchantId);
}
