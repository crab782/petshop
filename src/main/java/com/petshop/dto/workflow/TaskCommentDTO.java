package com.petshop.dto.workflow;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TaskCommentDTO {
    private Long id;
    private String taskId;
    private String processInstanceId;
    private String userId;
    private String userName;
    private String message;
    private String type;
    private LocalDateTime createTime;
}
