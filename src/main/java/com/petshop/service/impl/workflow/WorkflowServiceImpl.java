package com.petshop.service.impl.workflow;

import com.petshop.service.impl.workflow.WorkflowServiceImpl;


import com.petshop.dto.workflow.TaskCommentDTO;


import com.petshop.service.workflow.WorkflowService;
import com.petshop.dto.workflow.ProcessDefinitionCreateRequest;
import com.petshop.dto.workflow.ProcessDefinitionDTO;
import com.petshop.dto.workflow.ProcessInstanceStartRequest;
import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.dto.workflow.TaskDTO;
import com.petshop.dto.workflow.TaskCompleteRequest;
import com.petshop.dto.workflow.TaskTransferRequest;
import com.petshop.dto.workflow.ProcessMonitorDTO;
import com.petshop.dto.response.PageResult;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WorkflowServiceImpl implements WorkflowService {

    @Override
    public ProcessDefinitionDTO deployProcess(ProcessDefinitionCreateRequest request) {
        return null;
    }

    @Override
    public ProcessDefinitionDTO getProcessDefinition(String processDefinitionId) {
        return null;
    }

    @Override
    public List<ProcessDefinitionDTO> listProcessDefinitions(String category) {
        return List.of();
    }

    @Override
    public void suspendProcessDefinition(String processDefinitionId) {
        // TODO: implement
    }

    @Override
    public void activateProcessDefinition(String processDefinitionId) {
        // TODO: implement
    }

    @Override
    public void deleteProcessDefinition(String processDefinitionId) {
        // TODO: implement
    }

    @Override
    public String exportProcessDefinition(String processDefinitionId) {
        return "";
    }

    @Override
    public byte[] getProcessDiagram(String processInstanceId) {
        return null;
    }

    @Override
    public ProcessInstanceDTO startProcess(ProcessInstanceStartRequest request) {
        return null;
    }

    @Override
    public ProcessInstanceDTO getProcessInstance(String processInstanceId) {
        return null;
    }

    @Override
    public PageResult<ProcessInstanceDTO> listProcessInstances(String status, int page, int size) {
        return null;
    }

    @Override
    public void suspendProcessInstance(String processInstanceId) {
        // TODO: implement
    }

    @Override
    public void activateProcessInstance(String processInstanceId) {
        // TODO: implement
    }

    @Override
    public void terminateProcessInstance(String processInstanceId, String reason) {
        // TODO: implement
    }

    @Override
    public TaskDTO getTask(String taskId) {
        return null;
    }

    @Override
    public PageResult<TaskDTO> listMyTasks(String userId, String status, int page, int size) {
        return null;
    }

    @Override
    public void completeTask(TaskCompleteRequest request, String userId) {
        // TODO: implement
    }

    @Override
    public void claimTask(String taskId, String userId) {
        // TODO: implement
    }

    @Override
    public void transferTask(TaskTransferRequest request) {
        // TODO: implement
    }

    @Override
    public void delegateTask(String taskId, String targetUserId) {
        // TODO: implement
    }

    @Override
    public List<TaskCommentDTO> getTaskComments(String taskId) {
        return List.of();
    }

    @Override
    public void addTaskComment(String taskId, String userId, String message) {
        // TODO: implement
    }

    @Override
    public ProcessMonitorDTO getProcessMonitor(String processInstanceId) {
        return null;
    }
}
