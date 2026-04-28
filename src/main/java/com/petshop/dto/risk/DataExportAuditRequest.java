package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 数据导出审计请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据导出审计请求")
public class DataExportAuditRequest {

    @Schema(description = "审计记录 ID")
    private Long id;

    @Schema(description = "导出任务 ID")
    private Long exportTaskId;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    @Pattern(regexp = "^(user|merchant|admin)$", message = "用户类型无效")
    private String userType;

    @Schema(description = "导出数据类型：user-用户数据，order-订单数据，product-商品数据，finance-财务数据，other-其他")
    @Pattern(regexp = "^(user|order|product|finance|other)$", message = "导出数据类型无效")
    private String exportDataType;

    @Schema(description = "审核状态：pending-待审核，approved-已通过，rejected-已拒绝，exporting-导出中，completed-已完成")
    @Pattern(regexp = "^(pending|approved|rejected|exporting|completed)$", message = "审核状态无效")
    private String auditStatus;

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
     * 申请导出数据请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "申请导出数据请求")
    public static class ApplyRequest {
        @NotBlank(message = "导出数据类型不能为空")
        private String exportDataType;

        @NotBlank(message = "导出数据表不能为空")
        private String exportTables;

        private String exportFields;
        private String exportCondition;

        @NotBlank(message = "导出格式不能为空")
        @Pattern(regexp = "^(xlsx|csv|pdf|json)$", message = "导出格式无效")
        private String exportFormat;

        @Size(max = 500, message = "导出目的不能超过 500 字符")
        private String exportPurpose;

        private Long userId;
    }

    /**
     * 审核导出请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "审核导出请求")
    public static class AuditRequest {
        @NotNull(message = "审计记录 ID 不能为空")
        private Long id;

        @NotBlank(message = "审核状态不能为空")
        @Pattern(regexp = "^(approved|rejected)$", message = "审核状态无效")
        private String auditStatus;

        @NotNull(message = "审核人 ID 不能为空")
        private Long auditorId;

        @Size(max = 500, message = "审核说明不能超过 500 字符")
        private String auditNote;
    }

    /**
     * 批量审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量审核请求")
    public static class BatchAuditRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "审核状态不能为空")
        private String auditStatus;

        @NotNull(message = "审核人 ID 不能为空")
        private Long auditorId;

        private String auditNote;
    }
}
