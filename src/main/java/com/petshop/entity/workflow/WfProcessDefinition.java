package com.petshop.entity.workflow;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("wf_process_definition")
public class WfProcessDefinition {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String processKey;
    private String processName;
    private String category;
    private String description;
    private String bpmnXml;
    private String deploymentId;
    private Integer version;
    private Boolean suspended;
    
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
