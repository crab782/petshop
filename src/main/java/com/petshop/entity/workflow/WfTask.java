package com.petshop.entity.workflow;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("wf_task")
public class WfTask {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String taskId;
    private String taskName;
    private String processInstanceId;
    private String processDefinitionId;
    private String assignee;
    private String owner;
    private String status;
    private String priority;
    private LocalDateTime dueDate;
    private LocalDateTime createTime;
    private LocalDateTime claimTime;
    private LocalDateTime endTime;
    private String parentTaskId;
    private String description;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;
    
    @TableField(fill = FieldFill.INSERT)
    private Long createBy;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private Long updateBy;
    
    @TableLogic
    private Boolean deleted;
}
