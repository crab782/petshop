package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 定价指导请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PriceGuideRequest {
    private Integer id;
    
    @NotNull(message = "服务 ID 不能为空")
    private Long serviceId;
    
    @NotNull(message = "价格不能为空")
    @DecimalMin(value = "0.00", message = "价格不能为负数")
    private BigDecimal price;
    
    @NotNull(message = "分类 ID 不能为空")
    private Integer categoryId;
    
    @NotBlank(message = "区域编码不能为空")
    @Size(max = 20, message = "区域编码长度不能超过 20 字符")
    private String regionCode;
    
    @Size(max = 50, message = "区域名称长度不能超过 50 字符")
    private String regionName;
    
    @NotNull(message = "最低价格不能为空")
    @DecimalMin(value = "0.00", message = "最低价格不能为负数")
    private BigDecimal minPrice;
    
    @NotNull(message = "最高价格不能为空")
    @DecimalMin(value = "0.00", message = "最高价格不能为负数")
    private BigDecimal maxPrice;
    
    @DecimalMin(value = "0.00", message = "平均价格不能为负数")
    private BigDecimal avgPrice;
    
    @DecimalMin(value = "0.00", message = "指导价格不能为负数")
    private BigDecimal guidePrice;
    
    @Size(max = 20, message = "价格单位长度不能超过 20 字符")
    private String priceUnit;
    
    @NotNull(message = "市场级别不能为空")
    private Integer marketLevel;
    
    @Size(max = 1000, message = "描述长度不能超过 1000 字符")
    private String description;
    
    @NotNull(message = "状态不能为空")
    private Integer status;
    
    private LocalDateTime effectiveDate;
    
    private LocalDateTime expiryDate;
}
