package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺注销 DTO
 */
@Data
@Schema(description = "店铺注销信息")
public class ShopClosureDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "注销 ID")
    private Long id;

    @Schema(description = "店铺 ID")
    private Long shopId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "注销类型：1-主动注销，2-强制注销")
    private Integer closureType;

    @Schema(description = "注销原因：1-经营不善，2-合同到期，3-违规处罚，4-其他")
    private Integer closureReason;

    @Schema(description = "注销说明")
    private String closureDescription;

    @Schema(description = "注销申请时间")
    private LocalDateTime applyTime;

    @Schema(description = "注销状态：0-待审核，1-审核中，2-审核通过，3-审核驳回，4-已完成")
    private Integer closureStatus;

    @Schema(description = "待处理订单数")
    private Integer pendingOrders;

    @Schema(description = "待退款金额")
    private BigDecimal refundAmount;

    @Schema(description = "保证金金额")
    private BigDecimal depositAmount;

    @Schema(description = "应退保证金")
    private BigDecimal returnDeposit;

    @Schema(description = "扣除保证金")
    private BigDecimal deductDeposit;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核时间")
    private LocalDateTime auditTime;

    @Schema(description = "审核备注")
    private String auditRemark;

    @Schema(description = "注销完成时间")
    private LocalDateTime closureTime;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
