package com.petshop.dto.oa;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * OA 任务 DTO
 */
@Data
public class OaTaskDTO {
    private Integer id;
    private String title;
    private String content;
    private Integer assigneeId;
    private String assigneeName;
    private String priority;
    private String status;
    private LocalDateTime dueDate;
    private String remark;
    private LocalDateTime createdAt;
}
