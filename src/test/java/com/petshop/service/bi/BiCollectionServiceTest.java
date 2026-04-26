package com.petshop.service.bi;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiCollectionTaskDTO;
import com.petshop.entity.bi.BiCollectionLog;
import com.petshop.entity.bi.BiCollectionTask;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.bi.BiCollectionLogMapper;
import com.petshop.service.bi.impl.BiCollectionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * BI 数据采集服务测试
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 数据采集服务测试")
class BiCollectionServiceTest {

    @Mock
    private BiCollectionLogMapper biCollectionLogMapper;

    @InjectMocks
    private BiCollectionServiceImpl biCollectionService;

    private BiCollectionTask testTask;
    private BiCollectionLog testLog;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testTask = new BiCollectionTask();
        testTask.setId(1L);
        testTask.setTaskName("测试任务");
        testTask.setTaskType("user");
        testTask.setStatus("pending");

        testLog = new BiCollectionLog();
        testLog.setId(1L);
        testLog.setTaskId(1L);
        testLog.setStatus("success");
        testLog.setRecordsCount(100);
    }

    @Test
    @DisplayName("手动触发数据采集 - 成功")
    void testManualTriggerCollection_Success() {
        assertDoesNotThrow(() -> {
            biCollectionService.manualTriggerCollection("user");
        });
    }

    @Test
    @DisplayName("手动触发数据采集 - 无效类型")
    void testManualTriggerCollection_InvalidType() {
        assertThrows(BusinessException.class, () -> {
            biCollectionService.manualTriggerCollection("invalid_type");
        });
    }

    @Test
    @DisplayName("分页查询采集日志 - 成功")
    void testGetCollectionLogs_Success() {
        Page<BiCollectionLog> page = new Page<>(1, 10);
        List<BiCollectionLog> logs = new ArrayList<>();
        logs.add(testLog);

        IPage<BiCollectionLog> mockPage = new Page<>(1, 10);
        mockPage.setRecords(logs);
        mockPage.setTotal(1);

        when(biCollectionLogMapper.selectPage(any(Page.class), any()))
                .thenReturn(mockPage);

        IPage<BiCollectionLog> result = biCollectionService.getCollectionLogs(
                page, "user", "success",
                LocalDateTime.now().minusDays(7),
                LocalDateTime.now()
        );

        assertNotNull(result);
        assertEquals(1, result.getTotal());
        assertFalse(result.getRecords().isEmpty());
    }

    @Test
    @DisplayName("分页查询采集日志 - 无条件")
    void testGetCollectionLogs_NoConditions() {
        Page<BiCollectionLog> page = new Page<>(1, 10);
        IPage<BiCollectionLog> mockPage = new Page<>(1, 10);
        mockPage.setRecords(new ArrayList<>());
        mockPage.setTotal(0);

        when(biCollectionLogMapper.selectPage(any(Page.class), isNull()))
                .thenReturn(mockPage);

        IPage<BiCollectionLog> result = biCollectionService.getCollectionLogs(
                page, null, null, null, null
        );

        assertNotNull(result);
        assertEquals(0, result.getTotal());
    }

    @Test
    @DisplayName("分页查询采集任务 - 成功")
    void testGetCollectionTasks_Success() {
        Page<BiCollectionTask> page = new Page<>(1, 10);
        List<BiCollectionTask> tasks = new ArrayList<>();
        tasks.add(testTask);

        IPage<BiCollectionTask> mockPage = new Page<>(1, 10);
        mockPage.setRecords(tasks);
        mockPage.setTotal(1);

        when(baseMapper.selectPage(any(Page.class), any()))
                .thenReturn(mockPage);

        IPage<BiCollectionTask> result = biCollectionService.getCollectionTasks(page);

        assertNotNull(result);
        assertEquals(1, result.getTotal());
        assertEquals("测试任务", result.getRecords().get(0).getTaskName());
    }

    @Test
    @DisplayName("创建采集任务 - 成功")
    void testCreateCollectionTask_Success() {
        BiCollectionTaskDTO dto = new BiCollectionTaskDTO();
        dto.setTaskName("新任务");
        dto.setTaskType("merchant");
        dto.setCronExpression("0 0 2 * * ?");

        BiCollectionTask createdTask = new BiCollectionTask();
        createdTask.setId(2L);
        createdTask.setTaskName("新任务");
        createdTask.setTaskType("merchant");

        when(baseMapper.selectCount(any())).thenReturn(0L);
        when(baseMapper.insert(any())).thenReturn(1);

        BiCollectionTask result = biCollectionService.createCollectionTask(dto);

        assertNotNull(result);
        verify(baseMapper).insert(any(BiCollectionTask.class));
    }

    @Test
    @DisplayName("创建采集任务 - 任务名重复")
    void testCreateCollectionTask_DuplicateName() {
        BiCollectionTaskDTO dto = new BiCollectionTaskDTO();
        dto.setTaskName("重复任务");

        when(baseMapper.selectCount(any())).thenReturn(1L);

        assertThrows(BusinessException.class, () -> {
            biCollectionService.createCollectionTask(dto);
        });
    }

    @Test
    @DisplayName("更新采集任务 - 成功")
    void testUpdateCollectionTask_Success() {
        BiCollectionTaskDTO dto = new BiCollectionTaskDTO();
        dto.setTaskName("更新后的任务");
        dto.setTaskType("product");

        when(baseMapper.selectById(1L)).thenReturn(testTask);
        when(baseMapper.updateById(any())).thenReturn(1);

        BiCollectionTask result = biCollectionService.updateCollectionTask(1L, dto);

        assertNotNull(result);
        verify(baseMapper).updateById(any(BiCollectionTask.class));
    }

    @Test
    @DisplayName("更新采集任务 - 任务不存在")
    void testUpdateCollectionTask_NotFound() {
        BiCollectionTaskDTO dto = new BiCollectionTaskDTO();

        when(baseMapper.selectById(999L)).thenReturn(null);

        assertThrows(BusinessException.class, () -> {
            biCollectionService.updateCollectionTask(999L, dto);
        });
    }

    @Test
    @DisplayName("删除采集任务 - 成功")
    void testDeleteCollectionTask_Success() {
        when(baseMapper.selectById(1L)).thenReturn(testTask);
        when(baseMapper.deleteById(1L)).thenReturn(1);

        biCollectionService.deleteCollectionTask(1L);

        verify(baseMapper).deleteById(1L);
    }

    @Test
    @DisplayName("启动采集任务 - 成功")
    void testStartCollectionTask_Success() {
        when(baseMapper.selectById(1L)).thenReturn(testTask);

        biCollectionService.startCollectionTask(1L);

        verify(baseMapper).updateById(any(BiCollectionTask.class));
    }

    @Test
    @DisplayName("停止采集任务 - 成功")
    void testStopCollectionTask_Success() {
        when(baseMapper.selectById(1L)).thenReturn(testTask);

        biCollectionService.stopCollectionTask(1L);

        verify(baseMapper).updateById(any(BiCollectionTask.class));
    }

    @Test
    @DisplayName("查看任务详情 - 成功")
    void testGetTaskDetail_Success() {
        when(baseMapper.selectById(1L)).thenReturn(testTask);

        BiCollectionTask result = biCollectionService.getTaskDetail(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    @DisplayName("查看任务详情 - 任务不存在")
    void testGetTaskDetail_NotFound() {
        when(baseMapper.selectById(999L)).thenReturn(null);

        assertThrows(BusinessException.class, () -> {
            biCollectionService.getTaskDetail(999L);
        });
    }

    @Test
    @DisplayName("验证 Cron 表达式 - 有效")
    void testValidateCronExpression_Valid() {
        boolean result = biCollectionService.validateCronExpression("0 0 2 * * ?");
        assertTrue(result);
    }

    @Test
    @DisplayName("验证 Cron 表达式 - 无效")
    void testValidateCronExpression_Invalid() {
        boolean result = biCollectionService.validateCronExpression("invalid cron");
        assertFalse(result);
    }
}
