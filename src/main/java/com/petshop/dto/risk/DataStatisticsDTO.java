package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * 数据统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据统计")
public class DataStatisticsDTO {

    @Schema(description = "总访问次数")
    private Long totalAccessCount;

    @Schema(description = "总用户数")
    private Long totalUserCount;

    @Schema(description = "查看操作次数")
    private Long viewCount;

    @Schema(description = "导出操作次数")
    private Long exportCount;

    @Schema(description = "下载操作次数")
    private Long downloadCount;

    @Schema(description = "修改操作次数")
    private Long modifyCount;

    @Schema(description = "删除操作次数")
    private Long deleteCount;

    @Schema(description = "批量操作次数")
    private Long batchCount;

    @Schema(description = "异常访问次数")
    private Long anomalyCount;

    @Schema(description = "高风险访问次数")
    private Long highRiskCount;

    @Schema(description = "平均每日访问次数")
    private BigDecimal averageDailyAccess;

    @Schema(description = "合规检查通过数")
    private Long compliancePassed;

    @Schema(description = "合规检查失败数")
    private Long complianceFailed;

    @Schema(description = "合规通过率（%）")
    private BigDecimal complianceRate;
}
