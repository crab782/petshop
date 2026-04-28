package com.petshop.service.workflow;

import com.petshop.dto.workflow.*;
import com.petshop.dto.response.PageResult;
import java.util.List;

public interface WorkflowService {
    
    ProcessDefinitionDTO deployProcess(ProcessDefinitionCreateRequest request);
    
    ProcessDefinitionDTO getProcessDefinition(String processDefinitionId);
    
    List<ProcessDefinitionDTO> listProcessDefinitions(String category);
    
    void suspendProcessDefinition(String processDefinitionId);
    
    void activateProcessDefinition(String processDefinitionId);
    
    void deleteProcessDefinition(String processDefinitionId);
    
    String exportProcessDefinition(String processDefinitionId);
    
    byte[] getProcessDiagram(String processInstanceId);
    
    ProcessInstanceDTO startProcess(ProcessInstanceStartRequest request);
    
    ProcessInstanceDTO getProcessInstance(String processInstanceId);
    
    PageResult<ProcessInstanceDTO> listProcessInstances(String status, int page, int size);
    
    void suspendProcessInstance(String processInstanceId);
    
    void activateProcessInstance(String processInstanceId);
    
    void terminateProcessInstance(String processInstanceId, String reason);
    
    TaskDTO getTask(String taskId);
    
    PageResult<TaskDTO> listMyTasks(String userId, String status, int page, int size);
    
    void completeTask(TaskCompleteRequest request, String userId);
    
    void claimTask(String taskId, String userId);
    
    void transferTask(TaskTransferRequest request);
    
    void delegateTask(String taskId, String targetUserId);
    
    List<TaskCommentDTO> getTaskComments(String taskId);
    
    void addTaskComment(String taskId, String userId, String message);
    
    ProcessMonitorDTO getProcessMonitor(String processInstanceId);
}
