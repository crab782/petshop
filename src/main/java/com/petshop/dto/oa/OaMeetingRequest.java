package com.petshop.dto.oa;

import lombok.Data;

/**
 * OA 会议请求 DTO
 */
@Data
public class OaMeetingRequest {
    private Integer id;
    private String title;
    private String content;
    private String roomId;
    private String startTime;
    private String endTime;
    private String participants;
    private String remark;
}
