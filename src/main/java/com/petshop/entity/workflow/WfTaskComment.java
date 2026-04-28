package com.petshop.entity.workflow;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("wf_task_comment")
public class WfTaskComment {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String taskId;
    private String processInstanceId;
    private String userId;
    private String message;
    private String type;
    private String fullMessage;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    @TableField(fill = FieldFill.INSERT)
    private Long createBy;
    
    @TableLogic
    private Boolean deleted;
}
