package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.TaskPriority;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 任务实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_task")
@Schema(description = "任务")
public class OaTask {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 商家 ID
     */
    @Schema(description = "商家 ID")
    private Integer merchantId;

    /**
     * 任务标题
     */
    @Schema(description = "任务标题")
    private String title;

    /**
     * 任务描述
     */
    @Schema(description = "任务描述")
    private String description;

    /**
     * 任务类型（0-日常工作，1-临时任务，2-项目任务）
     */
    @Schema(description = "任务类型")
    private Integer type;

    /**
     * 优先级
     */
    @Schema(description = "优先级")
    private TaskPriority priority;

    /**
     * 任务状态
     */
    @Schema(description = "任务状态")
    private String status;

    /**
     * 创建人 ID（商家用户 ID）
     */
    @Schema(description = "创建人 ID")
    private Integer creatorId;

    /**
     * 创建人姓名
     */
    @Schema(description = "创建人姓名")
    private String creatorName;

    /**
     * 负责人 ID（商家用户 ID）
     */
    @Schema(description = "负责人 ID")
    private Integer ownerId;

    /**
     * 负责人姓名
     */
    @Schema(description = "负责人姓名")
    private String ownerName;

    /**
     * 被分配人 ID
     */
    @Schema(description = "被分配人 ID")
    private Long assigneeId;

    /**
     * 实际结束时间（任务完成时间）
     */
    @Schema(description = "实际结束时间")
    private LocalDateTime endTime;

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
     * 计划开始时间
     */
    @Schema(description = "计划开始时间")
    private LocalDateTime plannedStartTime;

    /**
     * 计划结束时间
     */
    @Schema(description = "计划结束时间")
    private LocalDateTime plannedEndTime;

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
     * 附件 URL
     */
    @Schema(description = "附件 URL")
    private String attachmentUrl;

    /**
     * 完成百分比
     */
    @Schema(description = "完成百分比")
    private Integer progress;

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
