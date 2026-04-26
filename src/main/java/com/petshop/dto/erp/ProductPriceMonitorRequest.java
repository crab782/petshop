package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 商品价格监控请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductPriceMonitorRequest {
    
    /**
     * 监控记录 ID
     */
    private Integer id;
    
    /**
     * 商品 ID
     */
    @NotNull(message = "商品 ID 不能为空")
    private Integer productId;
    
    /**
     * 原价格
     */
    @NotNull(message = "原价格不能为空")
    private Double originalPrice;
    
    /**
     * 新价格
     */
    @NotNull(message = "新价格不能为空")
    private Double newPrice;
    
    /**
     * 价格类型：1-日常价，2-促销价，3-会员价
     */
    private Integer priceType;
    
    /**
     * 调价原因
     */
    @Size(max = 500, message = "调价原因长度不能超过 500 字符")
    private String priceChangeReason;
    
    /**
     * 调价幅度（百分比）
     */
    private Double priceChangeRate;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
