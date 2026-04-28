package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "客服质检请求DTO")
public class CustomerServiceQualityCheckRequest {

    @NotNull(message = "会话ID不能为空")
    @Schema(description = "会话ID", required = true)
    private Long sessionId;

    @NotNull(message = "质检评分不能为空")
    @Min(value = 1, message = "质检评分最小为1")
    @Max(value = 5, message = "质检评分最大为5")
    @Schema(description = "质检评分(1-5分)", required = true)
    private Integer qualityScore;

    @Schema(description = "质检评语")
    private String qualityComment;

    @Schema(description = "服务态度评分(1-5分)")
    @Min(value = 1, message = "服务态度评分最小为1")
    @Max(value = 5, message = "服务态度评分最大为5")
    private Integer attitudeScore;

    @Schema(description = "专业能力评分(1-5分)")
    @Min(value = 1, message = "专业能力评分最小为1")
    @Max(value = 5, message = "专业能力评分最大为5")
    private Integer professionalScore;

    @Schema(description = "响应速度评分(1-5分)")
    @Min(value = 1, message = "响应速度评分最小为1")
    @Max(value = 5, message = "响应速度评分最大为5")
    private Integer responseSpeedScore;

    @Schema(description = "解决问题评分(1-5分)")
    @Min(value = 1, message = "解决问题评分最小为1")
    @Max(value = 5, message = "解决问题评分最大为5")
    private Integer problemSolvingScore;

    @Schema(description = "是否违规")
    private Boolean violationFlag;

    @Schema(description = "违规类型")
    private String violationType;

    @Schema(description = "违规描述")
    private String violationDescription;

    @Schema(description = "改进建议")
    private String improvementSuggestion;

    @Schema(description = "是否需要培训")
    private Boolean needTraining;

    @Schema(description = "培训建议")
    private String trainingSuggestion;

    @Schema(description = "质检人ID")
    private Long qualityCheckerId;

    @Schema(description = "质检人姓名")
    private String qualityCheckerName;
}
