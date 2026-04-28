package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 虚假资质 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "虚假资质信息")
public class FakeQualificationDTO {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "资质记录 ID")
    private Long qualificationId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "商家名称")
    private String merchantName;

    @Schema(description = "资质类型")
    private String qualificationType;

    @Schema(description = "资质名称")
    private String qualificationName;

    @Schema(description = "资质编号")
    private String qualificationNumber;

    @Schema(description = "造假类型：forged-伪造，expired-过期，altered-篡改，stolen-盗用，mismatch-信息不符")
    private String fakeType;

    @Schema(description = "风险等级：low-低风险，medium-中风险，high-高风险")
    private String riskLevel;

    @Schema(description = "证据描述")
    private String evidence;

    @Schema(description = "证据图片 URL 列表")
    private String evidenceImages;

    @Schema(description = "识别方式：manual-人工识别，auto-自动识别，report-举报")
    private String detectMethod;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，confirmed-已确认，rejected-已拒绝")
    private String processStatus;

    @Schema(description = "处理结果：none-无处理，warn-警告，ban-封禁，legal-法律追究")
    private String processResult;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 证据信息嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EvidenceInfo {
        @Schema(description = "证据类型")
        private String evidenceType;

        @Schema(description = "证据描述")
        private String description;

        @Schema(description = "证据 URL 或内容")
        private String content;

        @Schema(description = "证明力度：strong-强，medium-中等，weak-弱")
        private String strength;

        @Schema(description = "上传时间")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime uploadTime;
    }
}
