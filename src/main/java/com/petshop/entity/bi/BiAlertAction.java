package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * BI 告警行动记录实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("bi_alert_action")
@Schema(description = "BI 告警行动记录")
public class BiAlertAction implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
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

    @Schema(description = "行动参数 (JSON 格式)")
    private String actionParams;

    @Schema(description = "行动原因")
    private String actionReason;

    @Schema(description = "执行人 ID")
    private Long executorId;

    @Schema(description = "执行人姓名")
    private String executorName;

    @Schema(description = "执行时间")
    private LocalDateTime executeTime;

    @Schema(description = "执行人 ID (服务层使用)")
    private Long executedBy;

    @Schema(description = "执行时间 (服务层使用)")
    private LocalDateTime executedAt;

    @Schema(description = "状态 (EXECUTED/PENDING/FAILED)")
    private String status;

    @Schema(description = "行动结果 (SUCCESS/FAILED)")
    private String actionResult;

    @Schema(description = "是否已确认")
    private Boolean isConfirmed;

    @Schema(description = "确认人 ID")
    private Long confirmerId;

    @Schema(description = "确认时间")
    private LocalDateTime confirmTime;

    @Schema(description = "确认人 ID (服务层使用)")
    private Long confirmedBy;

    @Schema(description = "确认时间 (服务层使用)")
    private LocalDateTime confirmedAt;

    @Schema(description = "确认备注")
    private String confirmRemark;

    @Schema(description = "是否已撤销")
    private Boolean isUndone;

    @Schema(description = "撤销人 ID")
    private Long undoerId;

    @Schema(description = "撤销时间")
    private LocalDateTime undoTime;

    @Schema(description = "撤销原因")
    private String undoReason;

    @Schema(description = "撤销人 ID (服务层使用)")
    private Long undoneBy;

    @Schema(description = "撤销时间 (服务层使用)")
    private LocalDateTime undoneAt;

    @Schema(description = "降级比例")
    private BigDecimal demoteRate;

    @Schema(description = "操作数据 (JSON 格式)")
    private String actionData;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "创建时间 (服务层使用)")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间 (服务层使用)")
    private LocalDateTime updatedAt;

    @TableField(fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updateTime;

    @Version
    @Schema(description = "版本号")
    private Integer version;
}
