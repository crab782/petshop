package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 服务纠纷 DTO
 */
@Data
@Schema(description = "服务纠纷信息")
public class ServiceDisputeDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "纠纷 ID")
    private Long id;

    @Schema(description = "预约 ID")
    private Long appointmentId;

    @Schema(description = "订单 ID")
    private Long orderId;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "服务 ID")
    private Long serviceId;

    @Schema(description = "纠纷类型：1-服务质量，2-服务时间，3-服务价格，4-服务态度，5-其他")
    private Integer disputeType;

    @Schema(description = "纠纷标题")
    private String disputeTitle;

    @Schema(description = "纠纷描述")
    private String disputeDescription;

    @Schema(description = "纠纷图片（多张，逗号分隔）")
    private String disputeImages;

    @Schema(description = "索赔金额")
    private BigDecimal claimAmount;

    @Schema(description = "纠纷状态：0-待处理，1-处理中，2-已协商，3-已仲裁，4-已完成，5-已取消")
    private Integer disputeStatus;

    @Schema(description = "处理结果：1-协商成功，2-仲裁成功，3-仲裁失败，4-撤回纠纷")
    private Integer resolutionResult;

    @Schema(description = "处理说明")
    private String resolutionDescription;

    @Schema(description = "退款金额")
    private BigDecimal refundAmount;

    @Schema(description = "赔偿金额")
    private BigDecimal compensationAmount;

    @Schema(description = "处理人 ID（平台管理员）")
    private Long handlerId;

    @Schema(description = "处理时间")
    private LocalDateTime handleTime;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
