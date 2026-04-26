package com.petshop.dto.bi;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 告警行动记录 DTO
 */
@Data
@Schema(description = "告警行动记录")
public class BiAlertActionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "行动 ID")
    private Long id;

    @Schema(description = "告警日志 ID")
    private Long alertLogId;

    @Schema(description = "告警规则 ID")
    private Long alertRuleId;

    @Schema(description = "行动类型 (demote/restore/limit/suspend)")
    private String actionType;

    @Schema(description = "行动目标类型 (merchant/user/order)")
    private String targetType;

    @Schema(description = "行动目标 ID")
    private Long targetId;

    @Schema(description = "行动前状态")
    private String beforeStatus;

    @Schema(description = "行动后状态")
    private String afterStatus;

    @Schema(description = "行动参数")
    private String actionParams;

    @Schema(description = "行动原因")
    private String actionReason;

    @Schema(description = "执行人 ID")
    private Long executorId;

    @Schema(description = "执行人姓名")
    private String executorName;

    @Schema(description = "执行时间")
    private LocalDateTime executeTime;

    @Schema(description = "是否已确认")
    private Boolean isConfirmed;

    @Schema(description = "确认人 ID")
    private Long confirmerId;

    @Schema(description = "确认时间")
    private LocalDateTime confirmTime;

    @Schema(description = "是否已撤销")
    private Boolean isUndone;

    @Schema(description = "撤销人 ID")
    private Long undoerId;

    @Schema(description = "撤销时间")
    private LocalDateTime undoTime;

    @Schema(description = "撤销原因")
    private String undoReason;

    @Schema(description = "备注")
    private String remark;
}
