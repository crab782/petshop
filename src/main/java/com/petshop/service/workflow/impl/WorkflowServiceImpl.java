package com.petshop.service.workflow.impl;

import com.petshop.service.workflow.WorkflowService;
import com.petshop.dto.workflow.*;
import com.petshop.dto.response.PageResult;
import java.util.List;
import org.springframework.stereotype.Service;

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
        // TODO
    }

    @Override
    public void activateProcessDefinition(String processDefinitionId) {
        // TODO
    }

    @Override
    public void deleteProcessDefinition(String processDefinitionId) {
        // TODO
    }

    @Override
    public String exportProcessDefinition(String processDefinitionId) {
        return null;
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
        // TODO
    }

    @Override
    public void activateProcessInstance(String processInstanceId) {
        // TODO
    }

    @Override
    public void terminateProcessInstance(String processInstanceId, String reason) {
        // TODO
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
        // TODO
    }

    @Override
    public void claimTask(String taskId, String userId) {
        // TODO
    }

    @Override
    public void transferTask(TaskTransferRequest request) {
        // TODO
    }

    @Override
    public void delegateTask(String taskId, String targetUserId) {
        // TODO
    }

    @Override
    public List<TaskCommentDTO> getTaskComments(String taskId) {
        return List.of();
    }

    @Override
    public void addTaskComment(String taskId, String userId, String message) {
        // TODO
    }

    @Override
    public ProcessMonitorDTO getProcessMonitor(String processInstanceId) {
        return null;
    }

}