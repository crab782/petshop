package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 资质记录请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质记录请求")
public class QualificationRecordRequest {

    @Schema(description = "资质记录 ID")
    private Long id;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "资质类型：businessLicense-营业执照，foodLicense-食品经营许可证，animalLicense-动物防疫合格证，other-其他")
    @Pattern(regexp = "^(businessLicense|foodLicense|animalLicense|other)$", message = "资质类型无效")
    private String qualificationType;

    @Schema(description = "审核状态：pending-待审核，approved-已通过，rejected-已拒绝，expired-已过期")
    @Pattern(regexp = "^(pending|approved|rejected|expired)$", message = "审核状态无效")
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
     * 创建资质记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建资质记录请求")
    public static class CreateRequest {
        @NotNull(message = "商家 ID 不能为空")
        private Long merchantId;

        @NotBlank(message = "资质类型不能为空")
        private String qualificationType;

        @NotBlank(message = "资质名称不能为空")
        private String qualificationName;

        @NotBlank(message = "资质编号不能为空")
        private String qualificationNumber;

        @NotBlank(message = "资质图片不能为空")
        private String qualificationImages;

        @NotBlank(message = "发证机关不能为空")
        private String issuingAuthority;

        @NotNull(message = "发证日期不能为空")
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate issueDate;

        @NotNull(message = "有效期不能为空")
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate expiryDate;
    }

    /**
     * 更新资质记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新资质记录请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        private String qualificationName;
        private String qualificationNumber;
        private String qualificationImages;
        private String issuingAuthority;

        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate issueDate;

        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate expiryDate;

        private Boolean expiryReminder;
    }

    /**
     * 审核资质请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "审核资质请求")
    public static class AuditRequest {
        @NotNull(message = "ID 不能为空")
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
