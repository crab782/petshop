package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 商品价格监控响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductPriceMonitorResponse {
    
    /**
     * 监控记录 ID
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
     * 原价格
     */
    private Double originalPrice;
    
    /**
     * 新价格
     */
    private Double newPrice;
    
    /**
     * 价格类型：1-日常价，2-促销价，3-会员价
     */
    private Integer priceType;
    
    /**
     * 价格类型名称
     */
    private String priceTypeName;
    
    /**
     * 调价原因
     */
    private String priceChangeReason;
    
    /**
     * 调价幅度（百分比）
     */
    private Double priceChangeRate;
    
    /**
     * 价格趋势：0-下降，1-持平，2-上涨
     */
    private Integer priceTrend;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
    
    /**
     * 操作人姓名
     */
    private String operatorName;
    
    /**
     * 操作时间
     */
    private LocalDateTime operationTime;
    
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
