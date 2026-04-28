package com.petshop.dto.workflow;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ProcessInstanceDTO {
    private Long id;
    private String processDefinitionId;
    private String processInstanceId;
    private String businessKey;
    private String businessType;
    private String title;
    private String status;
    private String initiator;
    private String initiatorName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String endReason;
    private LocalDateTime createTime;
    private String processName;
}
