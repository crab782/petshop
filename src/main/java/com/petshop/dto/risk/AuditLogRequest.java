package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 审核日志请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "审核日志请求")
public class AuditLogRequest {

    @Schema(description = "日志 ID")
    private Long id;

    @Schema(description = "审核类型：content-内容审核，merchant-商家审核，review-评价审核，qualification-资质审核")
    @Pattern(regexp = "^(content|merchant|review|qualification)$", message = "审核类型无效")
    private String auditType;

    @Schema(description = "审核对象 ID")
    private Long targetId;

    @Schema(description = "审核对象类型")
    private String targetType;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核操作：pass-通过，reject-拒绝，modify-修改，ignore-忽略")
    @Pattern(regexp = "^(pass|reject|modify|ignore)$", message = "审核操作无效")
    private String auditAction;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建审核日志请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建审核日志请求")
    public static class CreateRequest {
        @NotBlank(message = "审核类型不能为空")
        private String auditType;

        @NotNull(message = "审核对象 ID 不能为空")
        private Long targetId;

        @NotBlank(message = "审核对象类型不能为空")
        private String targetType;

        private String beforeStatus;
        private String afterStatus;

        @NotNull(message = "审核人 ID 不能为空")
        private Long auditorId;

        @NotBlank(message = "审核操作不能为空")
        private String auditAction;

        @Size(max = 1000, message = "审核说明不能超过 1000 字符")
        private String auditNote;

        private String auditIp;
        private Long auditDuration;
    }

    /**
     * 查询审核日志请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "查询审核日志请求")
    public static class QueryRequest {
        private String auditType;
        private Long targetId;
        private String targetType;
        private Long auditorId;
        private String auditAction;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime startTime;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime endTime;

        @Min(value = 1, message = "页码最小为 1")
        private Integer pageNum = 1;

        @Min(value = 1, message = "每页数量最小为 1")
        @Max(value = 100, message = "每页数量最大为 100")
        private Integer pageSize = 10;
    }

    /**
     * 审核统计请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "审核统计请求")
    public static class StatisticsRequest {
        @NotBlank(message = "审核类型不能为空")
        private String auditType;

        @NotNull(message = "开始时间不能为空")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime startTime;

        @NotNull(message = "结束时间不能为空")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime endTime;

        private String groupBy; // auditor-按审核人，date-按日期，type-按类型
    }
}
