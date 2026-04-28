package com.petshop.service;

import com.petshop.base.AbstractServiceTest;
import com.petshop.entity.OaTask;
import com.petshop.mapper.OaTaskMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@DisplayName("OaTaskService 单元测试")
class OaTaskServiceTest extends AbstractServiceTest {

    @Mock
    private OaTaskMapper oaTaskMapper;

    @InjectMocks
    private OaTaskService oaTaskService;

    private OaTask testTask;

    @BeforeEach
    void setUp() {
        testTask = new OaTask();
        testTask.setId(1);
        testTask.setTitle("Test Task");
        testTask.setDescription("Test Description");
        testTask.setAssigneeId(1);
        testTask.setCreatorId(2);
        testTask.setStatus("pending");
        testTask.setPriority("medium");
        testTask.setDueDate(LocalDateTime.now().plusDays(7));
        testTask.setCreatedAt(LocalDateTime.now());
        testTask.setUpdatedAt(LocalDateTime.now());
    }

    @Nested
    @DisplayName("任务创建测试")
    class CreateTaskTests {

        @Test
        @DisplayName("正常创建任务")
        void testCreate_Success() {
            when(oaTaskMapper.insert(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.createTask(testTask);

            assertThat(result).isNotNull();
            assertThat(result.getTitle()).isEqualTo("Test Task");
            assertThat(result.getStatus()).isEqualTo("pending");
            verify(oaTaskMapper, times(1)).insert(any(OaTask.class));
        }

        @Test
        @DisplayName("创建任务 - 设置默认优先级")
        void testCreate_DefaultPriority() {
            OaTask task = new OaTask();
            task.setTitle("New Task");
            task.setAssigneeId(1);

            when(oaTaskMapper.insert(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.createTask(task);

            assertThat(result).isNotNull();
            verify(oaTaskMapper, times(1)).insert(any(OaTask.class));
        }

        @Test
        @DisplayName("创建任务 - 空标题")
        void testCreate_EmptyTitle() {
            OaTask task = new OaTask();
            task.setTitle("");

            assertThatThrownBy(() -> oaTaskService.createTask(task))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("任务标题不能为空");

            verify(oaTaskMapper, never()).insert(any(OaTask.class));
        }

        @Test
        @DisplayName("创建任务 - 无负责人")
        void testCreate_NoAssignee() {
            OaTask task = new OaTask();
            task.setTitle("Task without assignee");

            assertThatThrownBy(() -> oaTaskService.createTask(task))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("必须指定任务负责人");

            verify(oaTaskMapper, never()).insert(any(OaTask.class));
        }
    }

    @Nested
    @DisplayName("任务查询测试")
    class QueryTaskTests {

        @Test
        @DisplayName("根据ID查询任务 - 成功")
        void testFindById_Success() {
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);

            OaTask result = oaTaskService.findById(1);

            assertThat(result).isNotNull();
            assertThat(result.getId()).isEqualTo(1);
            assertThat(result.getTitle()).isEqualTo("Test Task");
            verify(oaTaskMapper, times(1)).selectById(1);
        }

        @Test
        @DisplayName("根据ID查询任务 - 不存在")
        void testFindById_NotFound() {
            when(oaTaskMapper.selectById(999)).thenReturn(null);

            OaTask result = oaTaskService.findById(999);

            assertThat(result).isNull();
            verify(oaTaskMapper, times(1)).selectById(999);
        }

        @Test
        @DisplayName("根据负责人查询任务")
        void testFindByAssignee() {
            List<OaTask> tasks = Arrays.asList(testTask);
            when(oaTaskMapper.selectList(any())).thenReturn(tasks);

            List<OaTask> result = oaTaskService.findByAssigneeId(1);

            assertThat(result).hasSize(1);
            assertThat(result.get(0).getAssigneeId()).isEqualTo(1);
            verify(oaTaskMapper, times(1)).selectList(any());
        }

        @Test
        @DisplayName("根据创建人查询任务")
        void testFindByCreator() {
            List<OaTask> tasks = Arrays.asList(testTask);
            when(oaTaskMapper.selectList(any())).thenReturn(tasks);

            List<OaTask> result = oaTaskService.findByCreatorId(2);

            assertThat(result).hasSize(1);
            assertThat(result.get(0).getCreatorId()).isEqualTo(2);
            verify(oaTaskMapper, times(1)).selectList(any());
        }

        @Test
        @DisplayName("根据状态查询任务")
        void testFindByStatus() {
            List<OaTask> tasks = Arrays.asList(testTask);
            when(oaTaskMapper.selectList(any())).thenReturn(tasks);

            List<OaTask> result = oaTaskService.findByStatus("pending");

            assertThat(result).hasSize(1);
            assertThat(result.get(0).getStatus()).isEqualTo("pending");
            verify(oaTaskMapper, times(1)).selectList(any());
        }

        @Test
        @DisplayName("查询即将到期的任务")
        void testFindUpcomingTasks() {
            OaTask urgentTask = new OaTask();
            urgentTask.setId(2);
            urgentTask.setDueDate(LocalDateTime.now().plusDays(1));

            List<OaTask> tasks = Arrays.asList(urgentTask);
            when(oaTaskMapper.selectList(any())).thenReturn(tasks);

            List<OaTask> result = oaTaskService.findUpcomingTasks(3);

            assertThat(result).isNotEmpty();
            verify(oaTaskMapper, times(1)).selectList(any());
        }

        @Test
        @DisplayName("查询已逾期的任务")
        void testFindOverdueTasks() {
            OaTask overdueTask = new OaTask();
            overdueTask.setId(2);
            overdueTask.setDueDate(LocalDateTime.now().minusDays(1));
            overdueTask.setStatus("pending");

            List<OaTask> tasks = Arrays.asList(overdueTask);
            when(oaTaskMapper.selectList(any())).thenReturn(tasks);

            List<OaTask> result = oaTaskService.findOverdueTasks();

            assertThat(result).isNotEmpty();
            verify(oaTaskMapper, times(1)).selectList(any());
        }
    }

    @Nested
    @DisplayName("任务更新测试")
    class UpdateTaskTests {

        @Test
        @DisplayName("更新任务信息 - 成功")
        void testUpdate_Success() {
            testTask.setTitle("Updated Task");
            testTask.setDescription("Updated Description");

            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.update(testTask);

            assertThat(result).isNotNull();
            assertThat(result.getTitle()).isEqualTo("Updated Task");
            verify(oaTaskMapper, times(1)).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("更新任务状态 - 开始任务")
        void testStartTask() {
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.startTask(1);

            assertThat(result.getStatus()).isEqualTo("in_progress");
            verify(oaTaskMapper, times(1)).selectById(1);
            verify(oaTaskMapper, times(1)).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("更新任务状态 - 完成任务")
        void testCompleteTask() {
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.completeTask(1);

            assertThat(result.getStatus()).isEqualTo("completed");
            verify(oaTaskMapper, times(1)).selectById(1);
            verify(oaTaskMapper, times(1)).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("更新任务状态 - 取消任务")
        void testCancelTask() {
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.cancelTask(1, "不再需要");

            assertThat(result.getStatus()).isEqualTo("cancelled");
            verify(oaTaskMapper, times(1)).selectById(1);
            verify(oaTaskMapper, times(1)).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("更新任务优先级")
        void testUpdatePriority() {
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.updatePriority(1, "high");

            assertThat(result.getPriority()).isEqualTo("high");
            verify(oaTaskMapper, times(1)).selectById(1);
            verify(oaTaskMapper, times(1)).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("更新任务截止日期")
        void testUpdateDueDate() {
            LocalDateTime newDueDate = LocalDateTime.now().plusDays(14);
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.updateDueDate(1, newDueDate);

            assertThat(result.getDueDate()).isEqualTo(newDueDate);
            verify(oaTaskMapper, times(1)).selectById(1);
            verify(oaTaskMapper, times(1)).updateById(any(OaTask.class));
        }

        @Test
        @DisplayName("分配任务给其他负责人")
        void testReassignTask() {
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.reassignTask(1, 3);

            assertThat(result.getAssigneeId()).isEqualTo(3);
            verify(oaTaskMapper, times(1)).selectById(1);
            verify(oaTaskMapper, times(1)).updateById(any(OaTask.class));
        }
    }

    @Nested
    @DisplayName("任务删除测试")
    class DeleteTaskTests {

        @Test
        @DisplayName("删除任务 - 成功")
        void testDelete_Success() {
            when(oaTaskMapper.deleteById(1)).thenReturn(1);

            boolean result = oaTaskService.delete(1);

            assertThat(result).isTrue();
            verify(oaTaskMapper, times(1)).deleteById(1);
        }

        @Test
        @DisplayName("删除任务 - 不存在")
        void testDelete_NotFound() {
            when(oaTaskMapper.deleteById(999)).thenReturn(0);

            boolean result = oaTaskService.delete(999);

            assertThat(result).isFalse();
            verify(oaTaskMapper, times(1)).deleteById(999);
        }

        @Test
        @DisplayName("删除任务 - 已完成的任务不能删除")
        void testDelete_CompletedTask() {
            testTask.setStatus("completed");
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);

            assertThatThrownBy(() -> oaTaskService.delete(1))
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessageContaining("已完成的任务不能删除");

            verify(oaTaskMapper, never()).deleteById(anyInt());
        }
    }

    @Nested
    @DisplayName("任务状态转换测试")
    class TaskStatusTransitionTests {

        @Test
        @DisplayName("状态转换 - pending -> in_progress")
        void testStatusTransition_PendingToInProgress() {
            testTask.setStatus("pending");
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.startTask(1);

            assertThat(result.getStatus()).isEqualTo("in_progress");
        }

        @Test
        @DisplayName("状态转换 - in_progress -> completed")
        void testStatusTransition_InProgressToCompleted() {
            testTask.setStatus("in_progress");
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);
            when(oaTaskMapper.updateById(any(OaTask.class))).thenReturn(1);

            OaTask result = oaTaskService.completeTask(1);

            assertThat(result.getStatus()).isEqualTo("completed");
        }

        @Test
        @DisplayName("状态转换 - 无效转换")
        void testStatusTransition_Invalid() {
            testTask.setStatus("completed");
            when(oaTaskMapper.selectById(1)).thenReturn(testTask);

            assertThatThrownBy(() -> oaTaskService.startTask(1))
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessageContaining("无效的状态转换");

            verify(oaTaskMapper, never()).updateById(any(OaTask.class));
        }
    }

    @Nested
    @DisplayName("任务统计测试")
    class TaskStatisticsTests {

        @Test
        @DisplayName("统计用户任务数量")
        void testCountByAssignee() {
            when(oaTaskMapper.selectCount(any())).thenReturn(5L);

            long result = oaTaskService.countByAssigneeId(1);

            assertThat(result).isEqualTo(5L);
            verify(oaTaskMapper, times(1)).selectCount(any());
        }

        @Test
        @DisplayName("统计各状态任务数量")
        void testCountByStatus() {
            when(oaTaskMapper.selectCount(any())).thenReturn(3L);

            long result = oaTaskService.countByStatus("pending");

            assertThat(result).isEqualTo(3L);
            verify(oaTaskMapper, times(1)).selectCount(any());
        }

        @Test
        @DisplayName("计算任务完成率")
        void testCalculateCompletionRate() {
            when(oaTaskMapper.selectCount(any())).thenReturn(10L, 7L);

            double result = oaTaskService.calculateCompletionRate(1);

            assertThat(result).isEqualTo(70.0);
        }
    }
}
