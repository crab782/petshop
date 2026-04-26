package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 采购订单管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class PurchaseOrderRequest {
    
    /**
     * 采购订单 ID
     */
    private Integer id;
    
    /**
     * 采购单号
     */
    @Size(max = 50, message = "采购单号长度不能超过 50 字符")
    private String purchaseOrderNo;
    
    /**
     * 供应商 ID
     */
    @NotNull(message = "供应商 ID 不能为空")
    private Integer supplierId;
    
    /**
     * 采购类型：1-正常采购，2-紧急采购，3-补货采购
     */
    @NotNull(message = "采购类型不能为空")
    private Integer purchaseType;
    
    /**
     * 采购总金额
     */
    @NotNull(message = "采购总金额不能为空")
    private Double totalAmount;
    
    /**
     * 期望到货日期
     */
    private String expectedDeliveryDate;
    
    /**
     * 收货地址
     */
    @Size(max = 255, message = "收货地址长度不能超过 255 字符")
    private String deliveryAddress;
    
    /**
     * 收货人
     */
    @Size(max = 50, message = "收货人长度不能超过 50 字符")
    private String receiverName;
    
    /**
     * 收货人电话
     */
    @Size(max = 20, message = "收货人电话长度不能超过 20 字符")
    private String receiverPhone;
    
    /**
     * 订单状态：0-待审核，1-已审核，2-待发货，3-已发货，4-已收货，5-已完成，6-已取消
     */
    private Integer orderStatus;
    
    /**
     * 付款状态：0-未付款，1-部分付款，2-已付款
     */
    private Integer paymentStatus;
    
    /**
     * 采购备注
     */
    @Size(max = 500, message = "采购备注长度不能超过 500 字符")
    private String purchaseRemark;
    
    /**
     * 审核人 ID
     */
    private Integer auditorId;
    
    /**
     * 审核意见
     */
    @Size(max = 500, message = "审核意见长度不能超过 500 字符")
    private String auditOpinion;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
}
