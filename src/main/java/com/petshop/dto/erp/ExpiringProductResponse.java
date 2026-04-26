package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 临期商品管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ExpiringProductResponse {
    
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
     * 批次号
     */
    private String batchNo;
    
    /**
     * 生产日期
     */
    private String productionDate;
    
    /**
     * 保质期（天）
     */
    private Integer shelfLife;
    
    /**
     * 到期日期
     */
    private String expiryDate;
    
    /**
     * 剩余天数
     */
    private Integer remainingDays;
    
    /**
     * 当前库存
     */
    private Integer currentStock;
    
    /**
     * 预警级别：1-正常，2-注意，3-警告，4-紧急
     */
    private Integer warningLevel;
    
    /**
     * 预警级别名称
     */
    private String warningLevelName;
    
    /**
     * 处理建议：1-正常销售，2-促销，3-下架，4-报废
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
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
