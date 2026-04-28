package com.petshop.dto.order;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 订单预览项 DTO
 */
@Data
public class OrderPreviewItemDTO {
    private Long productId;
    private String productName;
    private String productImage;
    private String skuCode;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalPrice;
}
