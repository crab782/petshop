package com.petshop.dto.oa;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * OA 会议 DTO
 */
@Data
public class OaMeetingDTO {
    private Integer id;
    private String title;
    private String content;
    private String roomId;
    private String roomName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String participants;
    private String status;
    private String remark;
    private LocalDateTime createdAt;
}
