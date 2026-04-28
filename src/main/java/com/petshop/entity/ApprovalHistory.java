package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("approval_history")
@Schema(description = "审批历史记录")
public class ApprovalHistory {

    @TableId(type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Long id;

    @Schema(description = "审批流程ID")
    private Long workflowId;

    @Schema(description = "节点顺序")
    private Integer nodeOrder;

    @Schema(description = "节点名称")
    private String nodeName;

    @Schema(description = "操作人ID")
    private Long operatorId;

    @Schema(description = "操作人姓名")
    private String operatorName;

    @Schema(description = "操作类型（approve/reject/withdraw/transfer）")
    private String action;

    @Schema(description = "审批意见")
    private String comment;

    @Schema(description = "操作时间")
    private LocalDateTime operatedAt;
}
