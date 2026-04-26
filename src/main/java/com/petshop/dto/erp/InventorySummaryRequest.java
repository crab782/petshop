package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 库存汇总管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class InventorySummaryRequest {
    
    /**
     * 汇总记录 ID
     */
    private Integer id;
    
    /**
     * 仓库 ID
     */
    private Integer warehouseId;
    
    /**
     * 商品 ID
     */
    private Integer productId;
    
    /**
     * 统计日期
     */
    @NotNull(message = "统计日期不能为空")
    private String statisticsDate;
    
    /**
     * 统计类型：1-日汇总，2-周汇总，3-月汇总
     */
    @NotNull(message = "统计类型不能为空")
    private Integer summaryType;
    
    /**
     * 期初库存
     */
    private Integer openingStock;
    
    /**
     * 入库数量
     */
    private Integer inboundQuantity;
    
    /**
     * 出库数量
     */
    private Integer outboundQuantity;
    
    /**
     * 调拨数量
     */
    private Integer transferQuantity;
    
    /**
     * 盘点差异
     */
    private Integer inventoryDifference;
    
    /**
     * 期末库存
     */
    private Integer closingStock;
    
    /**
     * 库存金额
     */
    private Double inventoryAmount;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
