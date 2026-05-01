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

/**
 * 会议实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_meeting")
@Schema(description = "会议")
public class OaMeeting {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 商家 ID
     */
    @Schema(description = "商家 ID")
    private Long merchantId;

    /**
     * 会议主题
     */
    @Schema(description = "会议主题")
    private String title;

    /**
     * 会议内容
     */
    @Schema(description = "会议内容")
    private String content;

    /**
     * 会议地点
     */
    @Schema(description = "会议地点")
    private String location;

    /**
     * 会议室 ID
     */
    @Schema(description = "会议室 ID")
    private Long meetingRoomId;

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
     * 主持人 ID（商家用户 ID）
     */
    @Schema(description = "主持人 ID")
    private Long hostId;

    /**
     * 主持人姓名
     */
    @Schema(description = "主持人姓名")
    private String hostName;

    /**
     * 参会人员 ID 列表（逗号分隔）
     */
    @Schema(description = "参会人员 ID 列表")
    private String attendeeIds;

    /**
     * 参与者 ID 列表（逗号分隔）
     */
    @Schema(description = "参与者 ID 列表")
    private String participants;

    /**
     * 参会人员姓名列表（逗号分隔）
     */
    @Schema(description = "参会人员姓名列表")
    private String attendeeNames;

    /**
     * 会议纪要
     */
    @Schema(description = "会议纪要")
    private String meetingMinutes;

    /**
     * 会议纪要（别名）
     */
    @Schema(description = "会议纪要")
    private String minutes;

    /**
     * 附件 URL
     */
    @Schema(description = "附件 URL")
    private String attachmentUrl;

    /**
     * 会议状态（0-未开始，1-进行中，2-已结束，3-已取消）
     */
    @Schema(description = "会议状态")
    private String status;

    /**
     * 创建人 ID
     */
    @Schema(description = "创建人 ID")
    private Long creatorId;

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
