package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 审核日志 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "审核日志信息")
public class AuditLogDTO {

    @Schema(description = "日志 ID")
    private Long id;

    @Schema(description = "审核类型：content-内容审核，merchant-商家审核，review-评价审核，qualification-资质审核")
    private String auditType;

    @Schema(description = "审核对象 ID")
    private Long targetId;

    @Schema(description = "审核对象类型")
    private String targetType;

    @Schema(description = "审核前状态")
    private String beforeStatus;

    @Schema(description = "审核后状态")
    private String afterStatus;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核人名称")
    private String auditorName;

    @Schema(description = "审核操作：pass-通过，reject-拒绝，modify-修改，ignore-忽略")
    private String auditAction;

    @Schema(description = "审核说明")
    private String auditNote;

    @Schema(description = "审核 IP 地址")
    private String auditIp;

    @Schema(description = "审核耗时（毫秒）")
    private Long auditDuration;

    @Schema(description = "审核时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    /**
     * 审核详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuditDetail {
        @Schema(description = "审核内容摘要")
        private String contentSummary;

        @Schema(description = "审核规则命中情况")
        private String ruleHits;

        @Schema(description = "审核前后数据对比")
        private String dataComparison;

        @Schema(description = "审核备注")
        private String remarks;
    }

    /**
     * 审核统计嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuditStats {
        @Schema(description = "审核类型")
        private String auditType;

        @Schema(description = "总审核数")
        private Integer totalCount;

        @Schema(description = "通过数")
        private Integer passCount;

        @Schema(description = "拒绝数")
        private Integer rejectCount;

        @Schema(description = "通过率")
        private Double passRate;

        @Schema(description = "平均审核耗时（毫秒）")
        private Long avgDuration;
    }
}
