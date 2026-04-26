package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 库存汇总管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class InventorySummaryResponse {
    
    /**
     * 汇总记录 ID
     */
    private Integer id;
    
    /**
     * 仓库 ID
     */
    private Integer warehouseId;
    
    /**
     * 仓库名称
     */
    private String warehouseName;
    
    /**
     * 商品 ID
     */
    private Integer productId;
    
    /**
     * 商品名称
     */
    private String productName;
    
    /**
     * 统计日期
     */
    private String statisticsDate;
    
    /**
     * 统计类型：1-日汇总，2-周汇总，3-月汇总
     */
    private Integer summaryType;
    
    /**
     * 统计类型名称
     */
    private String summaryTypeName;
    
    /**
     * 期初库存
     */
    private Integer openingStock;
    
    /**
     * 入库数量
     */
    private Integer inboundQuantity;
    
    /**
     * 入库金额
     */
    private Double inboundAmount;
    
    /**
     * 出库数量
     */
    private Integer outboundQuantity;
    
    /**
     * 出库金额
     */
    private Double outboundAmount;
    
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
     * 库存周转率（百分比）
     */
    private Double turnoverRate;
    
    /**
     * 备注
     */
    private String remark;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
