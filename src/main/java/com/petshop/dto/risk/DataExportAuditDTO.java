package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 数据导出审计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据导出审计信息")
public class DataExportAuditDTO {

    @Schema(description = "审计记录 ID")
    private Long id;

    @Schema(description = "导出任务 ID")
    private Long exportTaskId;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户名称")
    private String username;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    private String userType;

    @Schema(description = "导出数据类型：user-用户数据，order-订单数据，product-商品数据，finance-财务数据，other-其他")
    private String exportDataType;

    @Schema(description = "导出数据表")
    private String exportTables;

    @Schema(description = "导出字段列表")
    private String exportFields;

    @Schema(description = "导出条件")
    private String exportCondition;

    @Schema(description = "导出数据条数")
    private Integer exportCount;

    @Schema(description = "导出文件格式：xlsx-Excel，csv-CSV，pdf-PDF，json-JSON")
    private String exportFormat;

    @Schema(description = "导出文件大小（字节）")
    private Long exportFileSize;

    @Schema(description = "导出文件 URL")
    private String exportFileUrl;

    @Schema(description = "审核状态：pending-待审核，approved-已通过，rejected-已拒绝，exporting-导出中，completed-已完成")
    private String auditStatus;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核人名称")
    private String auditorName;

    @Schema(description = "审核时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    @Schema(description = "审核说明")
    private String auditNote;

    @Schema(description = "导出 IP 地址")
    private String exportIp;

    @Schema(description = "导出时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime exportTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    /**
     * 导出详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ExportDetail {
        @Schema(description = "导出目的")
        private String exportPurpose;

        @Schema(description = "数据敏感度：low-低，medium-中，high-高")
        private String dataSensitivity;

        @Schema(description = "是否包含敏感信息")
        private Boolean containsSensitiveData;

        @Schema(description = "导出备注")
        private String remarks;
    }
}
