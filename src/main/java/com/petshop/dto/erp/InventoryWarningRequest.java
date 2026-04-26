package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 库存预警管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class InventoryWarningRequest {
    
    /**
     * 预警记录 ID
     */
    private Integer id;
    
    /**
     * 商品 ID
     */
    @NotNull(message = "商品 ID 不能为空")
    private Integer productId;
    
    /**
     * 仓库 ID
     */
    @NotNull(message = "仓库 ID 不能为空")
    private Integer warehouseId;
    
    /**
     * 预警类型：1-库存不足，2-库存过剩，3-保质期预警
     */
    @NotNull(message = "预警类型不能为空")
    private Integer warningType;
    
    /**
     * 当前库存
     */
    @NotNull(message = "当前库存不能为空")
    private Integer currentStock;
    
    /**
     * 预警阈值
     */
    @NotNull(message = "预警阈值不能为空")
    private Integer warningThreshold;
    
    /**
     * 最低库存
     */
    private Integer minStock;
    
    /**
     * 最高库存
     */
    private Integer maxStock;
    
    /**
     * 建议补货数量
     */
    private Integer suggestedOrderQuantity;
    
    /**
     * 预警级别：1-一般，2-重要，3-紧急
     */
    private Integer warningLevel;
    
    /**
     * 预警状态：0-未处理，1-处理中，2-已处理，3-已忽略
     */
    private Integer warningStatus;
    
    /**
     * 处理意见
     */
    @Size(max = 500, message = "处理意见长度不能超过 500 字符")
    private String handleOpinion;
    
    /**
     * 处理人 ID
     */
    private Integer handlerId;
}
