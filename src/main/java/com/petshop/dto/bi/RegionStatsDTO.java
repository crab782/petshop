package com.petshop.dto.bi;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 区域统计数据
 */
@Data
@Schema(description = "区域统计数据")
public class RegionStatsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "区域 ID")
    private String regionCode;

    @Schema(description = "区域名称")
    private String regionName;

    @Schema(description = "省份")
    private String province;

    @Schema(description = "城市")
    private String city;

    @Schema(description = "区县")
    private String district;

    @Schema(description = "订单数量")
    private Integer orderCount;

    @Schema(description = "交易总额")
    private BigDecimal gmv;

    @Schema(description = "用户数量")
    private Integer userCount;

    @Schema(description = "商家数量")
    private Integer merchantCount;

    @Schema(description = "订单增长率")
    private BigDecimal orderGrowthRate;

    @Schema(description = "GMV 增长率")
    private BigDecimal gmvGrowthRate;

    @Schema(description = "市场占有率")
    private BigDecimal marketShare;

    @Schema(description = "平均客单价")
    private BigDecimal averageOrderValue;

    @Schema(description = "渗透率")
    private BigDecimal penetrationRate;
}
