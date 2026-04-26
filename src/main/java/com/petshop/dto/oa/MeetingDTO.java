package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 会议 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "会议 DTO")
public class MeetingDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "会议主题")
    private String title;

    @Schema(description = "会议内容")
    private String content;

    @Schema(description = "会议地点")
    private String location;

    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    @Schema(description = "主持人 ID")
    private Integer hostId;

    @Schema(description = "主持人姓名")
    private String hostName;

    @Schema(description = "参会人员 ID 列表")
    private List<Integer> attendeeIds;

    @Schema(description = "参会人员姓名列表")
    private List<String> attendeeNames;

    @Schema(description = "会议纪要")
    private String meetingMinutes;

    @Schema(description = "附件 URL")
    private String attachmentUrl;

    @Schema(description = "会议状态")
    private Integer status;

    @Schema(description = "创建人 ID")
    private Integer creatorId;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "是否已参加")
    private Boolean hasAttended;
}
