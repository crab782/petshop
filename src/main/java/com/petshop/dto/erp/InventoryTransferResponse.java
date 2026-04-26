package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 库存调拨管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class InventoryTransferResponse {
    
    /**
     * 调拨记录 ID
     */
    private Integer id;
    
    /**
     * 调拨单号
     */
    private String transferNo;
    
    /**
     * 调出仓库 ID
     */
    private Integer fromWarehouseId;
    
    /**
     * 调出仓库名称
     */
    private String fromWarehouseName;
    
    /**
     * 调入仓库 ID
     */
    private Integer toWarehouseId;
    
    /**
     * 调入仓库名称
     */
    private String toWarehouseName;
    
    /**
     * 商品 ID
     */
    private Integer productId;
    
    /**
     * 商品名称
     */
    private String productName;
    
    /**
     * 调拨数量
     */
    private Integer transferQuantity;
    
    /**
     * 单位成本
     */
    private Double unitCost;
    
    /**
     * 调拨总金额
     */
    private Double totalAmount;
    
    /**
     * 调拨原因：1-正常调拨，2-紧急调拨，3-退货调拨，4-其他
     */
    private Integer transferReason;
    
    /**
     * 调拨原因名称
     */
    private String transferReasonName;
    
    /**
     * 调拨说明
     */
    private String transferDescription;
    
    /**
     * 调拨状态：0-待审核，1-已审核，2-调拨中，3-已完成，4-已取消
     */
    private Integer transferStatus;
    
    /**
     * 调拨状态名称
     */
    private String transferStatusName;
    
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
     * 调出时间
     */
    private LocalDateTime outboundTime;
    
    /**
     * 调入时间
     */
    private LocalDateTime inboundTime;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
