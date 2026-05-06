package com.petshop.service.impl;

import com.petshop.service.impl.OrderServiceImpl;


import com.petshop.dto.CreateOrderRequest;
import com.petshop.dto.CreateOrderResponse;
import com.petshop.dto.OrderDTO;
import com.petshop.service.OrderService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Pageable;

@Service
public class OrderServiceImpl implements OrderService {

    @Override
    public Page<OrderDTO> getOrderList(Pageable pageable, Long userId, String status) {
        return new Page<>();
    }

    @Override
    public OrderDTO getOrderById(Long id) {
        return null;
    }

    @Override
    public OrderDTO getOrderByOrderNo(String orderNo) {
        return null;
    }

    @Override
    public OrderDTO createOrder(OrderDTO orderDTO) {
        return null;
    }

    @Override
    public CreateOrderResponse createOrder(CreateOrderRequest request) {
        return null;
    }

    @Override
    public OrderDTO updateOrder(Long id, OrderDTO orderDTO) {
        return null;
    }

    @Override
    public void cancelOrder(Long id, String reason) {
        // TODO: implement
    }

    @Override
    public void cancelOrder(String orderNo, String reason) {
        // TODO: implement
    }

    @Override
    public void updateOrderStatus(Long id, String status) {
        // TODO: implement
    }

    @Override
    public List<OrderDTO> getUserOrders(Long userId) {
        return List.of();
    }

    @Override
    public List<OrderDTO> getMerchantOrders(Long merchantId) {
        return List.of();
    }

    @Override
    public Map<String, Object> payOrder(String orderNo, String paymentMethod) {
        return Map.of();
    }

    @Override
    public void refundOrder(String orderNo, String reason) {
        // TODO: implement
    }

    @Override
    public void confirmOrder(String orderNo) {
        // TODO: implement
    }

    @Override
    public void reviewOrder(String orderNo, Integer rating, String content) {
        // TODO: implement
    }
}
