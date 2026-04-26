package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ReimbursementType;
import com.petshop.enums.ApprovalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 报销申请实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_reimbursement")
@Schema(description = "报销申请")
public class OaReimbursement {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 报销单号
     */
    @Schema(description = "报销单号")
    private String reimbursementNo;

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
     * 报销类型
     */
    @Schema(description = "报销类型")
    private ReimbursementType reimbursementType;

    /**
     * 报销金额
     */
    @Schema(description = "报销金额")
    private BigDecimal amount;

    /**
     * 报销事由
     */
    @Schema(description = "报销事由")
    private String reason;

    /**
     * 报销说明
     */
    @Schema(description = "报销说明")
    private String description;

    /**
     * 发生日期
     */
    @Schema(description = "发生日期")
    private LocalDateTime occurrenceDate;

    /**
     * 票据张数
     */
    @Schema(description = "票据张数")
    private Integer receiptCount;

    /**
     * 票据 URL（多个票据用逗号分隔）
     */
    @Schema(description = "票据 URL")
    private String receiptUrls;

    /**
     * 收款账户名
     */
    @Schema(description = "收款账户名")
    private String accountName;

    /**
     * 收款账号
     */
    @Schema(description = "收款账号")
    private String accountNumber;

    /**
     * 开户行
     */
    @Schema(description = "开户行")
    private String bankName;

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
     * 当前审批节点 ID
     */
    @Schema(description = "当前审批节点 ID")
    private Integer currentNodeId;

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
     * 打款状态（0-未打款，1-已打款）
     */
    @Schema(description = "打款状态")
    private Integer paymentStatus;

    /**
     * 打款时间
     */
    @Schema(description = "打款时间")
    private LocalDateTime paymentTime;

    /**
     * 打款人 ID
     */
    @Schema(description = "打款人 ID")
    private Integer paymentUserId;

    /**
     * 打款人姓名
     */
    @Schema(description = "打款人姓名")
    private String paymentUserName;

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
