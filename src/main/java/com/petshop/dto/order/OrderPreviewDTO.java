package com.petshop.dto.order;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

/**
 * 订单预览 DTO
 */
@Data
public class OrderPreviewDTO {
    private List<OrderPreviewItemDTO> items;
    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal discount;
    private BigDecimal total;
    private String couponCode;
    private Integer addressId;
}
