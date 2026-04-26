package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.OvertimeType;
import com.petshop.enums.ApprovalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 加班申请实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_overtime")
@Schema(description = "加班申请")
public class OaOvertime {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 加班单号
     */
    @Schema(description = "加班单号")
    private String overtimeNo;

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
     * 加班类型
     */
    @Schema(description = "加班类型")
    private OvertimeType overtimeType;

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
     * 加班时长（小时）
     */
    @Schema(description = "加班时长")
    private Double hours;

    /**
     * 加班原因
     */
    @Schema(description = "加班原因")
    private String reason;

    /**
     * 加班内容
     */
    @Schema(description = "加班内容")
    private String content;

    /**
     * 工作地点
     */
    @Schema(description = "工作地点")
    private String location;

    /**
     * 参与人数
     */
    @Schema(description = "参与人数")
    private Integer participantCount;

    /**
     * 参与人 ID 列表（逗号分隔）
     */
    @Schema(description = "参与人 ID 列表")
    private String participantIds;

    /**
     * 参与人姓名列表（逗号分隔）
     */
    @Schema(description = "参与人姓名列表")
    private String participantNames;

    /**
     * 补偿方式（0-调休，1-加班费）
     */
    @Schema(description = "补偿方式")
    private Integer compensationType;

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
     * 实际加班时长
     */
    @Schema(description = "实际加班时长")
    private Double actualHours;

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
