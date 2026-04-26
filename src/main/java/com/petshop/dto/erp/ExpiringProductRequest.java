package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 临期商品管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ExpiringProductRequest {
    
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
     * 批次号
     */
    @Size(max = 50, message = "批次号长度不能超过 50 字符")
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
    @NotNull(message = "到期日期不能为空")
    private String expiryDate;
    
    /**
     * 剩余天数
     */
    private Integer remainingDays;
    
    /**
     * 当前库存
     */
    @NotNull(message = "当前库存不能为空")
    private Integer currentStock;
    
    /**
     * 预警级别：1-正常，2-注意，3-警告，4-紧急
     */
    private Integer warningLevel;
    
    /**
     * 处理建议：1-正常销售，2-促销，3-下架，4-报废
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
}
