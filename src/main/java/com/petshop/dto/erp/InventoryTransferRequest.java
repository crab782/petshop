package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 库存调拨管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class InventoryTransferRequest {
    
    /**
     * 调拨记录 ID
     */
    private Integer id;
    
    /**
     * 调拨单号
     */
    @Size(max = 50, message = "调拨单号长度不能超过 50 字符")
    private String transferNo;
    
    /**
     * 调出仓库 ID
     */
    @NotNull(message = "调出仓库 ID 不能为空")
    private Integer fromWarehouseId;
    
    /**
     * 调入仓库 ID
     */
    @NotNull(message = "调入仓库 ID 不能为空")
    private Integer toWarehouseId;
    
    /**
     * 商品 ID
     */
    @NotNull(message = "商品 ID 不能为空")
    private Integer productId;
    
    /**
     * 调拨数量
     */
    @NotNull(message = "调拨数量不能为空")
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
     * 调拨说明
     */
    @Size(max = 500, message = "调拨说明长度不能超过 500 字符")
    private String transferDescription;
    
    /**
     * 调拨状态：0-待审核，1-已审核，2-调拨中，3-已完成，4-已取消
     */
    private Integer transferStatus;
    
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
