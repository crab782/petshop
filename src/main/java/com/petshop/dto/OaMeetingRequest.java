package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 会议请求 DTO
 */
@Data
public class OaMeetingRequest {
    /**
     * 会议主题
     */
    private String title;

    /**
     * 会议内容
     */
    private String content;

    /**
     * 会议地点
     */
    private String location;

    /**
     * 开始时间
     */
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    private LocalDateTime endTime;

    /**
     * 参会人员 ID 列表
     */
    private List<Long> attendeeIds;

    /**
     * 会议纪要
     */
    private String minutes;

    /**
     * 会议室 ID
     */
    private Integer meetingRoomId;

    /**
     * 参会人员 ID 列表
     */
    private List<Integer> participantIds;

    /**
     * 会议状态
     */
    private String status;
}
