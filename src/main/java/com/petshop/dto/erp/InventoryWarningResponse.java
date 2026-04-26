package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 库存预警管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class InventoryWarningResponse {
    
    /**
     * 预警记录 ID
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
     * 预警类型：1-库存不足，2-库存过剩，3-保质期预警
     */
    private Integer warningType;
    
    /**
     * 预警类型名称
     */
    private String warningTypeName;
    
    /**
     * 当前库存
     */
    private Integer currentStock;
    
    /**
     * 预警阈值
     */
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
     * 预警级别名称
     */
    private String warningLevelName;
    
    /**
     * 预警状态：0-未处理，1-处理中，2-已处理，3-已忽略
     */
    private Integer warningStatus;
    
    /**
     * 预警状态名称
     */
    private String warningStatusName;
    
    /**
     * 处理意见
     */
    private String handleOpinion;
    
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
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
