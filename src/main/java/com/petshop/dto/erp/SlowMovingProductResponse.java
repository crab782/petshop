package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 滞销商品管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class SlowMovingProductResponse {
    
    /**
     * 记录 ID
     */
    private Integer id;
    
    /**
     * 商品 ID
     */
    private Integer productId;
    
    /**
     * 商品名称
     */
    private String productName;
    
    /**
     * 仓库 ID
     */
    private Integer warehouseId;
    
    /**
     * 仓库名称
     */
    private String warehouseName;
    
    /**
     * 统计周期（天）
     */
    private Integer statisticsDays;
    
    /**
     * 当前库存
     */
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
     * 最后销售时间
     */
    private String lastSaleDate;
    
    /**
     * 处理建议：1-促销，2-降价，3-退货，4-报废
     */
    private Integer suggestion;
    
    /**
     * 处理建议名称
     */
    private String suggestionName;
    
    /**
     * 处理措施
     */
    private String measure;
    
    /**
     * 处理状态：0-待处理，1-处理中，2-已处理
     */
    private Integer status;
    
    /**
     * 处理状态名称
     */
    private String statusName;
    
    /**
     * 处理人 ID
     */
    private Integer handlerId;
    
    /**
     * 处理人姓名
     */
    private String handlerName;
    
    /**
     * 处理时间
     */
    private LocalDateTime handleTime;
    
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
