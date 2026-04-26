package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 采购订单管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class PurchaseOrderResponse {
    
    /**
     * 采购订单 ID
     */
    private Integer id;
    
    /**
     * 采购单号
     */
    private String purchaseOrderNo;
    
    /**
     * 供应商 ID
     */
    private Integer supplierId;
    
    /**
     * 供应商名称
     */
    private String supplierName;
    
    /**
     * 采购类型：1-正常采购，2-紧急采购，3-补货采购
     */
    private Integer purchaseType;
    
    /**
     * 采购类型名称
     */
    private String purchaseTypeName;
    
    /**
     * 采购总金额
     */
    private Double totalAmount;
    
    /**
     * 已付金额
     */
    private Double paidAmount;
    
    /**
     * 未付金额
     */
    private Double unpaidAmount;
    
    /**
     * 期望到货日期
     */
    private String expectedDeliveryDate;
    
    /**
     * 实际到货日期
     */
    private String actualDeliveryDate;
    
    /**
     * 收货地址
     */
    private String deliveryAddress;
    
    /**
     * 收货人
     */
    private String receiverName;
    
    /**
     * 收货人电话
     */
    private String receiverPhone;
    
    /**
     * 订单状态：0-待审核，1-已审核，2-待发货，3-已发货，4-已收货，5-已完成，6-已取消
     */
    private Integer orderStatus;
    
    /**
     * 订单状态名称
     */
    private String orderStatusName;
    
    /**
     * 付款状态：0-未付款，1-部分付款，2-已付款
     */
    private Integer paymentStatus;
    
    /**
     * 采购备注
     */
    private String purchaseRemark;
    
    /**
     * 审核人 ID
     */
    private Integer auditorId;
    
    /**
     * 审核人姓名
     */
    private String auditorName;
    
    /**
     * 审核时间
     */
    private LocalDateTime auditTime;
    
    /**
     * 审核意见
     */
    private String auditOpinion;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
    
    /**
     * 操作人姓名
     */
    private String operatorName;
    
    /**
     * 商品明细列表
     */
    private List<PurchaseOrderItemResponse> items;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
    
    /**
     * 采购订单明细 DTO
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Accessors(chain = true)
    public static class PurchaseOrderItemResponse {
        private Integer id;
        private Integer productId;
        private String productName;
        private Integer quantity;
        private Double unitPrice;
        private Double totalPrice;
        private Integer receivedQuantity;
        private String remark;
    }
}
