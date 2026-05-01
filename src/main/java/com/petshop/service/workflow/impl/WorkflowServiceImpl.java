package com.petshop.service.workflow.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.response.PageResult;
import com.petshop.dto.workflow.*;
import com.petshop.entity.workflow.WfProcessDefinition;
import com.petshop.entity.workflow.WfProcessInstance;
import com.petshop.entity.workflow.WfTask;
import com.petshop.entity.workflow.WfTaskComment;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.WfProcessDefinitionMapper;
import com.petshop.mapper.WfProcessInstanceMapper;
import com.petshop.mapper.WfTaskCommentMapper;
import com.petshop.mapper.WfTaskMapper;
import com.petshop.service.workflow.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.activiti.bpmn.model.BpmnModel;
import org.activiti.engine.*;
import org.activiti.engine.history.HistoricProcessInstance;
import org.activiti.engine.history.HistoricTaskInstance;
import org.activiti.engine.impl.persistence.entity.ProcessDefinitionEntity;
import org.activiti.engine.repository.Deployment;
import org.activiti.engine.repository.ProcessDefinition;
import org.activiti.engine.runtime.ProcessInstance;
import org.activiti.engine.task.Comment;
import org.activiti.engine.task.Task;
import org.activiti.image.ProcessDiagramGenerator;
import org.activiti.image.impl.DefaultProcessDiagramGenerator;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkflowServiceImpl implements WorkflowService {

    private final RepositoryService repositoryService;
    private final RuntimeService runtimeService;
    private final TaskService taskService;
    private final HistoryService historyService;
    private final ManagementService managementService;
    private final WfProcessDefinitionMapper processDefinitionMapper;
    private final WfProcessInstanceMapper processInstanceMapper;
    private final WfTaskMapper taskMapper;
    private final WfTaskCommentMapper taskCommentMapper;

    @Override
    @Transactional
    public ProcessDefinitionDTO deployProcess(ProcessDefinitionCreateRequest request) {
        try {
            String deploymentName = request.getProcessName() + ".bpmn20.xml";
            Deployment deployment = repositoryService.createDeployment()
                    .name(request.getProcessName())
                    .addString(deploymentName, request.getBpmnXml())
                    .deploy();

            ProcessDefinition processDefinition = repositoryService.createProcessDefinitionQuery()
                    .deploymentId(deployment.getId())
                    .singleResult();

            WfProcessDefinition entity = new WfProcessDefinition();
            entity.setProcessKey(processDefinition.getKey());
            entity.setProcessName(processDefinition.getName());
            entity.setCategory(request.getCategory());
            entity.setDescription(request.getDescription());
            entity.setBpmnXml(request.getBpmnXml());
            entity.setDeploymentId(deployment.getId());
            entity.setVersion(processDefinition.getVersion());
            entity.setSuspended(false);
            entity.setCreateTime(LocalDateTime.now());
            entity.setUpdateTime(LocalDateTime.now());
            processDefinitionMapper.insert(entity);

            return convertToDTO(entity, processDefinition);
        } catch (Exception e) {
            log.error("部署流程失败", e);
            throw new BusinessException("部署流程失败: " + e.getMessage());
        }
    }

    @Override
    public ProcessDefinitionDTO getProcessDefinition(String processDefinitionId) {
        WfProcessDefinition entity = processDefinitionMapper.selectById(processDefinitionId);
        if (entity == null) {
            throw new BusinessException("流程定义不存在");
        }

        ProcessDefinition processDefinition = repositoryService.createProcessDefinitionQuery()
                .processDefinitionKey(entity.getProcessKey())
                .latestVersion()
                .singleResult();

        return convertToDTO(entity, processDefinition);
    }

    @Override
    public List<ProcessDefinitionDTO> listProcessDefinitions(String category) {
        LambdaQueryWrapper<WfProcessDefinition> wrapper = new LambdaQueryWrapper<>();
        if (category != null && !category.isEmpty()) {
            wrapper.eq(WfProcessDefinition::getCategory, category);
        }
        wrapper.orderByDesc(WfProcessDefinition::getCreateTime);

        List<WfProcessDefinition> entities = processDefinitionMapper.selectList(wrapper);

        return entities.stream()
                .map(entity -> {
                    ProcessDefinition pd = repositoryService.createProcessDefinitionQuery()
                            .processDefinitionKey(entity.getProcessKey())
                            .processDefinitionVersion(entity.getVersion())
                            .singleResult();
                    return convertToDTO(entity, pd);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void suspendProcessDefinition(String processDefinitionId) {
        WfProcessDefinition entity = processDefinitionMapper.selectById(processDefinitionId);
        if (entity == null) {
            throw new BusinessException("流程定义不存在");
        }

        repositoryService.suspendProcessDefinitionByKey(entity.getProcessKey());

        entity.setSuspended(true);
        entity.setUpdateTime(LocalDateTime.now());
        processDefinitionMapper.updateById(entity);
    }

    @Override
    @Transactional
    public void activateProcessDefinition(String processDefinitionId) {
        WfProcessDefinition entity = processDefinitionMapper.selectById(processDefinitionId);
        if (entity == null) {
            throw new BusinessException("流程定义不存在");
        }

        repositoryService.activateProcessDefinitionByKey(entity.getProcessKey());

        entity.setSuspended(false);
        entity.setUpdateTime(LocalDateTime.now());
        processDefinitionMapper.updateById(entity);
    }

    @Override
    @Transactional
    public void deleteProcessDefinition(String processDefinitionId) {
        WfProcessDefinition entity = processDefinitionMapper.selectById(processDefinitionId);
        if (entity == null) {
            throw new BusinessException("流程定义不存在");
        }

        repositoryService.deleteDeployment(entity.getDeploymentId(), true);
        processDefinitionMapper.deleteById(processDefinitionId);
    }

    @Override
    public String exportProcessDefinition(String processDefinitionId) {
        WfProcessDefinition entity = processDefinitionMapper.selectById(processDefinitionId);
        if (entity == null) {
            throw new BusinessException("流程定义不存在");
        }
        return entity.getBpmnXml();
    }

    @Override
    public byte[] getProcessDiagram(String processInstanceId) {
        ProcessInstance processInstance = runtimeService.createProcessInstanceQuery()
                .processInstanceId(processInstanceId)
                .singleResult();

        if (processInstance == null) {
            HistoricProcessInstance historicInstance = historyService.createHistoricProcessInstanceQuery()
                    .processInstanceId(processInstanceId)
                    .singleResult();
            if (historicInstance == null) {
                throw new BusinessException("流程实例不存在");
            }
        }

        String processDefinitionId = processInstance != null ? 
                processInstance.getProcessDefinitionId() : 
                historyService.createHistoricProcessInstanceQuery()
                        .processInstanceId(processInstanceId)
                        .singleResult()
                        .getProcessDefinitionId();

        BpmnModel bpmnModel = repositoryService.getBpmnModel(processDefinitionId);

        List<String> activeActivityIds = processInstance != null ?
                runtimeService.getActiveActivityIds(processInstanceId) :
                Collections.emptyList();

        ProcessDiagramGenerator diagramGenerator = new DefaultProcessDiagramGenerator();
        InputStream inputStream = diagramGenerator.generateDiagram(
                bpmnModel,
                activeActivityIds,
                Collections.emptyList(),
                "宋体",
                "宋体",
                "宋体"
        );

        try {
            return inputStream.readAllBytes();
        } catch (Exception e) {
            log.error("生成流程图失败", e);
            throw new BusinessException("生成流程图失败: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public ProcessInstanceDTO startProcess(ProcessInstanceStartRequest request) {
        try {
            Map<String, Object> variables = request.getVariables() != null ? 
                    request.getVariables() : new HashMap<>();
            
            if (request.getBusinessKey() != null) {
                variables.put("businessKey", request.getBusinessKey());
            }
            if (request.getBusinessType() != null) {
                variables.put("businessType", request.getBusinessType());
            }
            if (request.getTitle() != null) {
                variables.put("title", request.getTitle());
            }

            ProcessInstance processInstance = runtimeService.startProcessInstanceByKey(
                    request.getProcessDefinitionKey(),
                    request.getBusinessKey(),
                    variables
            );

            WfProcessInstance entity = new WfProcessInstance();
            entity.setProcessDefinitionId(processInstance.getProcessDefinitionId());
            entity.setProcessInstanceId(processInstance.getId());
            entity.setBusinessKey(request.getBusinessKey());
            entity.setBusinessType(request.getBusinessType());
            entity.setTitle(request.getTitle());
            entity.setStatus("RUNNING");
            entity.setStartTime(LocalDateTime.now());
            entity.setCreateTime(LocalDateTime.now());
            entity.setUpdateTime(LocalDateTime.now());
            processInstanceMapper.insert(entity);

            return convertToDTO(entity, processInstance);
        } catch (Exception e) {
            log.error("启动流程失败", e);
            throw new BusinessException("启动流程失败: " + e.getMessage());
        }
    }

    @Override
    public ProcessInstanceDTO getProcessInstance(String processInstanceId) {
        WfProcessInstance entity = processInstanceMapper.selectOne(
                new LambdaQueryWrapper<WfProcessInstance>()
                        .eq(WfProcessInstance::getProcessInstanceId, processInstanceId)
        );

        if (entity == null) {
            throw new BusinessException("流程实例不存在");
        }

        ProcessInstance processInstance = runtimeService.createProcessInstanceQuery()
                .processInstanceId(processInstanceId)
                .singleResult();

        return convertToDTO(entity, processInstance);
    }

    @Override
    public PageResult<ProcessInstanceDTO> listProcessInstances(String status, int page, int size) {
        LambdaQueryWrapper<WfProcessInstance> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(WfProcessInstance::getStatus, status);
        }
        wrapper.orderByDesc(WfProcessInstance::getCreateTime);

        Page<WfProcessInstance> pageResult = processInstanceMapper.selectPage(
                new Page<>(page, size),
                wrapper
        );

        List<ProcessInstanceDTO> dtos = pageResult.getRecords().stream()
                .map(entity -> {
                    ProcessInstance pi = runtimeService.createProcessInstanceQuery()
                            .processInstanceId(entity.getProcessInstanceId())
                            .singleResult();
                    return convertToDTO(entity, pi);
                })
                .collect(Collectors.toList());

        return PageResult.<ProcessInstanceDTO>builder()
                .list(dtos)
                .total(pageResult.getTotal())
                .pageNum(page)
                .pageSize(size)
                .pages((int) pageResult.getPages())
                .build();
    }

    @Override
    @Transactional
    public void suspendProcessInstance(String processInstanceId) {
        runtimeService.suspendProcessInstanceById(processInstanceId);

        WfProcessInstance entity = processInstanceMapper.selectOne(
                new LambdaQueryWrapper<WfProcessInstance>()
                        .eq(WfProcessInstance::getProcessInstanceId, processInstanceId)
        );

        if (entity != null) {
            entity.setStatus("SUSPENDED");
            entity.setUpdateTime(LocalDateTime.now());
            processInstanceMapper.updateById(entity);
        }
    }

    @Override
    @Transactional
    public void activateProcessInstance(String processInstanceId) {
        runtimeService.activateProcessInstanceById(processInstanceId);

        WfProcessInstance entity = processInstanceMapper.selectOne(
                new LambdaQueryWrapper<WfProcessInstance>()
                        .eq(WfProcessInstance::getProcessInstanceId, processInstanceId)
        );

        if (entity != null) {
            entity.setStatus("RUNNING");
            entity.setUpdateTime(LocalDateTime.now());
            processInstanceMapper.updateById(entity);
        }
    }

    @Override
    @Transactional
    public void terminateProcessInstance(String processInstanceId, String reason) {
        runtimeService.deleteProcessInstance(processInstanceId, reason);

        WfProcessInstance entity = processInstanceMapper.selectOne(
                new LambdaQueryWrapper<WfProcessInstance>()
                        .eq(WfProcessInstance::getProcessInstanceId, processInstanceId)
        );

        if (entity != null) {
            entity.setStatus("TERMINATED");
            entity.setEndTime(LocalDateTime.now());
            entity.setEndReason(reason);
            entity.setUpdateTime(LocalDateTime.now());
            processInstanceMapper.updateById(entity);
        }
    }

    @Override
    public TaskDTO getTask(String taskId) {
        Task task = taskService.createTaskQuery()
                .taskId(taskId)
                .singleResult();

        if (task == null) {
            throw new BusinessException("任务不存在");
        }

        return convertToTaskDTO(task);
    }

    @Override
    public PageResult<TaskDTO> listMyTasks(String userId, String status, int page, int size) {
        long total;
        List<Task> tasks;

        if ("completed".equals(status)) {
            List<HistoricTaskInstance> historicTasks = historyService.createHistoricTaskInstanceQuery()
                    .taskAssignee(userId)
                    .finished()
                    .orderByHistoricTaskInstanceEndTime()
                    .desc()
                    .listPage((page - 1) * size, size);

            total = historyService.createHistoricTaskInstanceQuery()
                    .taskAssignee(userId)
                    .finished()
                    .count();

            List<TaskDTO> dtos = historicTasks.stream()
                    .map(this::convertHistoricTaskToDTO)
                    .collect(Collectors.toList());

            return PageResult.<TaskDTO>builder()
                    .list(dtos)
                    .total(total)
                    .pageNum(page)
                    .pageSize(size)
                    .pages((int) ((total + size - 1) / size))
                    .build();
        } else {
            tasks = taskService.createTaskQuery()
                    .taskAssignee(userId)
                    .active()
                    .orderByTaskCreateTime()
                    .desc()
                    .listPage((page - 1) * size, size);

            total = taskService.createTaskQuery()
                    .taskAssignee(userId)
                    .active()
                    .count();

            List<TaskDTO> dtos = tasks.stream()
                    .map(this::convertToTaskDTO)
                    .collect(Collectors.toList());

            return PageResult.<TaskDTO>builder()
                    .list(dtos)
                    .total(total)
                    .pageNum(page)
                    .pageSize(size)
                    .pages((int) ((total + size - 1) / size))
                    .build();
        }
    }

    @Override
    @Transactional
    public void completeTask(TaskCompleteRequest request, String userId) {
        Task task = taskService.createTaskQuery()
                .taskId(request.getTaskId())
                .singleResult();

        if (task == null) {
            throw new BusinessException("任务不存在");
        }

        if (request.getComment() != null && !request.getComment().isEmpty()) {
            taskService.addComment(request.getTaskId(), task.getProcessInstanceId(), request.getComment());
        }

        Map<String, Object> variables = request.getVariables() != null ? 
                request.getVariables() : new HashMap<>();
        
        if (request.getApproved() != null) {
            variables.put("approved", request.getApproved());
        }

        taskService.complete(request.getTaskId(), variables);

        WfTask entity = taskMapper.selectOne(
                new LambdaQueryWrapper<WfTask>()
                        .eq(WfTask::getTaskId, request.getTaskId())
        );

        if (entity != null) {
            entity.setStatus("COMPLETED");
            entity.setEndTime(LocalDateTime.now());
            entity.setUpdateTime(LocalDateTime.now());
            taskMapper.updateById(entity);
        }
    }

    @Override
    @Transactional
    public void claimTask(String taskId, String userId) {
        taskService.claim(taskId, userId);

        WfTask entity = taskMapper.selectOne(
                new LambdaQueryWrapper<WfTask>()
                        .eq(WfTask::getTaskId, taskId)
        );

        if (entity != null) {
            entity.setAssignee(userId);
            entity.setClaimTime(LocalDateTime.now());
            entity.setUpdateTime(LocalDateTime.now());
            taskMapper.updateById(entity);
        }
    }

    @Override
    @Transactional
    public void transferTask(TaskTransferRequest request) {
        taskService.setAssignee(request.getTaskId(), request.getTargetUserId());

        if (request.getReason() != null && !request.getReason().isEmpty()) {
            Task task = taskService.createTaskQuery()
                    .taskId(request.getTaskId())
                    .singleResult();
            if (task != null) {
                taskService.addComment(request.getTaskId(), task.getProcessInstanceId(), 
                        "转办原因: " + request.getReason());
            }
        }

        WfTask entity = taskMapper.selectOne(
                new LambdaQueryWrapper<WfTask>()
                        .eq(WfTask::getTaskId, request.getTaskId())
        );

        if (entity != null) {
            entity.setAssignee(request.getTargetUserId());
            entity.setUpdateTime(LocalDateTime.now());
            taskMapper.updateById(entity);
        }
    }

    @Override
    @Transactional
    public void delegateTask(String taskId, String targetUserId) {
        taskService.delegateTask(taskId, targetUserId);

        WfTask entity = taskMapper.selectOne(
                new LambdaQueryWrapper<WfTask>()
                        .eq(WfTask::getTaskId, taskId)
        );

        if (entity != null) {
            entity.setOwner(entity.getAssignee());
            entity.setAssignee(targetUserId);
            entity.setUpdateTime(LocalDateTime.now());
            taskMapper.updateById(entity);
        }
    }

    @Override
    public List<TaskCommentDTO> getTaskComments(String taskId) {
        Task task = taskService.createTaskQuery()
                .taskId(taskId)
                .singleResult();

        if (task == null) {
            throw new BusinessException("任务不存在");
        }

        List<Comment> comments = taskService.getTaskComments(taskId);

        return comments.stream()
                .map(this::convertToCommentDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void addTaskComment(String taskId, String userId, String message) {
        Task task = taskService.createTaskQuery()
                .taskId(taskId)
                .singleResult();

        if (task == null) {
            throw new BusinessException("任务不存在");
        }

        taskService.addComment(taskId, task.getProcessInstanceId(), message);

        WfTaskComment comment = new WfTaskComment();
        comment.setTaskId(taskId);
        comment.setProcessInstanceId(task.getProcessInstanceId());
        comment.setUserId(userId);
        comment.setMessage(message);
        comment.setType("comment");
        comment.setCreateTime(LocalDateTime.now());
        taskCommentMapper.insert(comment);
    }

    @Override
    public ProcessMonitorDTO getProcessMonitor(String processInstanceId) {
        ProcessInstance processInstance = runtimeService.createProcessInstanceQuery()
                .processInstanceId(processInstanceId)
                .singleResult();

        if (processInstance == null) {
            HistoricProcessInstance historicInstance = historyService.createHistoricProcessInstanceQuery()
                    .processInstanceId(processInstanceId)
                    .singleResult();
            if (historicInstance == null) {
                throw new BusinessException("流程实例不存在");
            }
        }

        ProcessMonitorDTO monitor = new ProcessMonitorDTO();
        monitor.setProcessInstanceId(processInstanceId);

        if (processInstance != null) {
            monitor.setProcessName(processInstance.getName());
            monitor.setStatus("RUNNING");
            monitor.setCurrentNode(getCurrentNode(processInstance));
            monitor.setVariables(runtimeService.getVariables(processInstanceId));
        } else {
            HistoricProcessInstance historicInstance = historyService.createHistoricProcessInstanceQuery()
                    .processInstanceId(processInstanceId)
                    .singleResult();
            monitor.setProcessName(historicInstance.getName());
            monitor.setStatus("COMPLETED");
        }

        ProcessMonitorDTO.ProcessStatistics statistics = new ProcessMonitorDTO.ProcessStatistics();
        statistics.setTotalTasks(historyService.createHistoricTaskInstanceQuery()
                .processInstanceId(processInstanceId)
                .count());
        statistics.setCompletedTasks(historyService.createHistoricTaskInstanceQuery()
                .processInstanceId(processInstanceId)
                .finished()
                .count());
        statistics.setPendingTasks(statistics.getTotalTasks() - statistics.getCompletedTasks());

        List<HistoricTaskInstance> tasks = historyService.createHistoricTaskInstanceQuery()
                .processInstanceId(processInstanceId)
                .finished()
                .list();

        if (!tasks.isEmpty()) {
            long totalDuration = tasks.stream()
                    .mapToLong(t -> t.getDurationInMillis() != null ? t.getDurationInMillis() : 0)
                    .sum();
            statistics.setAverageDuration(totalDuration / tasks.size());
        }

        monitor.setStatistics(statistics);

        return monitor;
    }

    private String getCurrentNode(ProcessInstance processInstance) {
        List<String> activeActivityIds = runtimeService.getActiveActivityIds(processInstance.getId());
        return activeActivityIds.isEmpty() ? "" : String.join(", ", activeActivityIds);
    }

    private ProcessDefinitionDTO convertToDTO(WfProcessDefinition entity, ProcessDefinition pd) {
        ProcessDefinitionDTO dto = new ProcessDefinitionDTO();
        BeanUtils.copyProperties(entity, dto);
        if (pd != null) {
            dto.setProcessName(pd.getName());
        }
        return dto;
    }

    private ProcessInstanceDTO convertToDTO(WfProcessInstance entity, ProcessInstance pi) {
        ProcessInstanceDTO dto = new ProcessInstanceDTO();
        BeanUtils.copyProperties(entity, dto);
        if (pi != null) {
            dto.setProcessName(pi.getName());
        }
        return dto;
    }

    private TaskDTO convertToTaskDTO(Task task) {
        TaskDTO dto = new TaskDTO();
        dto.setTaskId(task.getId());
        dto.setTaskName(task.getName());
        dto.setProcessInstanceId(task.getProcessInstanceId());
        dto.setProcessDefinitionId(task.getProcessDefinitionId());
        dto.setAssignee(task.getAssignee());
        dto.setOwner(task.getOwner());
        dto.setStatus("PENDING");
        dto.setPriority(String.valueOf(task.getPriority()));
        dto.setDueDate(task.getDueDate() != null ? 
                LocalDateTime.ofInstant(task.getDueDate().toInstant(), ZoneId.systemDefault()) : null);
        dto.setCreateTime(task.getCreateTime() != null ? 
                LocalDateTime.ofInstant(task.getCreateTime().toInstant(), ZoneId.systemDefault()) : null);
        dto.setClaimTime(task.getClaimTime() != null ? 
                LocalDateTime.ofInstant(task.getClaimTime().toInstant(), ZoneId.systemDefault()) : null);
        dto.setParentTaskId(task.getParentTaskId());
        dto.setDescription(task.getDescription());

        ProcessInstance pi = runtimeService.createProcessInstanceQuery()
                .processInstanceId(task.getProcessInstanceId())
                .singleResult();
        if (pi != null) {
            dto.setProcessName(pi.getName());
            dto.setBusinessKey(pi.getBusinessKey());
        }

        return dto;
    }

    private TaskDTO convertHistoricTaskToDTO(HistoricTaskInstance task) {
        TaskDTO dto = new TaskDTO();
        dto.setTaskId(task.getId());
        dto.setTaskName(task.getName());
        dto.setProcessInstanceId(task.getProcessInstanceId());
        dto.setProcessDefinitionId(task.getProcessDefinitionId());
        dto.setAssignee(task.getAssignee());
        dto.setOwner(task.getOwner());
        dto.setStatus("COMPLETED");
        dto.setPriority(String.valueOf(task.getPriority()));
        dto.setDueDate(task.getDueDate() != null ? 
                LocalDateTime.ofInstant(task.getDueDate().toInstant(), ZoneId.systemDefault()) : null);
        dto.setCreateTime(task.getCreateTime() != null ? 
                LocalDateTime.ofInstant(task.getCreateTime().toInstant(), ZoneId.systemDefault()) : null);
        dto.setEndTime(task.getEndTime() != null ? 
                LocalDateTime.ofInstant(task.getEndTime().toInstant(), ZoneId.systemDefault()) : null);
        dto.setDescription(task.getDescription());

        return dto;
    }

    private TaskCommentDTO convertToCommentDTO(Comment comment) {
        TaskCommentDTO dto = new TaskCommentDTO();
        dto.setId(Long.parseLong(comment.getId()));
        dto.setTaskId(comment.getTaskId());
        dto.setProcessInstanceId(comment.getProcessInstanceId());
        dto.setUserId(comment.getUserId());
        dto.setMessage(comment.getFullMessage());
        dto.setType(comment.getType());
        dto.setCreateTime(comment.getTime() != null ? 
                LocalDateTime.ofInstant(comment.getTime().toInstant(), ZoneId.systemDefault()) : null);
        return dto;
    }
}
