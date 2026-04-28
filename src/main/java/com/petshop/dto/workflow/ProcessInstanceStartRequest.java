package com.petshop.dto.workflow;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;

@Data
public class ProcessInstanceStartRequest {
    @NotBlank(message = "流程定义Key不能为空")
    private String processDefinitionKey;
    
    private String businessKey;
    private String businessType;
    private String title;
    private Map<String, Object> variables;
}
