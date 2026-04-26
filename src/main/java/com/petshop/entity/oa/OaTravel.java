package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.TravelType;
import com.petshop.enums.ApprovalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 出差申请实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_travel")
@Schema(description = "出差申请")
public class OaTravel {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 出差单号
     */
    @Schema(description = "出差单号")
    private String travelNo;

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
     * 出差类型
     */
    @Schema(description = "出差类型")
    private TravelType travelType;

    /**
     * 出差地点
     */
    @Schema(description = "出差地点")
    private String destination;

    /**
     * 出发时间
     */
    @Schema(description = "出发时间")
    private LocalDateTime departureTime;

    /**
     * 返回时间
     */
    @Schema(description = "返回时间")
    private LocalDateTime returnTime;

    /**
     * 出差天数
     */
    @Schema(description = "出差天数")
    private Integer days;

    /**
     * 出差事由
     */
    @Schema(description = "出差事由")
    private String reason;

    /**
     * 出差任务
     */
    @Schema(description = "出差任务")
    private String task;

    /**
     * 预计费用
     */
    @Schema(description = "预计费用")
    private BigDecimal estimatedBudget;

    /**
     * 交通工具
     */
    @Schema(description = "交通工具")
    private String transportation;

    /**
     * 同行人员 ID 列表（逗号分隔）
     */
    @Schema(description = "同行人员 ID 列表")
    private String companionIds;

    /**
     * 同行人员姓名列表（逗号分隔）
     */
    @Schema(description = "同行人员姓名列表")
    private String companionNames;

    /**
     * 附件 URL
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
     * 实际出发时间
     */
    @Schema(description = "实际出发时间")
    private LocalDateTime actualDepartureTime;

    /**
     * 实际返回时间
     */
    @Schema(description = "实际返回时间")
    private LocalDateTime actualReturnTime;

    /**
     * 实际费用
     */
    @Schema(description = "实际费用")
    private BigDecimal actualExpense;

    /**
     * 出差总结
     */
    @Schema(description = "出差总结")
    private String summary;

    /**
     * 报销状态（0-未报销，1-已报销）
     */
    @Schema(description = "报销状态")
    private Integer reimbursementStatus;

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
