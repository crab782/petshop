package com.petshop.service;

import com.petshop.dto.OrderDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {

    Page<OrderDTO> getOrderList(Pageable pageable, Long userId, String status);

    OrderDTO getOrderById(Long id);

    OrderDTO getOrderByOrderNo(String orderNo);

    OrderDTO createOrder(OrderDTO orderDTO);

    OrderDTO updateOrder(Long id, OrderDTO orderDTO);

    void cancelOrder(Long id, String reason);

    void updateOrderStatus(Long id, String status);

    List<OrderDTO> getUserOrders(Long userId);

    List<OrderDTO> getMerchantOrders(Long merchantId);
}
