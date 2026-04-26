package com.petshop.dto.bi;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 区域热力图数据
 */
@Data
@Schema(description = "区域热力图数据")
public class RegionHeatmapDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "区域 ID")
    private String regionCode;

    @Schema(description = "区域名称")
    private String regionName;

    @Schema(description = "经度")
    private BigDecimal longitude;

    @Schema(description = "纬度")
    private BigDecimal latitude;

    @Schema(description = "热力值")
    private BigDecimal heatValue;

    @Schema(description = "订单数量")
    private Integer orderCount;

    @Schema(description = "GMV")
    private BigDecimal gmv;

    @Schema(description = "用户密度")
    private BigDecimal userDensity;

    @Schema(description = "商家密度")
    private BigDecimal merchantDensity;

    @Schema(description = "热度等级 (1-5)")
    private Integer heatLevel;
}
