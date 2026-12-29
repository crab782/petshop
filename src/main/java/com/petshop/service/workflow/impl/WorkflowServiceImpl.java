package com.petshop.service.workflow.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class WorkflowServiceImpl implements WorkflowService {

    /** 1x1 透明 PNG，用于流程图占位输出 */
    private static final byte[] MINIMAL_PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==");

    @Autowired
    private WfProcessDefinitionMapper definitionMapper;

    @Autowired
    private WfProcessInstanceMapper instanceMapper;

    @Autowired
    private WfTaskMapper taskMapper;

    @Autowired
    private WfTaskCommentMapper commentMapper;

    @Override
    @Transactional
    public ProcessDefinitionDTO deployProcess(ProcessDefinitionCreateRequest request) {
        if (request == null || request.getProcessKey() == null || request.getProcessKey().isBlank()) {
            throw new BusinessException("流程标识不能为空");
        }
        if (request.getProcessName() == null || request.getProcessName().isBlank()) {
            throw new BusinessException("流程名称不能为空");
        }
        if (request.getBpmnXml() == null || request.getBpmnXml().isBlank()) {
            throw new BusinessException("BPMN XML不能为空");
        }
        Integer maxVersion = definitionMapper.selectList(
                        new LambdaQueryWrapper<WfProcessDefinition>()
                                .eq(WfProcessDefinition::getProcessKey, request.getProcessKey())
                                .ne(WfProcessDefinition::getDeleted, true))
                .stream()
                .map(WfProcessDefinition::getVersion)
                .filter(v -> v != null)
                .max(Integer::compareTo)
                .orElse(0);
        LocalDateTime now = LocalDateTime.now();
        WfProcessDefinition definition = new WfProcessDefinition();
        definition.setProcessKey(request.getProcessKey());
        definition.setProcessName(request.getProcessName());
        definition.setCategory(request.getCategory());
        definition.setDescription(request.getDescription());
        definition.setBpmnXml(request.getBpmnXml());
        definition.setDeploymentId("deploy-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        definition.setVersion(maxVersion + 1);
        definition.setSuspended(false);
        definition.setCreateTime(now);
        definition.setUpdateTime(now);
        definition.setDeleted(false);
        definitionMapper.insert(definition);
        return toDefinitionDTO(definition);
    }

    @Override
    public ProcessDefinitionDTO getProcessDefinition(String processDefinitionId) {
        WfProcessDefinition definition = findDefinition(processDefinitionId);
        return definition == null ? null : toDefinitionDTO(definition);
    }

    @Override
    public List<ProcessDefinitionDTO> listProcessDefinitions(String category) {
        LambdaQueryWrapper<WfProcessDefinition> query = new LambdaQueryWrapper<WfProcessDefinition>()
                .ne(WfProcessDefinition::getDeleted, true)
                .orderByDesc(WfProcessDefinition::getCreateTime)
                .orderByDesc(WfProcessDefinition::getId);
        if (category != null && !category.isBlank()) {
            query.eq(WfProcessDefinition::getCategory, category);
        }
        return definitionMapper.selectList(query).stream()
                .map(this::toDefinitionDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void suspendProcessDefinition(String processDefinitionId) {
        WfProcessDefinition definition = requireDefinition(processDefinitionId);
        definition.setSuspended(true);
        definition.setUpdateTime(LocalDateTime.now());
        definitionMapper.updateById(definition);
    }

    @Override
    @Transactional
    public void activateProcessDefinition(String processDefinitionId) {
        WfProcessDefinition definition = requireDefinition(processDefinitionId);
        definition.setSuspended(false);
        definition.setUpdateTime(LocalDateTime.now());
        definitionMapper.updateById(definition);
    }

    @Override
    @Transactional
    public void deleteProcessDefinition(String processDefinitionId) {
        WfProcessDefinition definition = requireDefinition(processDefinitionId);
        definitionMapper.deleteById(definition.getId());
    }

    @Override
    public String exportProcessDefinition(String processDefinitionId) {
        WfProcessDefinition definition = requireDefinition(processDefinitionId);
        return definition.getBpmnXml();
    }

    @Override
    public byte[] getProcessDiagram(String processInstanceId) {
        WfProcessInstance instance = findInstance(processInstanceId);
        if (instance == null) {
            throw new BusinessException("流程实例不存在");
        }
        return MINIMAL_PNG;
    }

    @Override
    @Transactional
    public ProcessInstanceDTO startProcess(ProcessInstanceStartRequest request) {
        if (request == null || request.getProcessDefinitionKey() == null || request.getProcessDefinitionKey().isBlank()) {
            throw new BusinessException("流程定义Key不能为空");
        }
        WfProcessDefinition definition = findDefinition(request.getProcessDefinitionKey());
        if (definition == null) {
            throw new BusinessException("流程定义不存在：" + request.getProcessDefinitionKey());
        }
        if (Boolean.TRUE.equals(definition.getSuspended())) {
            throw new BusinessException("流程定义已挂起，无法启动");
        }
        Map<String, Object> vars = request.getVariables() == null ? Map.of() : request.getVariables();
        String initiator = valueOr(vars.get("initiator"), "system");
        String assignee = valueOr(vars.get("assignee"), initiator);
        LocalDateTime now = LocalDateTime.now();

        WfProcessInstance instance = new WfProcessInstance();
        instance.setProcessDefinitionId(String.valueOf(definition.getId()));
        instance.setProcessInstanceId("PI-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        instance.setBusinessKey(request.getBusinessKey());
        instance.setBusinessType(request.getBusinessType());
        instance.setTitle(request.getTitle() == null ? definition.getProcessName() : request.getTitle());
        instance.setStatus("RUNNING");
        instance.setInitiator(initiator);
        instance.setStartTime(now);
        instance.setCreateTime(now);
        instance.setUpdateTime(now);
        instance.setDeleted(false);
        instanceMapper.insert(instance);

        WfTask task = new WfTask();
        task.setTaskId("T-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        task.setTaskName(defTaskName(definition, request.getTitle()));
        task.setProcessInstanceId(instance.getProcessInstanceId());
        task.setProcessDefinitionId(String.valueOf(definition.getId()));
        task.setAssignee(assignee);
        task.setStatus("PENDING");
        task.setPriority("NORMAL");
        task.setDueDate(now.plusDays(3));
        task.setCreateTime(now);
        task.setCreatedTime(now);
        task.setUpdatedTime(now);
        task.setDeleted(false);
        taskMapper.insert(task);
        return toInstanceDTO(instance, definition.getProcessName());
    }

    @Override
    public ProcessInstanceDTO getProcessInstance(String processInstanceId) {
        WfProcessInstance instance = findInstance(processInstanceId);
        if (instance == null) {
            return null;
        }
        return toInstanceDTO(instance, definitionName(instance.getProcessDefinitionId()));
    }

    @Override
    public PageResult<ProcessInstanceDTO> listProcessInstances(String status, int page, int size) {
        int pageNum = Math.max(page, 1);
        int pageSize = Math.max(size, 1);
        LambdaQueryWrapper<WfProcessInstance> query = new LambdaQueryWrapper<WfProcessInstance>()
                .ne(WfProcessInstance::getDeleted, true)
                .orderByDesc(WfProcessInstance::getCreateTime)
                .orderByDesc(WfProcessInstance::getId);
        if (status != null && !status.isBlank()) {
            query.eq(WfProcessInstance::getStatus, status);
        }
        List<WfProcessInstance> all = instanceMapper.selectList(query);
        Map<String, String> names = definitionNameMap();
        List<ProcessInstanceDTO> list = all.stream()
                .skip((long) (pageNum - 1) * pageSize)
                .limit(pageSize)
                .map(i -> toInstanceDTO(i, names.get(i.getProcessDefinitionId())))
                .collect(Collectors.toList());
        return PageResult.<ProcessInstanceDTO>builder()
                .list(list)
                .total((long) all.size())
                .pageNum(pageNum)
                .pageSize(pageSize)
                .pages((int) Math.ceil(all.size() / (double) pageSize))
                .current((long) pageNum)
                .size((long) pageSize)
                .build();
    }

    @Override
    @Transactional
    public void suspendProcessInstance(String processInstanceId) {
        WfProcessInstance instance = requireInstance(processInstanceId);
        instance.setStatus("SUSPENDED");
        instance.setUpdateTime(LocalDateTime.now());
        instanceMapper.updateById(instance);
    }

    @Override
    @Transactional
    public void activateProcessInstance(String processInstanceId) {
        WfProcessInstance instance = requireInstance(processInstanceId);
        instance.setStatus("RUNNING");
        instance.setUpdateTime(LocalDateTime.now());
        instanceMapper.updateById(instance);
    }

    @Override
    @Transactional
    public void terminateProcessInstance(String processInstanceId, String reason) {
        WfProcessInstance instance = requireInstance(processInstanceId);
        LocalDateTime now = LocalDateTime.now();
        instance.setStatus("TERMINATED");
        instance.setEndTime(now);
        instance.setEndReason(reason);
        instance.setUpdateTime(now);
        instanceMapper.updateById(instance);
    }

    @Override
    public TaskDTO getTask(String taskId) {
        WfTask task = findTask(taskId);
        return task == null ? null : toTaskDTO(task);
    }

    @Override
    public PageResult<TaskDTO> listMyTasks(String userId, String status, int page, int size) {
        int pageNum = Math.max(page, 1);
        int pageSize = Math.max(size, 1);
        LambdaQueryWrapper<WfTask> query = new LambdaQueryWrapper<WfTask>()
                .eq(WfTask::getAssignee, userId)
                .ne(WfTask::getDeleted, true)
                .orderByDesc(WfTask::getCreateTime)
                .orderByDesc(WfTask::getId);
        if (status != null && !status.isBlank()) {
            query.eq(WfTask::getStatus, status);
        }
        List<WfTask> all = taskMapper.selectList(query);
        List<TaskDTO> list = all.stream()
                .skip((long) (pageNum - 1) * pageSize)
                .limit(pageSize)
                .map(this::toTaskDTO)
                .collect(Collectors.toList());
        return PageResult.<TaskDTO>builder()
                .list(list)
                .total((long) all.size())
                .pageNum(pageNum)
                .pageSize(pageSize)
                .pages((int) Math.ceil(all.size() / (double) pageSize))
                .current((long) pageNum)
                .size((long) pageSize)
                .build();
    }

    @Override
    @Transactional
    public void completeTask(TaskCompleteRequest request, String userId) {
        if (request == null || request.getTaskId() == null || request.getTaskId().isBlank()) {
            throw new BusinessException("任务ID不能为空");
        }
        WfTask task = requireTask(request.getTaskId());
        if ("COMPLETED".equals(task.getStatus()) || "CANCELLED".equals(task.getStatus())) {
            throw new BusinessException("任务已结束，无法重复完成");
        }
        LocalDateTime now = LocalDateTime.now();
        task.setStatus("COMPLETED");
        task.setAssignee(userId);
        task.setEndTime(now);
        task.setUpdatedTime(now);
        taskMapper.updateById(task);
        boolean approved = request.getApproved() == null || request.getApproved();
        WfProcessInstance instance = findInstance(task.getProcessInstanceId());
        if (instance != null) {
            instance.setStatus(approved ? "COMPLETED" : "REJECTED");
            instance.setEndTime(now);
            if (!approved) {
                instance.setEndReason("审批拒绝");
            }
            instance.setUpdateTime(now);
            instanceMapper.updateById(instance);
        }
        if (request.getComment() != null && !request.getComment().isBlank()) {
            insertComment(task, userId, request.getComment(), "COMPLETE");
        }
    }

    @Override
    @Transactional
    public void claimTask(String taskId, String userId) {
        WfTask task = requireTask(taskId);
        LocalDateTime now = LocalDateTime.now();
        task.setOwner(task.getAssignee() == null ? userId : task.getAssignee());
        task.setAssignee(userId);
        task.setClaimTime(now);
        task.setStatus("CLAIMED");
        task.setUpdatedTime(now);
        taskMapper.updateById(task);
    }

    @Override
    @Transactional
    public void transferTask(TaskTransferRequest request) {
        if (request == null || request.getTaskId() == null || request.getTaskId().isBlank()) {
            throw new BusinessException("任务ID不能为空");
        }
        if (request.getTargetUserId() == null || request.getTargetUserId().isBlank()) {
            throw new BusinessException("目标用户不能为空");
        }
        WfTask task = requireTask(request.getTaskId());
        task.setOwner(task.getAssignee());
        task.setAssignee(request.getTargetUserId());
        task.setUpdatedTime(LocalDateTime.now());
        taskMapper.updateById(task);
        if (request.getReason() != null && !request.getReason().isBlank()) {
            insertComment(task, task.getOwner(), "转办原因：" + request.getReason(), "TRANSFER");
        }
    }

    @Override
    @Transactional
    public void delegateTask(String taskId, String targetUserId) {
        if (targetUserId == null || targetUserId.isBlank()) {
            throw new BusinessException("目标用户不能为空");
        }
        WfTask task = requireTask(taskId);
        task.setOwner(task.getAssignee());
        task.setAssignee(targetUserId);
        task.setUpdatedTime(LocalDateTime.now());
        taskMapper.updateById(task);
    }

    @Override
    public List<TaskCommentDTO> getTaskComments(String taskId) {
        return commentMapper.selectList(
                        new LambdaQueryWrapper<WfTaskComment>()
                                .eq(WfTaskComment::getTaskId, taskId)
                                .ne(WfTaskComment::getDeleted, true)
                                .orderByAsc(WfTaskComment::getCreateTime)
                                .orderByAsc(WfTaskComment::getId))
                .stream()
                .map(this::toCommentDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void addTaskComment(String taskId, String userId, String message) {
        if (message == null || message.isBlank()) {
            throw new BusinessException("评论内容不能为空");
        }
        WfTask task = requireTask(taskId);
        insertComment(task, userId, message, "COMMENT");
    }

    @Override
    public ProcessMonitorDTO getProcessMonitor(String processInstanceId) {
        WfProcessInstance instance = findInstance(processInstanceId);
        if (instance == null) {
            return null;
        }
        List<WfTask> tasks = taskMapper.selectList(
                new LambdaQueryWrapper<WfTask>()
                        .eq(WfTask::getProcessInstanceId, processInstanceId)
                        .ne(WfTask::getDeleted, true));
        long total = tasks.size();
        long completed = tasks.stream().filter(t -> "COMPLETED".equals(t.getStatus())).count();
        long pending = tasks.stream().filter(t -> "PENDING".equals(t.getStatus()) || "CLAIMED".equals(t.getStatus())).count();
        long avgDuration = 0;
        for (WfTask t : tasks) {
            if (t.getEndTime() != null && t.getCreateTime() != null) {
                avgDuration += Math.max(Duration.between(t.getCreateTime(), t.getEndTime()).toMinutes(), 0);
            }
        }
        if (completed > 0) {
            avgDuration = avgDuration / completed;
        }
        ProcessMonitorDTO monitor = new ProcessMonitorDTO();
        monitor.setProcessInstanceId(instance.getProcessInstanceId());
        monitor.setProcessName(definitionName(instance.getProcessDefinitionId()));
        monitor.setStatus(instance.getStatus());
        WfTask current = tasks.stream()
                .filter(t -> "PENDING".equals(t.getStatus()) || "CLAIMED".equals(t.getStatus()))
                .findFirst()
                .orElse(null);
        monitor.setCurrentNode(current == null ? null : current.getTaskName());
        monitor.setVariables(new HashMap<>());
        ProcessMonitorDTO.ProcessStatistics stats = new ProcessMonitorDTO.ProcessStatistics();
        stats.setTotalTasks(total);
        stats.setCompletedTasks(completed);
        stats.setPendingTasks(pending);
        stats.setAverageDuration(avgDuration);
        stats.setEstimatedRemainingTime(pending > 0 ? 60L : 0L);
        monitor.setStatistics(stats);
        return monitor;
    }

    // ==================== 内部辅助方法 ====================

    private WfProcessDefinition findDefinition(String idOrKey) {
        if (idOrKey == null || idOrKey.isBlank()) {
            return null;
        }
        if (idOrKey.matches("\\d+")) {
            WfProcessDefinition byId = definitionMapper.selectById(Long.valueOf(idOrKey));
            if (byId != null && !Boolean.TRUE.equals(byId.getDeleted())) {
                return byId;
            }
        }
        List<WfProcessDefinition> list = definitionMapper.selectList(
                new LambdaQueryWrapper<WfProcessDefinition>()
                        .eq(WfProcessDefinition::getProcessKey, idOrKey)
                        .ne(WfProcessDefinition::getDeleted, true)
                        .orderByDesc(WfProcessDefinition::getVersion)
                        .orderByDesc(WfProcessDefinition::getId));
        return list.isEmpty() ? null : list.get(0);
    }

    private WfProcessDefinition requireDefinition(String idOrKey) {
        WfProcessDefinition definition = findDefinition(idOrKey);
        if (definition == null) {
            throw new BusinessException("流程定义不存在：" + idOrKey);
        }
        return definition;
    }

    private WfProcessInstance findInstance(String processInstanceId) {
        if (processInstanceId == null || processInstanceId.isBlank()) {
            return null;
        }
        List<WfProcessInstance> list = instanceMapper.selectList(
                new LambdaQueryWrapper<WfProcessInstance>()
                        .eq(WfProcessInstance::getProcessInstanceId, processInstanceId)
                        .ne(WfProcessInstance::getDeleted, true)
                        .orderByDesc(WfProcessInstance::getId));
        return list.isEmpty() ? null : list.get(0);
    }

    private WfProcessInstance requireInstance(String processInstanceId) {
        WfProcessInstance instance = findInstance(processInstanceId);
        if (instance == null) {
            throw new BusinessException("流程实例不存在：" + processInstanceId);
        }
        return instance;
    }

    private WfTask findTask(String taskId) {
        if (taskId == null || taskId.isBlank()) {
            return null;
        }
        List<WfTask> list = taskMapper.selectList(
                new LambdaQueryWrapper<WfTask>()
                        .eq(WfTask::getTaskId, taskId)
                        .ne(WfTask::getDeleted, true)
                        .orderByDesc(WfTask::getId));
        return list.isEmpty() ? null : list.get(0);
    }

    private WfTask requireTask(String taskId) {
        WfTask task = findTask(taskId);
        if (task == null) {
            throw new BusinessException("任务不存在：" + taskId);
        }
        return task;
    }

    private void insertComment(WfTask task, String userId, String message, String type) {
        WfTaskComment comment = new WfTaskComment();
        comment.setTaskId(task.getTaskId());
        comment.setProcessInstanceId(task.getProcessInstanceId());
        comment.setUserId(userId);
        comment.setMessage(message);
        comment.setFullMessage(message);
        comment.setType(type);
        comment.setCreateTime(LocalDateTime.now());
        comment.setDeleted(false);
        commentMapper.insert(comment);
    }

    private String definitionName(String definitionId) {
        if (definitionId == null) {
            return null;
        }
        try {
            WfProcessDefinition def = definitionMapper.selectById(Long.valueOf(definitionId));
            return def == null ? null : def.getProcessName();
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private Map<String, String> definitionNameMap() {
        Map<String, String> map = new HashMap<>();
        for (WfProcessDefinition def : definitionMapper.selectList(null)) {
            map.put(String.valueOf(def.getId()), def.getProcessName());
        }
        return map;
    }

    private String defTaskName(WfProcessDefinition definition, String title) {
        return definition.getProcessName() + "审批" + (title == null ? "" : "：" + title);
    }

    private String valueOr(Object value, String defaultValue) {
        return value == null || String.valueOf(value).isBlank() ? defaultValue : String.valueOf(value);
    }

    private ProcessDefinitionDTO toDefinitionDTO(WfProcessDefinition d) {
        ProcessDefinitionDTO dto = new ProcessDefinitionDTO();
        dto.setId(d.getId());
        dto.setProcessKey(d.getProcessKey());
        dto.setProcessName(d.getProcessName());
        dto.setCategory(d.getCategory());
        dto.setDescription(d.getDescription());
        dto.setBpmnXml(d.getBpmnXml());
        dto.setDeploymentId(d.getDeploymentId());
        dto.setVersion(d.getVersion());
        dto.setSuspended(d.getSuspended());
        dto.setCreateTime(d.getCreateTime());
        dto.setUpdateTime(d.getUpdateTime());
        return dto;
    }

    private ProcessInstanceDTO toInstanceDTO(WfProcessInstance i, String processName) {
        ProcessInstanceDTO dto = new ProcessInstanceDTO();
        dto.setId(i.getId());
        dto.setProcessDefinitionId(i.getProcessDefinitionId());
        dto.setProcessInstanceId(i.getProcessInstanceId());
        dto.setBusinessKey(i.getBusinessKey());
        dto.setBusinessType(i.getBusinessType());
        dto.setTitle(i.getTitle());
        dto.setStatus(i.getStatus());
        dto.setInitiator(i.getInitiator());
        dto.setStartTime(i.getStartTime());
        dto.setEndTime(i.getEndTime());
        dto.setEndReason(i.getEndReason());
        dto.setCreateTime(i.getCreateTime());
        dto.setProcessName(processName);
        return dto;
    }

    private TaskDTO toTaskDTO(WfTask t) {
        TaskDTO dto = new TaskDTO();
        dto.setId(t.getId());
        dto.setTaskId(t.getTaskId());
        dto.setTaskName(t.getTaskName());
        dto.setProcessInstanceId(t.getProcessInstanceId());
        dto.setProcessDefinitionId(t.getProcessDefinitionId());
        dto.setAssignee(t.getAssignee());
        dto.setOwner(t.getOwner());
        dto.setStatus(t.getStatus());
        dto.setPriority(t.getPriority());
        dto.setDueDate(t.getDueDate());
        dto.setCreateTime(t.getCreateTime());
        dto.setClaimTime(t.getClaimTime());
        dto.setEndTime(t.getEndTime());
        dto.setParentTaskId(t.getParentTaskId());
        dto.setDescription(t.getDescription());
        WfProcessInstance instance = findInstance(t.getProcessInstanceId());
        if (instance != null) {
            dto.setBusinessKey(instance.getBusinessKey());
            dto.setProcessName(definitionName(instance.getProcessDefinitionId()));
        }
        return dto;
    }

    private TaskCommentDTO toCommentDTO(WfTaskComment c) {
        TaskCommentDTO dto = new TaskCommentDTO();
        dto.setId(c.getId());
        dto.setTaskId(c.getTaskId());
        dto.setProcessInstanceId(c.getProcessInstanceId());
        dto.setUserId(c.getUserId());
        dto.setUserName(c.getUserId());
        dto.setMessage(c.getMessage());
        dto.setType(c.getType());
        dto.setCreateTime(c.getCreateTime());
        return dto;
    }
}
