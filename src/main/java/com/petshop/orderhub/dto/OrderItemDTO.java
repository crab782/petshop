package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 订单项 DTO
 * 支持服务项和商品项
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItemDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 订单项 ID
     */
    private Integer id;

    /**
     * 订单 ID
     */
    private Integer orderId;

    /**
     * 商品/服务 ID
     */
    private Integer itemId;

    /**
     * 商品/服务名称
     */
    private String itemName;

    /**
     * 商品/服务图片
     */
    private String itemImage;

    /**
     * 单价
     */
    private BigDecimal unitPrice;

    /**
     * 数量
     */
    private Integer quantity;

    /**
     * 小计金额
     */
    private BigDecimal subtotal;

    /**
     * 商品/服务类型 (PRODUCT/SERVICE)
     */
    private String itemType;

    /**
     * 服务时长 (分钟，仅服务项有效)
     */
    private Integer duration;

    /**
     * 宠物 ID (仅预约单有效)
     */
    private Integer petId;

    /**
     * 宠物名称 (仅预约单有效)
     */
    private String petName;

    /**
     * 宠物类型 (仅预约单有效)
     */
    private String petType;

    /**
     * 宠物品种 (仅预约单有效)
     */
    private String petBreed;

    /**
     * 预约时间 (仅预约单有效)
     */
    private String appointmentTime;

    /**
     * 是否是活体宠物
     */
    private Boolean isLivePet;

    /**
     * 商品规格
     */
    private String specification;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 商家名称
     */
    private String merchantName;
}
