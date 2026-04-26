package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.LeaveType;
import com.petshop.enums.ApprovalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 请假申请实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_leave")
@Schema(description = "请假申请")
public class OaLeave {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 请假单号
     */
    @Schema(description = "请假单号")
    private String leaveNo;

    /**
     * 申请人 ID（商家用户 ID）
     */
    @Schema(description = "申请人 ID")
    private Integer applicantId;

    /**
     * 申请人姓名
     */
    @Schema(description = "申请人姓名")
    private String applicantName;

    /**
     * 申请人部门
     */
    @Schema(description = "申请人部门")
    private String department;

    /**
     * 申请人职位
     */
    @Schema(description = "申请人职位")
    private String position;

    /**
     * 请假类型
     */
    @Schema(description = "请假类型")
    private LeaveType leaveType;

    /**
     * 开始时间
     */
    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    /**
     * 请假天数
     */
    @Schema(description = "请假天数")
    private Double days;

    /**
     * 请假原因
     */
    @Schema(description = "请假原因")
    private String reason;

    /**
     * 交接人 ID
     */
    @Schema(description = "交接人 ID")
    private Integer handoverUserId;

    /**
     * 交接人姓名
     */
    @Schema(description = "交接人姓名")
    private String handoverUserName;

    /**
     * 交接事项
     */
    @Schema(description = "交接事项")
    private String handoverItems;

    /**
     * 附件 URL（多个附件用逗号分隔）
     */
    @Schema(description = "附件 URL")
    private String attachmentUrls;

    /**
     * 审批状态
     */
    @Schema(description = "审批状态")
    private ApprovalStatus status;

    /**
     * 审批人 ID
     */
    @Schema(description = "审批人 ID")
    private Integer approverId;

    /**
     * 审批人姓名
     */
    @Schema(description = "审批人姓名")
    private String approverName;

    /**
     * 审批意见
     */
    @Schema(description = "审批意见")
    private String approvalOpinion;

    /**
     * 审批时间
     */
    @Schema(description = "审批时间")
    private LocalDateTime approvalTime;

    /**
     * 销假时间
     */
    @Schema(description = "销假时间")
    private LocalDateTime cancelTime;

    /**
     * 销假原因
     */
    @Schema(description = "销假原因")
    private String cancelReason;

    /**
     * 实际开始时间
     */
    @Schema(description = "实际开始时间")
    private LocalDateTime actualStartTime;

    /**
     * 实际结束时间
     */
    @Schema(description = "实际结束时间")
    private LocalDateTime actualEndTime;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
