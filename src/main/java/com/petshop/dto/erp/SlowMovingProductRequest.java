package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 滞销商品管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class SlowMovingProductRequest {
    
    /**
     * 记录 ID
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
     * 统计周期（天）
     */
    @NotNull(message = "统计周期不能为空")
    private Integer statisticsDays;
    
    /**
     * 当前库存
     */
    @NotNull(message = "当前库存不能为空")
    private Integer currentStock;
    
    /**
     * 日均销量
     */
    private Double avgDailySales;
    
    /**
     * 滞销天数
     */
    private Integer slowMovingDays;
    
    /**
     * 库存金额
     */
    private Double inventoryAmount;
    
    /**
     * 处理建议：1-促销，2-降价，3-退货，4-报废
     */
    private Integer suggestion;
    
    /**
     * 处理措施
     */
    @Size(max = 500, message = "处理措施长度不能超过 500 字符")
    private String measure;
    
    /**
     * 处理状态：0-待处理，1-处理中，2-已处理
     */
    private Integer status;
    
    /**
     * 处理人 ID
     */
    private Integer handlerId;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
