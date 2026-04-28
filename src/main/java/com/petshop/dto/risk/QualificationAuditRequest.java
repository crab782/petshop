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
 * 资质审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质审核请求")
public class QualificationAuditRequest {

    @Schema(description = "审核记录 ID")
    private Long id;

    @Schema(description = "资质记录 ID")
    private Long qualificationId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "审核操作：pass-通过，reject-拒绝，modify-修改")
    @Pattern(regexp = "^(pass|reject|modify)$", message = "审核操作无效")
    private String auditAction;

    @Schema(description = "审核人 ID")
    private Long auditorId;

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
     * 创建资质审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建资质审核请求")
    public static class CreateRequest {
        @NotNull(message = "资质记录 ID 不能为空")
        private Long qualificationId;

        @NotNull(message = "商家 ID 不能为空")
        private Long merchantId;

        @NotBlank(message = "审核前状态不能为空")
        private String beforeStatus;

        @NotBlank(message = "审核后状态不能为空")
        private String afterStatus;

        @NotBlank(message = "审核操作不能为空")
        private String auditAction;

        @NotNull(message = "审核人 ID 不能为空")
        private Long auditorId;

        @Size(max = 500, message = "审核说明不能超过 500 字符")
        private String auditNote;

        private String auditIp;
        private Long auditDuration;
    }

    /**
     * 更新资质审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新资质审核请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Size(max = 500, message = "审核说明不能超过 500 字符")
        private String auditNote;

        private String rejectReason;
    }

    /**
     * 查询资质审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "查询资质审核请求")
    public static class QueryRequest {
        private Long qualificationId;
        private Long merchantId;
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
}
