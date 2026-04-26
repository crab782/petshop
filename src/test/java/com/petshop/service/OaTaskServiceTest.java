package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.OaTaskDTO;
import com.petshop.dto.OaTaskRequest;
import com.petshop.entity.OaReminder;
import com.petshop.entity.OaTask;
import com.petshop.entity.OaTaskLog;
import com.petshop.enums.ReminderType;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.mapper.OaTaskLogMapper;
import com.petshop.mapper.OaTaskMapper;
import com.petshop.service.impl.OaTaskServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("OaTaskService 单元测试")
class OaTaskServiceTest {

    @Mock
    private OaTaskMapper taskMapper;

    @Mock
    private OaTaskLogMapper taskLogMapper;

    @Mock
    private OaReminderMapper reminderMapper;

    @InjectMocks
    private OaTaskServiceImpl taskService;

    private OaTask testTask;
    private OaTaskRequest testRequest;

    @BeforeEach
    void setUp() {
        testTask = new OaTask();
        testTask.setId(1L);
        testTask.setMerchantId(1L);
        testTask.setCreatorId(1);
        testTask.setTitle("测试任务");
        testTask.setDescription("测试任务描述");
        testTask.setStatus("pending");
        testTask.setProgress(0);
        testTask.setPriority("medium");
        testTask.setCreatedAt(LocalDateTime.now());
        testTask.setUpdatedAt(LocalDateTime.now());

        testRequest = new OaTaskRequest();
        testRequest.setTitle("测试任务");
        testRequest.setDescription("测试任务描述");
        testRequest.setPriority("medium");
        testRequest.setAssigneeId(2L);
    }

    @Nested
    @DisplayName("创建任务功能测试")
    class CreateTaskTests {

        @Test
        @DisplayName("正常创建任务 - 无负责人")
        void testCreateTask_Success_NoAssignee() {
            testRequest.setAssigneeId(null);
            when(taskMapper.insert(any(OaTask.class))).thenReturn(1);
            when(taskLogMapper.insert(any(OaTaskLog.class))).thenReturn(1);

            Long result = taskService.createTask(testRequest, 1L, 1L);

            assertNotNull(result);
            assertTrue(result > 0);
            verify(taskMapper).insert(any(OaTask.class));
            verify(taskLogMapper).insert(any(OaTaskLog.class));
        }

        @Test
        @DisplayName("创建任务 - 有负责人")
        void testCreateTask_WithAssignee() {
            when(taskMapper.insert(any(OaTask.class))).thenReturn(1);
            when(taskLogMapper.insert(any(OaTaskLog.class))).thenReturn(1);
            when(reminderMapper.insert(any(OaReminder.class))).thenReturn(1);

            Long result = taskService.createTask(testRequest, 1L, 1L);

            assertNotNull(result);
            verify(reminderMapper).insert(any(OaReminder.class));
        }

        @Test
        @DisplayName("创建任务 - 默认状态应为 pending")
        void testCreateTask_DefaultStatusIsPending() {
            when(taskMapper.insert(any(OaTask.class))).thenReturn(1);
            when(taskLogMapper.insert(any(OaTaskLog.class))).thenReturn(1);

            Long result = taskService.createTask(testRequest, 1L, 1L);

            ArgumentCaptor<OaTask> taskCaptor = ArgumentCaptor.forClass(OaTask.class);
            verify(taskMapper).insert(taskCaptor.capture());
            
            OaTask captured = taskCaptor.getValue();
            assertEquals("pending", captured.getStatus());
            assertEquals(0, captured.getProgress());
        }
    }

    @Nested
    @DisplayName("分配任务功能测试")
    class AssignTaskTests {

        @Test
        @DisplayName("分配任务 - 成功")
        void testAssignTask_Success() {
            when(taskMapper.selectById(1L)).thenReturn(testTask);
            when(taskMapper.updateById(any(OaTask.class))).thenReturn(1);
            when(taskLogMapper.insert(any(OaTaskLog.class))).thenReturn(1);

            boolean result = taskService.assignTask(1L, 2L, 1L);

            assertTrue(result);
            verify(taskMapper).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("分配任务 - 任务不存在")
        void testAssignTask_TaskNotFound() {
            when(taskMapper.selectById(999L)).thenReturn(null);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> taskService.assignTask(999L, 2L, 1L)
            );

            assertEquals("任务不存在", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("更新任务进度功能测试")
    class UpdateProgressTests {

        @Test
        @DisplayName("更新任务进度 - 成功")
        void testUpdateProgress_Success() {
            when(taskMapper.selectById(1L)).thenReturn(testTask);
            when(taskMapper.updateById(any(OaTask.class))).thenReturn(1);
            when(taskLogMapper.insert(any(OaTaskLog.class))).thenReturn(1);

            boolean result = taskService.updateTaskProgress(1L, 50, 1L);

            assertTrue(result);
            verify(taskMapper).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("更新任务进度 - 进度超出范围")
        void testUpdateProgress_OutOfRange() {
            when(taskMapper.selectById(1L)).thenReturn(testTask);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> taskService.updateTaskProgress(1L, 150, 1L)
            );

            assertEquals("进度必须在 0-100 之间", exception.getMessage());
        }

        @Test
        @DisplayName("更新任务进度 - 任务不存在")
        void testUpdateProgress_TaskNotFound() {
            when(taskMapper.selectById(999L)).thenReturn(null);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> taskService.updateTaskProgress(999L, 50, 1L)
            );

            assertEquals("任务不存在", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("完成任务功能测试")
    class CompleteTaskTests {

        @Test
        @DisplayName("完成任务 - 成功")
        void testCompleteTask_Success() {
            when(taskMapper.selectById(1L)).thenReturn(testTask);
            when(taskMapper.updateById(any(OaTask.class))).thenReturn(1);
            when(taskLogMapper.insert(any(OaTaskLog.class))).thenReturn(1);

            boolean result = taskService.completeTask(1L, 1L);

            assertTrue(result);
            verify(taskMapper).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("完成任务 - 任务不存在")
        void testCompleteTask_TaskNotFound() {
            when(taskMapper.selectById(999L)).thenReturn(null);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> taskService.completeTask(999L, 1L)
            );

            assertEquals("任务不存在", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("取消任务功能测试")
    class CancelTaskTests {

        @Test
        @DisplayName("取消任务 - 成功")
        void testCancelTask_Success() {
            when(taskMapper.selectById(1L)).thenReturn(testTask);
            when(taskMapper.updateById(any(OaTask.class))).thenReturn(1);
            when(taskLogMapper.insert(any(OaTaskLog.class))).thenReturn(1);

            boolean result = taskService.cancelTask(1L, 1L);

            assertTrue(result);
            verify(taskMapper).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("取消任务 - 任务不存在")
        void testCancelTask_TaskNotFound() {
            when(taskMapper.selectById(999L)).thenReturn(null);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> taskService.cancelTask(999L, 1L)
            );

            assertEquals("任务不存在", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("查询任务功能测试")
    class QueryTests {

        @Test
        @DisplayName("获取任务列表")
        void testGetTaskList() {
            List<OaTask> tasks = Arrays.asList(testTask);
            when(taskMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(tasks);

            List<OaTaskDTO> result = taskService.getTaskList(1L, null, null, null);

            assertNotNull(result);
            assertFalse(result.isEmpty());
            verify(taskMapper).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("获取任务详情")
        void testGetTaskDetail() {
            when(taskMapper.selectById(1L)).thenReturn(testTask);

            OaTaskDTO result = taskService.getTaskDetail(1L);

            assertNotNull(result);
            assertEquals("测试任务", result.getTitle());
        }

        @Test
        @DisplayName("获取我的任务")
        void testGetMyTasks() {
            List<OaTask> tasks = Arrays.asList(testTask);
            when(taskMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(tasks);

            List<OaTaskDTO> result = taskService.getMyTasks(1L, 1L);

            assertNotNull(result);
            verify(taskMapper).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("获取待处理任务")
        void testGetPendingTasks() {
            List<OaTask> tasks = Arrays.asList(testTask);
            when(taskMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(tasks);

            List<OaTaskDTO> result = taskService.getPendingTasks(1L, 1L);

            assertNotNull(result);
            verify(taskMapper).selectList(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("更新任务功能测试")
    class UpdateTaskTests {

        @Test
        @DisplayName("更新任务 - 成功")
        void testUpdateTask_Success() {
            testTask.setTitle("更新后的任务标题");
            when(taskMapper.updateById(any(OaTask.class))).thenReturn(1);

            boolean result = taskService.updateTask(testTask);

            assertTrue(result);
            verify(taskMapper).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("更新任务 - 任务不存在")
        void testUpdateTask_NotExists() {
            OaTask nonExistentTask = new OaTask();
            nonExistentTask.setId(999L);
            when(taskMapper.updateById(nonExistentTask)).thenReturn(0);

            boolean result = taskService.updateTask(nonExistentTask);

            assertFalse(result);
        }
    }

    @Nested
    @DisplayName("删除任务功能测试")
    class DeleteTaskTests {

        @Test
        @DisplayName("删除任务 - 成功")
        void testDeleteTask_Success() {
            when(taskMapper.deleteById(1L)).thenReturn(1);

            boolean result = taskService.deleteTask(1L);

            assertTrue(result);
            verify(taskMapper).deleteById(1L);
        }

        @Test
        @DisplayName("删除任务 - 任务不存在")
        void testDeleteTask_NotExists() {
            when(taskMapper.deleteById(999L)).thenReturn(0);

            boolean result = taskService.deleteTask(999L);

            assertFalse(result);
        }
    }
}
