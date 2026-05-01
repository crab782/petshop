package com.petshop.dto.workflow;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class TaskTransferRequest {
    @NotBlank(message = "任务ID不能为空")
    private String taskId;
    
    @NotBlank(message = "目标用户不能为空")
    private String targetUserId;
    
    private String reason;
    
    public void setTaskId(String taskId) {
        this.taskId = taskId;
    }
    
    public String getTaskId() {
        return taskId;
    }
}
