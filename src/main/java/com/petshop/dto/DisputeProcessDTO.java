package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 纠纷处理流程 DTO
 */
@Data
@Schema(description = "纠纷处理流程信息")
public class DisputeProcessDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "流程 ID")
    private Long id;

    @Schema(description = "纠纷 ID")
    private Long disputeId;

    @Schema(description = "处理步骤：1-用户提交，2-平台受理，3-商家响应，4-协商中，5-仲裁中，6-处理完成")
    private Integer processStep;

    @Schema(description = "步骤名称")
    private String stepName;

    @Schema(description = "处理动作：1-提交纠纷，2-受理纠纷，3-商家响应，4-协商方案，5-提交仲裁，6-仲裁裁决，7-执行完毕")
    private Integer processAction;

    @Schema(description = "动作描述")
    private String actionDescription;

    @Schema(description = "处理人 ID")
    private Long handlerId;

    @Schema(description = "处理人类型：1-用户，2-商家，3-平台客服，4-平台仲裁员")
    private Integer handlerType;

    @Schema(description = "处理意见")
    private String handleOpinion;

    @Schema(description = "附件图片（多张，逗号分隔）")
    private String attachmentImages;

    @Schema(description = "处理时间")
    private LocalDateTime handleTime;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
