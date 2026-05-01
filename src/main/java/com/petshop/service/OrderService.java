package com.petshop.service;

import com.petshop.dto.CreateOrderRequest;
import com.petshop.dto.CreateOrderResponse;
import com.petshop.dto.OrderDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface OrderService {

    Page<OrderDTO> getOrderList(Pageable pageable, Long userId, String status);

    OrderDTO getOrderById(Long id);

    OrderDTO getOrderByOrderNo(String orderNo);

    OrderDTO createOrder(OrderDTO orderDTO);

    CreateOrderResponse createOrder(CreateOrderRequest request);

    OrderDTO updateOrder(Long id, OrderDTO orderDTO);

    void cancelOrder(Long id, String reason);

    void cancelOrder(String orderNo, String reason);

    void updateOrderStatus(Long id, String status);

    List<OrderDTO> getUserOrders(Long userId);

    List<OrderDTO> getMerchantOrders(Long merchantId);

    Map<String, Object> payOrder(String orderNo, String paymentMethod);

    void refundOrder(String orderNo, String reason);

    void confirmOrder(String orderNo);

    void reviewOrder(String orderNo, Integer rating, String content);
}
