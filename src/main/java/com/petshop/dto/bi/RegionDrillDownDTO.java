package com.petshop.dto.bi;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * 区域下钻查询参数
 */
@Data
@Schema(description = "区域下钻查询参数")
public class RegionDrillDownDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "区域 ID")
    private String regionCode;

    @Schema(description = "下钻层级 (province/city/district)")
    private String drillLevel;

    @Schema(description = "开始日期 (yyyy-MM-dd)")
    private String startDate;

    @Schema(description = "结束日期 (yyyy-MM-dd)")
    private String endDate;

    @Schema(description = "指标类型 (gmv/order/user/merchant)")
    private String metricType;

    @Schema(description = "排序字段")
    private String sortBy;

    @Schema(description = "排序方式 (asc/desc)")
    private String sortOrder;

    @Schema(description = "页码")
    private Integer pageNum;

    @Schema(description = "每页大小")
    private Integer pageSize;
}

/**
 * 区域下钻结果
 */
@Data
@Schema(description = "区域下钻结果")
class RegionDrillDownResult implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "区域列表")
    private List<RegionStatsDTO> regions;

    @Schema(description = "总数")
    private Long total;

    @Schema(description = "汇总 GMV")
    private BigDecimal totalGmv;

    @Schema(description = "汇总订单数")
    private Integer totalOrders;

    @Schema(description = "汇总用户数")
    private Integer totalUsers;
}
