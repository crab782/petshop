package com.petshop.dto.workflow;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;

@Data
public class TaskCompleteRequest {
    @NotBlank(message = "任务ID不能为空")
    private String taskId;
    
    private String comment;
    private Map<String, Object> variables;
    private Boolean approved;
    
    public void setTaskId(String taskId) {
        this.taskId = taskId;
    }
    
    public String getTaskId() {
        return taskId;
    }
}
