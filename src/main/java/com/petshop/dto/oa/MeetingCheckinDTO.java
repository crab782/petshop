package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

/**
 * 会议签到 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "会议签到 DTO")
public class MeetingCheckinDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "会议 ID")
    @NotNull(message = "会议 ID 不能为空")
    private Integer meetingId;

    @Schema(description = "参会人员 ID")
    @NotNull(message = "参会人员 ID 不能为空")
    private Integer attendeeId;

    @Schema(description = "参会人员姓名")
    private String attendeeName;

    @Schema(description = "参会人员部门")
    private String department;

    @Schema(description = "参会人员岗位")
    private String position;

    @Schema(description = "签到状态（0-未签到 1-已签到 2-请假 3-缺席 4-迟到 5-早退）")
    @Builder.Default
    private Integer status = 0;

    @Schema(description = "签到时间")
    private LocalDateTime checkinTime;

    @Schema(description = "签退时间")
    private LocalDateTime checkoutTime;

    @Schema(description = "签到 IP 地址")
    private String checkinIp;

    @Schema(description = "签到地点（用于位置校验）")
    private String checkinLocation;

    @Schema(description = "请假原因")
    private String leaveReason;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "是否迟到")
    private Boolean isLate;

    @Schema(description = "是否早退")
    private Boolean isEarlyLeave;

    @Schema(description = "迟到时长（分钟）")
    private Integer lateMinutes;

    @Schema(description = "早退时长（分钟）")
    private Integer earlyLeaveMinutes;

    @Schema(description = "会议主题")
    private String meetingTitle;

    @Schema(description = "会议开始时间")
    private LocalDateTime meetingStartTime;

    @Schema(description = "会议结束时间")
    private LocalDateTime meetingEndTime;

    @Schema(description = "应到时间")
    private LocalDateTime expectedCheckinTime;
}
