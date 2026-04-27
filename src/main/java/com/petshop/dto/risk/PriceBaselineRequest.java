package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/**
 * 价格基准请求 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "价格基准请求")
public class PriceBaselineRequest {

    @NotNull(message = "页码不能为空")
    @Schema(description = "页码", defaultValue = "1")
    private Integer pageNum;

    @NotNull(message = "每页数量不能为空")
    @Schema(description = "每页数量", defaultValue = "10")
    private Integer pageSize;

    @Schema(description = "商品类型")
    private String productType;

    @Schema(description = "分类 ID")
    private Integer categoryId;

    @Schema(description = "基准类型")
    private String baselineType;

    @Schema(description = "数据来源")
    private String dataSource;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "关键字")
    private String keyword;

    /**
     * 创建请求
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "创建价格基准请求")
    public static class CreateRequest {
        @NotBlank(message = "商品类型不能为空")
        @Schema(description = "商品类型", required = true)
        private String productType;

        @Schema(description = "分类 ID")
        private Integer categoryId;

        @Schema(description = "商品名称")
        private String productName;

        @NotBlank(message = "基准类型不能为空")
        @Schema(description = "基准类型", required = true)
        private String baselineType;

        @NotNull(message = "基准价格不能为空")
        @DecimalMin(value = "0.00", message = "基准价格必须大于 0")
        @Schema(description = "基准价格", required = true)
        private BigDecimal baselinePrice;

        @Schema(description = "最低价格")
        private BigDecimal minPrice;

        @Schema(description = "最高价格")
        private BigDecimal maxPrice;

        @Schema(description = "样本数量", defaultValue = "0")
        private Integer sampleSize;

        @Schema(description = "数据来源", defaultValue = "platform")
        private String dataSource;

        @Schema(description = "更新频率", defaultValue = "weekly")
        private String updateFrequency;
    }

    /**
     * 更新请求
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "更新价格基准请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        @Schema(description = "价格基准 ID", required = true)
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

        @Schema(description = "状态")
        private String status;
    }

    /**
     * 批量导入请求
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "批量导入价格基准请求")
    public static class BatchImportRequest {
        @NotNull(message = "批量导入数据不能为空")
        @Schema(description = "创建请求列表", required = true)
        private java.util.List<CreateRequest> baselines;
    }

    /**
     * 批量操作请求
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "批量操作价格基准请求")
    public static class BatchOperationRequest {
        @NotNull(message = "ID 列表不能为空")
        @Schema(description = "ID 列表", required = true)
        private java.util.List<Long> ids;

        @NotBlank(message = "操作类型不能为空")
        @Schema(description = "操作类型：enable/disable/delete", required = true)
        private String operation;
    }
}
