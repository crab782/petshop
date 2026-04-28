package com.petshop.dto.workflow;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class ProcessDefinitionCreateRequest {
    @NotBlank(message = "流程标识不能为空")
    private String processKey;
    
    @NotBlank(message = "流程名称不能为空")
    private String processName;
    
    private String category;
    private String description;
    
    @NotBlank(message = "BPMN XML不能为空")
    private String bpmnXml;
}
