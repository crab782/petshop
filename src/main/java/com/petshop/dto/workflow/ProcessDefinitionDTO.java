package com.petshop.dto.workflow;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ProcessDefinitionDTO {
    private Long id;
    private String processKey;
    private String processName;
    private String category;
    private String description;
    private String bpmnXml;
    private String deploymentId;
    private Integer version;
    private Boolean suspended;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private String createByName;
}
