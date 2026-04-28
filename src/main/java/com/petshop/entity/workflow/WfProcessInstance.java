package com.petshop.entity.workflow;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("wf_process_instance")
public class WfProcessInstance {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String processDefinitionId;
    private String processInstanceId;
    private String businessKey;
    private String businessType;
    private String title;
    private String status;
    private String initiator;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String endReason;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
    
    @TableField(fill = FieldFill.INSERT)
    private Long createBy;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private Long updateBy;
    
    @TableLogic
    private Boolean deleted;
}
