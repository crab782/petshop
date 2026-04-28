package com.petshop.dto.oa;

import lombok.Data;

/**
 * OA 任务请求 DTO
 */
@Data
public class OaTaskRequest {
    private Integer id;
    private String title;
    private String content;
    private Integer assigneeId;
    private String priority;
    private String dueDate;
    private String remark;
}
