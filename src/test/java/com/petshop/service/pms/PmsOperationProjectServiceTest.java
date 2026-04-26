package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.OperationProjectDTO;
import com.petshop.dto.pms.OperationProjectRequest;
import com.petshop.entity.pms.PmsOperationProject;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsOperationProjectMapper;
import com.petshop.service.impl.pms.PmsOperationProjectServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("PMS 运营项目服务测试")
class PmsOperationProjectServiceTest {

    @Mock
    private PmsOperationProjectMapper projectMapper;

    @InjectMocks
    private PmsOperationProjectServiceImpl projectService;

    private PmsOperationProject testProject;
    private OperationProjectRequest request;

    @BeforeEach
    void setUp() {
        testProject = new PmsOperationProject();
        testProject.setId(1);
        testProject.setProjectName("测试项目");
        testProject.setProjectType("promotion");
        testProject.setDescription("测试项目描述");
        testProject.setStartDate(LocalDate.now());
        testProject.setEndDate(LocalDate.now().plusMonths(1));
        testProject.setBudget(new BigDecimal("10000.00"));
        testProject.setStatus("ongoing");
        testProject.setManagerId(1);

        request = new OperationProjectRequest();
        request.setProjectName("测试项目");
        request.setProjectType("promotion");
        request.setDescription("测试项目描述");
        request.setStartDate(LocalDate.now());
        request.setEndDate(LocalDate.now().plusMonths(1));
        request.setBudget(new BigDecimal("10000.00"));
        request.setManagerId(1);
    }

    @Test
    @DisplayName("创建项目 - 成功")
    void testCreate_Success() {
        when(projectMapper.insert(any(PmsOperationProject.class))).thenReturn(1);

        PmsOperationProject result = projectService.create(request);

        assertNotNull(result);
        assertEquals("测试项目", result.getProjectName());
        assertEquals("promotion", result.getProjectType());
        verify(projectMapper, times(1)).insert(any(PmsOperationProject.class));
    }

    @Test
    @DisplayName("根据 ID 查询项目 - 成功")
    void testGetById_Success() {
        when(projectMapper.selectById(1)).thenReturn(testProject);

        PmsOperationProject result = projectService.getById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("测试项目", result.getProjectName());
    }

    @Test
    @DisplayName("根据 ID 查询项目 - 不存在")
    void testGetById_NotFound() {
        when(projectMapper.selectById(1)).thenReturn(null);

        assertThrows(ResourceNotFoundException.class, () -> {
            projectService.getById(1);
        });
    }

    @Test
    @DisplayName("更新项目 - 成功")
    void testUpdate_Success() {
        OperationProjectRequest updateRequest = new OperationProjectRequest();
        updateRequest.setProjectName("更新后的项目");
        updateRequest.setProjectType("activity");
        updateRequest.setDescription("更新后的描述");
        updateRequest.setBudget(new BigDecimal("15000.00"));

        when(projectMapper.selectById(1)).thenReturn(testProject);
        when(projectMapper.updateById(any(PmsOperationProject.class))).thenReturn(1);

        PmsOperationProject result = projectService.update(1, updateRequest);

        assertNotNull(result);
        assertEquals("更新后的项目", result.getProjectName());
        verify(projectMapper, times(1)).updateById(any(PmsOperationProject.class));
    }

    @Test
    @DisplayName("更新项目 - 项目不存在")
    void testUpdate_NotFound() {
        when(projectMapper.selectById(1)).thenReturn(null);

        assertThrows(ResourceNotFoundException.class, () -> {
            projectService.update(1, request);
        });
    }

    @Test
    @DisplayName("删除项目 - 成功")
    void testDelete_Success() {
        when(projectMapper.selectById(1)).thenReturn(testProject);
        when(projectMapper.deleteById(1)).thenReturn(1);

        assertDoesNotThrow(() -> projectService.delete(1));
        verify(projectMapper, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("删除项目 - 项目不存在")
    void testDelete_NotFound() {
        when(projectMapper.selectById(1)).thenReturn(null);

        assertThrows(ResourceNotFoundException.class, () -> {
            projectService.delete(1);
        });
    }

    @Test
    @DisplayName("批量删除项目 - 成功")
    void testBatchDelete_Success() {
        List<Integer> ids = List.of(1, 2, 3);
        when(projectMapper.selectById(1)).thenReturn(new PmsOperationProject());
        when(projectMapper.selectById(2)).thenReturn(new PmsOperationProject());
        when(projectMapper.selectById(3)).thenReturn(new PmsOperationProject());
        when(projectMapper.deleteById(anyInt())).thenReturn(1);

        assertDoesNotThrow(() -> projectService.batchDelete(ids));
        verify(projectMapper, times(3)).deleteById(anyInt());
    }

    @Test
    @DisplayName("更新项目状态 - 成功")
    void testUpdateStatus_Success() {
        when(projectMapper.selectById(1)).thenReturn(testProject);
        when(projectMapper.updateById(any(PmsOperationProject.class))).thenReturn(1);

        assertDoesNotThrow(() -> projectService.updateStatus(1, "completed"));
        verify(projectMapper, times(1)).updateById(any(PmsOperationProject.class));
    }

    @Test
    @DisplayName("完成项目 - 成功")
    void testCompleteProject_Success() {
        when(projectMapper.selectById(1)).thenReturn(testProject);
        when(projectMapper.updateById(any(PmsOperationProject.class))).thenReturn(1);

        assertDoesNotThrow(() -> projectService.completeProject(1, "项目已完成，效果良好"));
        verify(projectMapper, times(1)).updateById(any(PmsOperationProject.class));
    }

    @Test
    @DisplayName("取消项目 - 成功")
    void testCancelProject_Success() {
        when(projectMapper.selectById(1)).thenReturn(testProject);
        when(projectMapper.updateById(any(PmsOperationProject.class))).thenReturn(1);

        assertDoesNotThrow(() -> projectService.cancelProject(1, "因预算不足取消"));
        verify(projectMapper, times(1)).updateById(any(PmsOperationProject.class));
    }

    @Test
    @DisplayName("按状态统计项目数量")
    void testCountByStatus() {
        when(projectMapper.selectCount(any())).thenReturn(10L);

        long result = projectService.countByStatus("ongoing");

        assertEquals(10, result);
    }

    @Test
    @DisplayName("查询进行中的项目")
    void testListOngoingProjects() {
        List<PmsOperationProject> projects = new ArrayList<>();
        projects.add(testProject);
        when(projectMapper.selectList(any())).thenReturn(projects);

        List<PmsOperationProject> result = projectService.listOngoingProjects();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("ongoing", result.get(0).getStatus());
    }

    @Test
    @DisplayName("查询即将开始的项目")
    void testListUpcomingProjects() {
        List<PmsOperationProject> projects = new ArrayList<>();
        projects.add(testProject);
        when(projectMapper.selectList(any())).thenReturn(projects);

        List<PmsOperationProject> result = projectService.listUpcomingProjects(7);

        assertNotNull(result);
        verify(projectMapper, times(1)).selectList(any());
    }

    @Test
    @DisplayName("查询即将结束的项目")
    void testListExpiringProjects() {
        List<PmsOperationProject> projects = new ArrayList<>();
        projects.add(testProject);
        when(projectMapper.selectList(any())).thenReturn(projects);

        List<PmsOperationProject> result = projectService.listExpiringProjects(7);

        assertNotNull(result);
        verify(projectMapper, times(1)).selectList(any());
    }

    @Test
    @DisplayName("分页查询项目列表")
    void testListProjects() {
        Page<PmsOperationProject> mockPage = new Page<>(1, 10);
        mockPage.add(testProject);
        Pageable pageable = PageRequest.of(0, 10);

        when(projectMapper.selectPage(any(Page.class), any())).thenReturn(mockPage);

        Page<PmsOperationProject> result = projectService.listProjects(
            "promotion", "ongoing", LocalDate.now(), LocalDate.now().plusMonths(1), "测试", pageable
        );

        assertNotNull(result);
        assertEquals(1, result.getTotal());
    }

    @Test
    @DisplayName("获取项目概览")
    void testGetProjectOverview() {
        when(projectMapper.selectCount(any())).thenReturn(10L);
        when(projectMapper.selectList(any())).thenReturn(List.of(testProject));

        OperationProjectDTO result = projectService.getProjectOverview();

        assertNotNull(result);
    }

    @Test
    @DisplayName("统计预算使用情况")
    void testGetBudgetStats() {
        when(projectMapper.selectList(any())).thenReturn(List.of(testProject));

        BigDecimal[] result = projectService.getBudgetStats(LocalDate.now(), LocalDate.now().plusMonths(1));

        assertNotNull(result);
        assertEquals(3, result.length);
    }
}
