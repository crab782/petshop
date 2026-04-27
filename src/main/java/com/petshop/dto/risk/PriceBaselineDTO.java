package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 价格基准 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "价格基准 DTO")
public class PriceBaselineDTO {

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "商品类型")
    private String productType;

    @Schema(description = "分类 ID")
    private Integer categoryId;

    @Schema(description = "商品名称")
    private String productName;

    @Schema(description = "基准类型")
    private String baselineType;

    @Schema(description = "基准价格")
    private BigDecimal baselinePrice;

    @Schema(description = "最低价格")
    private BigDecimal minPrice;

    @Schema(description = "最高价格")
    private BigDecimal maxPrice;

    @Schema(description = "样本数量")
    private Integer sampleSize;

    @Schema(description = "数据来源")
    private String dataSource;

    @Schema(description = "更新频率")
    private String updateFrequency;

    @Schema(description = "最后更新时间")
    private LocalDateTime lastUpdatedAt;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
