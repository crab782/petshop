package com.petshop.service.workflow;

import com.petshop.dto.workflow.*;
import com.petshop.dto.response.PageResult;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class WorkflowServiceTest {

    @Autowired
    private WorkflowService workflowService;

    private String createTestBpmnXml(String processKey, String processName) {
        return String.format("""
            <?xml version="1.0" encoding="UTF-8"?>
            <definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
                         xmlns:activiti="http://activiti.org/bpmn"
                         targetNamespace="http://petshop.com/workflow">
              <process id="%s" name="%s" isExecutable="true">
                <startEvent id="startEvent" name="开始"/>
                <userTask id="userTask" name="用户任务" activiti:assignee="${initiator}"/>
                <endEvent id="endEvent" name="结束"/>
                <sequenceFlow id="flow1" sourceRef="startEvent" targetRef="userTask"/>
                <sequenceFlow id="flow2" sourceRef="userTask" targetRef="endEvent"/>
              </process>
            </definitions>
            """, processKey, processName);
    }

    @Test
    void testDeployProcess() {
        ProcessDefinitionCreateRequest request = new ProcessDefinitionCreateRequest();
        request.setProcessKey("TestProcess_" + System.currentTimeMillis());
        request.setProcessName("测试流程");
        request.setCategory("test");
        request.setDescription("这是一个测试流程");
        request.setBpmnXml(createTestBpmnXml(request.getProcessKey(), request.getProcessName()));

        ProcessDefinitionDTO result = workflowService.deployProcess(request);

        assertNotNull(result);
        assertNotNull(result.getId());
        assertEquals(request.getProcessKey(), result.getProcessKey());
        assertEquals(request.getProcessName(), result.getProcessName());
        assertEquals(request.getCategory(), result.getCategory());
        assertFalse(result.getSuspended());
    }

    @Test
    void testListProcessDefinitions() {
        String processKey = "TestProcess_" + System.currentTimeMillis();
        
        ProcessDefinitionCreateRequest request = new ProcessDefinitionCreateRequest();
        request.setProcessKey(processKey);
        request.setProcessName("测试流程列表");
        request.setCategory("test");
        request.setBpmnXml(createTestBpmnXml(processKey, "测试流程列表"));
        
        workflowService.deployProcess(request);

        List<ProcessDefinitionDTO> result = workflowService.listProcessDefinitions("test");

        assertNotNull(result);
        assertTrue(result.size() > 0);
    }

    @Test
    void testStartProcess() {
        String processKey = "TestProcess_" + System.currentTimeMillis();
        
        ProcessDefinitionCreateRequest deployRequest = new ProcessDefinitionCreateRequest();
        deployRequest.setProcessKey(processKey);
        deployRequest.setProcessName("测试启动流程");
        deployRequest.setCategory("test");
        deployRequest.setBpmnXml(createTestBpmnXml(processKey, "测试启动流程"));
        
        workflowService.deployProcess(deployRequest);

        ProcessInstanceStartRequest startRequest = new ProcessInstanceStartRequest();
        startRequest.setProcessDefinitionKey(processKey);
        startRequest.setBusinessKey("TEST-001");
        startRequest.setBusinessType("TEST");
        startRequest.setTitle("测试流程实例");
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("initiator", "testUser");
        startRequest.setVariables(variables);

        ProcessInstanceDTO result = workflowService.startProcess(startRequest);

        assertNotNull(result);
        assertNotNull(result.getProcessInstanceId());
        assertEquals("TEST-001", result.getBusinessKey());
        assertEquals("RUNNING", result.getStatus());
    }

    @Test
    void testSuspendAndActivateProcessDefinition() {
        String processKey = "TestProcess_" + System.currentTimeMillis();
        
        ProcessDefinitionCreateRequest request = new ProcessDefinitionCreateRequest();
        request.setProcessKey(processKey);
        request.setProcessName("测试挂起激活");
        request.setCategory("test");
        request.setBpmnXml(createTestBpmnXml(processKey, "测试挂起激活"));
        
        ProcessDefinitionDTO deployed = workflowService.deployProcess(request);

        workflowService.suspendProcessDefinition(deployed.getId().toString());
        
        ProcessDefinitionDTO suspended = workflowService.getProcessDefinition(deployed.getId().toString());
        assertTrue(suspended.getSuspended());

        workflowService.activateProcessDefinition(deployed.getId().toString());
        
        ProcessDefinitionDTO activated = workflowService.getProcessDefinition(deployed.getId().toString());
        assertFalse(activated.getSuspended());
    }

    @Test
    void testListMyTasks() {
        String processKey = "TestProcess_" + System.currentTimeMillis();
        String userId = "testUser_" + System.currentTimeMillis();
        
        ProcessDefinitionCreateRequest deployRequest = new ProcessDefinitionCreateRequest();
        deployRequest.setProcessKey(processKey);
        deployRequest.setProcessName("测试任务查询");
        deployRequest.setCategory("test");
        deployRequest.setBpmnXml(createTestBpmnXml(processKey, "测试任务查询"));
        
        workflowService.deployProcess(deployRequest);

        ProcessInstanceStartRequest startRequest = new ProcessInstanceStartRequest();
        startRequest.setProcessDefinitionKey(processKey);
        startRequest.setBusinessKey("TEST-TASK-001");
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("initiator", userId);
        startRequest.setVariables(variables);
        
        workflowService.startProcess(startRequest);

        PageResult<TaskDTO> result = workflowService.listMyTasks(userId, null, 1, 10);

        assertNotNull(result);
        assertTrue(result.getData().size() > 0);
    }

    @Test
    void testCompleteTask() {
        String processKey = "TestProcess_" + System.currentTimeMillis();
        String userId = "testUser_" + System.currentTimeMillis();
        
        ProcessDefinitionCreateRequest deployRequest = new ProcessDefinitionCreateRequest();
        deployRequest.setProcessKey(processKey);
        deployRequest.setProcessName("测试完成任务");
        deployRequest.setCategory("test");
        deployRequest.setBpmnXml(createTestBpmnXml(processKey, "测试完成任务"));
        
        workflowService.deployProcess(deployRequest);

        ProcessInstanceStartRequest startRequest = new ProcessInstanceStartRequest();
        startRequest.setProcessDefinitionKey(processKey);
        startRequest.setBusinessKey("TEST-COMPLETE-001");
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("initiator", userId);
        startRequest.setVariables(variables);
        
        workflowService.startProcess(startRequest);

        PageResult<TaskDTO> tasks = workflowService.listMyTasks(userId, null, 1, 10);
        TaskDTO task = tasks.getData().get(0);

        TaskCompleteRequest completeRequest = new TaskCompleteRequest();
        completeRequest.setTaskId(task.getTaskId());
        completeRequest.setComment("测试完成");
        completeRequest.setApproved(true);

        assertDoesNotThrow(() -> workflowService.completeTask(completeRequest, userId));
    }

    @Test
    void testTerminateProcessInstance() {
        String processKey = "TestProcess_" + System.currentTimeMillis();
        
        ProcessDefinitionCreateRequest deployRequest = new ProcessDefinitionCreateRequest();
        deployRequest.setProcessKey(processKey);
        deployRequest.setProcessName("测试终止流程");
        deployRequest.setCategory("test");
        deployRequest.setBpmnXml(createTestBpmnXml(processKey, "测试终止流程"));
        
        workflowService.deployProcess(deployRequest);

        ProcessInstanceStartRequest startRequest = new ProcessInstanceStartRequest();
        startRequest.setProcessDefinitionKey(processKey);
        startRequest.setBusinessKey("TEST-TERMINATE-001");
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("initiator", "testUser");
        startRequest.setVariables(variables);
        
        ProcessInstanceDTO instance = workflowService.startProcess(startRequest);

        assertDoesNotThrow(() -> 
            workflowService.terminateProcessInstance(instance.getProcessInstanceId(), "测试终止")
        );

        ProcessInstanceDTO terminated = workflowService.getProcessInstance(instance.getProcessInstanceId());
        assertEquals("TERMINATED", terminated.getStatus());
    }

    @Test
    void testGetProcessMonitor() {
        String processKey = "TestProcess_" + System.currentTimeMillis();
        
        ProcessDefinitionCreateRequest deployRequest = new ProcessDefinitionCreateRequest();
        deployRequest.setProcessKey(processKey);
        deployRequest.setProcessName("测试流程监控");
        deployRequest.setCategory("test");
        deployRequest.setBpmnXml(createTestBpmnXml(processKey, "测试流程监控"));
        
        workflowService.deployProcess(deployRequest);

        ProcessInstanceStartRequest startRequest = new ProcessInstanceStartRequest();
        startRequest.setProcessDefinitionKey(processKey);
        startRequest.setBusinessKey("TEST-MONITOR-001");
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("initiator", "testUser");
        startRequest.setVariables(variables);
        
        ProcessInstanceDTO instance = workflowService.startProcess(startRequest);

        ProcessMonitorDTO monitor = workflowService.getProcessMonitor(instance.getProcessInstanceId());

        assertNotNull(monitor);
        assertEquals(instance.getProcessInstanceId(), monitor.getProcessInstanceId());
        assertNotNull(monitor.getStatistics());
    }
}
