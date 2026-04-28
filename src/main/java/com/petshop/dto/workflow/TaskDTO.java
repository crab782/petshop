package com.petshop.dto.workflow;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TaskDTO {
    private Long id;
    private String taskId;
    private String taskName;
    private String processInstanceId;
    private String processDefinitionId;
    private String assignee;
    private String assigneeName;
    private String owner;
    private String status;
    private String priority;
    private LocalDateTime dueDate;
    private LocalDateTime createTime;
    private LocalDateTime claimTime;
    private LocalDateTime endTime;
    private String parentTaskId;
    private String description;
    private String processName;
    private String businessKey;
}
