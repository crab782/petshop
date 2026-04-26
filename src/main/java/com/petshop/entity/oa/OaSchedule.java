package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ScheduleType;
import com.petshop.enums.ScheduleStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 日程安排实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_schedule")
@Schema(description = "日程安排")
public class OaSchedule {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 日程编号
     */
    @Schema(description = "日程编号")
    private String scheduleNo;

    /**
     * 日程标题
     */
    @Schema(description = "日程标题")
    private String title;

    /**
     * 日程内容
     */
    @Schema(description = "日程内容")
    private String content;

    /**
     * 日程类型
     */
    @Schema(description = "日程类型")
    private ScheduleType scheduleType;

    /**
     * 创建人 ID
     */
    @Schema(description = "创建人 ID")
    private Integer creatorId;

    /**
     * 创建人姓名
     */
    @Schema(description = "创建人姓名")
    private String creatorName;

    /**
     * 负责人 ID
     */
    @Schema(description = "负责人 ID")
    private Integer ownerId;

    /**
     * 负责人姓名
     */
    @Schema(description = "负责人姓名")
    private String ownerName;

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
     * 地点
     */
    @Schema(description = "地点")
    private String location;

    /**
     * 日程状态
     */
    @Schema(description = "日程状态")
    private ScheduleStatus status;

    /**
     * 优先级（1-低，2-中，3-高）
     */
    @Schema(description = "优先级")
    private Integer priority;

    /**
     * 是否提醒（0-否，1-是）
     */
    @Schema(description = "是否提醒")
    private Integer needReminder;

    /**
     * 提醒时间（分钟）
     */
    @Schema(description = "提醒时间")
    private Integer reminderTime;

    /**
     * 提醒方式（0-站内信，1-短信，2-邮件，3-微信）
     */
    @Schema(description = "提醒方式")
    private Integer reminderType;

    /**
     * 是否重复（0-否，1-是）
     */
    @Schema(description = "是否重复")
    private Integer isRecurring;

    /**
     * 重复规则（每天/每周/每月/每年）
     */
    @Schema(description = "重复规则")
    private String recurringRule;

    /**
     * 重复结束日期
     */
    @Schema(description = "重复结束日期")
    private LocalDateTime recurringEndDate;

    /**
     * 完成时间
     */
    @Schema(description = "完成时间")
    private LocalDateTime completedTime;

    /**
     * 完成情况说明
     */
    @Schema(description = "完成情况说明")
    private String completionNote;

    /**
     * 附件 URL
     */
    @Schema(description = "附件 URL")
    private String attachmentUrls;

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
