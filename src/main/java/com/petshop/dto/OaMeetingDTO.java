package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 会议 DTO
 */
@Data
public class OaMeetingDTO {
    /**
     * 会议 ID
     */
    private Long id;

    /**
     * 商家 ID
     */
    private Long merchantId;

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
     * 组织者 ID
     */
    private Long organizerId;

    /**
     * 参会人员（JSON 数组）
     */
    private String attendees;

    /**
     * 参与者 ID 列表
     */
    private List<Long> participantIds;

    /**
     * 会议纪要
     */
    private String minutes;

    /**
     * 会议状态（scheduled, ongoing, completed, cancelled）
     */
    private String status;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
