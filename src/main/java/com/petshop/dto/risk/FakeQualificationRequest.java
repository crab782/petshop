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
 * 虚假资质请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "虚假资质请求")
public class FakeQualificationRequest {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "资质记录 ID")
    private Long qualificationId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "造假类型：forged-伪造，expired-过期，altered-篡改，stolen-盗用，mismatch-信息不符")
    @Pattern(regexp = "^(forged|expired|altered|stolen|mismatch)$", message = "造假类型无效")
    private String fakeType;

    @Schema(description = "风险等级：low-低风险，medium-中风险，high-高风险")
    @Pattern(regexp = "^(low|medium|high)$", message = "风险等级无效")
    private String riskLevel;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，confirmed-已确认，rejected-已拒绝")
    @Pattern(regexp = "^(pending|investigating|confirmed|rejected)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "处理结果：none-无处理，warn-警告，ban-封禁，legal-法律追究")
    @Pattern(regexp = "^(none|warn|ban|legal)$", message = "处理结果无效")
    private String processResult;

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
     * 创建虚假资质请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建虚假资质请求")
    public static class CreateRequest {
        @NotNull(message = "资质记录 ID 不能为空")
        private Long qualificationId;

        @NotNull(message = "商家 ID 不能为空")
        private Long merchantId;

        @NotBlank(message = "造假类型不能为空")
        private String fakeType;

        @NotBlank(message = "风险等级不能为空")
        private String riskLevel;

        @NotBlank(message = "证据描述不能为空")
        private String evidence;

        private String evidenceImages;
        private String detectMethod;
    }

    /**
     * 更新虚假资质请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新虚假资质请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|investigating|confirmed|rejected)$", message = "处理状态无效")
        private String processStatus;

        @Pattern(regexp = "^(none|warn|ban|legal)$", message = "处理结果无效")
        private String processResult;

        @Size(max = 1000, message = "处理说明不能超过 1000 字符")
        private String processNote;

        private Long processorId;
    }

    /**
     * 批量处理请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量处理请求")
    public static class BatchProcessRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "处理状态不能为空")
        private String processStatus;

        @NotBlank(message = "处理结果不能为空")
        private String processResult;

        @NotNull(message = "处理人 ID 不能为空")
        private Long processorId;

        private String processNote;
    }
}
