package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * 通用查询请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "通用查询请求")
public class RiskQueryRequest {

    @Schema(description = "查询类型：transaction-交易风控，content-内容风控，qualification-资质风控，data-数据风控，security-安全风控")
    @Pattern(regexp = "^(transaction|content|qualification|data|security)$", message = "查询类型无效")
    private String queryType;

    @Schema(description = "风险等级：all-全部，low-低风险，medium-中风险，high-高风险")
    @Pattern(regexp = "^(all|low|medium|high)$", message = "风险等级无效")
    private String riskLevel;

    @Schema(description = "处理状态：all-全部，pending-待处理，processing-处理中，completed-已完成")
    @Pattern(regexp = "^(all|pending|processing|completed)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "关键字搜索")
    @Size(max = 100, message = "关键字不能超过 100 字符")
    private String keyword;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "排序字段：createTime-创建时间，riskScore-风险评分，riskLevel-风险等级")
    @Pattern(regexp = "^(createTime|riskScore|riskLevel)$", message = "排序字段无效")
    private String sortField;

    @Schema(description = "排序方式：asc-升序，desc-降序")
    @Pattern(regexp = "^(asc|desc)$", message = "排序方式无效")
    private String sortOrder;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    @Schema(description = "扩展参数")
    private Map<String, Object> extraParams;

    /**
     * 高级查询条件
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AdvancedFilter {
        @Schema(description = "字段名")
        private String field;

        @Schema(description = "操作符：eq-等于，ne-不等于，gt-大于，lt-小于，like-包含，in-包含于")
        private String operator;

        @Schema(description = "值")
        private Object value;
    }
}
