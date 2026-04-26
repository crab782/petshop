package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.OrderItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface OrderItemMapper extends BaseMapper<OrderItem> {

    /**
     * 根据订单 ID 查询订单项列表
     *
     * @param orderId 订单 ID
     * @return 订单项列表
     */
    List<OrderItem> selectByOrderId(@Param("orderId") Integer orderId);

    /**
     * 根据订单 ID 和订单类型查询订单项列表
     *
     * @param orderId 订单 ID
     * @param orderType 订单类型
     * @return 订单项列表
     */
    List<OrderItem> selectByOrderIdAndType(
            @Param("orderId") Integer orderId,
            @Param("orderType") String orderType);

    /**
     * 查询商品的销售数量统计
     *
     * @param productId 商品 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 销售数量统计
     */
    Map<String, Object> statisticsProductSales(
            @Param("productId") Integer productId,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime);

    /**
     * 查询服务的销售数量统计
     *
     * @param serviceId 服务 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 销售数量统计
     */
    Map<String, Object> statisticsServiceSales(
            @Param("serviceId") Integer serviceId,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime);

    /**
     * 查询商家的订单项列表
     *
     * @param merchantId 商家 ID
     * @param orderType 订单类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 订单项列表
     */
    List<OrderItem> selectMerchantOrderItems(
            @Param("merchantId") Integer merchantId,
            @Param("orderType") String orderType,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime);

    /**
     * 统计商品总销量
     *
     * @param productId 商品 ID
     * @return 总销量
     */
    Integer countProductTotalSales(@Param("productId") Integer productId);

    /**
     * 统计服务总销量
     *
     * @param serviceId 服务 ID
     * @return 总销量
     */
    Integer countServiceTotalSales(@Param("serviceId") Integer serviceId);

    /**
     * 查询热销商品 TOP 排行
     *
     * @param limit 返回数量
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 热销商品列表
     */
    List<Map<String, Object>> selectTopSellingProducts(
            @Param("limit") Integer limit,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime);

    /**
     * 查询热销服务 TOP 排行
     *
     * @param limit 返回数量
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 热销服务列表
     */
    List<Map<String, Object>> selectTopSellingServices(
            @Param("limit") Integer limit,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime);

    /**
     * 批量插入订单项
     *
     * @param items 订单项列表
     * @return 影响行数
     */
    int batchInsert(@Param("items") List<OrderItem> items);

    /**
     * 根据订单 ID 删除订单项
     *
     * @param orderId 订单 ID
     * @return 影响行数
     */
    int deleteByOrderId(@Param("orderId") Integer orderId);

    /**
     * 查询订单项详情，包含商品/服务信息
     *
     * @param id 订单项 ID
     * @return 订单项详情
     */
    OrderItem selectItemWithProductOrService(@Param("id") Integer id);

    /**
     * 按日期分组统计销售额
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 日期分组统计列表
     */
    List<Map<String, Object>> groupSalesByDate(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime);
}
