package com.petshop.dto.workflow;

import lombok.Data;
import java.util.Map;

@Data
public class ProcessMonitorDTO {
    private String processInstanceId;
    private String processName;
    private String status;
    private String currentNode;
    private Map<String, Object> variables;
    private ProcessStatistics statistics;
    
    @Data
    public static class ProcessStatistics {
        private Long totalTasks;
        private Long completedTasks;
        private Long pendingTasks;
        private Long averageDuration;
        private Long estimatedRemainingTime;
    }
}
