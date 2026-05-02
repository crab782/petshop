package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.pms.OperationProjectDTO;
import com.petshop.dto.pms.OperationProjectRequest;
import com.petshop.entity.pms.PmsOperationProject;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsOperationProjectMapper;
import com.petshop.service.pms.PmsOperationProjectService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 运营项目服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PmsOperationProjectServiceImpl extends ServiceImpl<PmsOperationProjectMapper, PmsOperationProject> implements PmsOperationProjectService {

    private final PmsOperationProjectMapper projectMapper;

    @Override
    public Page<PmsOperationProject> listProjects(String projectType, String status, LocalDate startDate, 
                                                   LocalDate endDate, String keyword, Pageable pageable) {
        Page<PmsOperationProject> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        
        LambdaQueryWrapper<PmsOperationProject> wrapper = new LambdaQueryWrapper<>();
        if (projectType != null) {
            wrapper.eq(PmsOperationProject::getProjectType, projectType);
        }
        if (status != null) {
            wrapper.eq(PmsOperationProject::getStatus, status);
        }
        if (startDate != null) {
            wrapper.ge(PmsOperationProject::getStartDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsOperationProject::getEndDate, endDate);
        }
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(PmsOperationProject::getProjectName, keyword)
                    .or().like(PmsOperationProject::getDescription, keyword));
        }
        wrapper.orderByDesc(PmsOperationProject::getCreatedAt);
        
        return projectMapper.selectPage(page, wrapper);
    }

    @Override
    public PmsOperationProject getById(Integer id) {
        PmsOperationProject project = projectMapper.selectById(id);
        if (project == null) {
            throw new ResourceNotFoundException("项目不存在");
        }
        return project;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsOperationProject create(OperationProjectRequest request) {
        PmsOperationProject project = new PmsOperationProject();
        project.setProjectName(request.getProjectName());
        project.setProjectType(request.getProjectType());
        project.setDescription(request.getDescription());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());
        project.setBudget(request.getBudget());
        project.setTargetAudience(request.getTargetAudience());
        project.setExpectedResult(request.getExpectedResult());
        project.setStatus("planning");
        project.setManagerId(request.getManagerId());
        
        projectMapper.insert(project);
        log.info("创建运营项目成功，id: {}, name: {}", project.getId(), project.getProjectName());
        return project;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsOperationProject update(Integer id, OperationProjectRequest request) {
        PmsOperationProject project = getById(id);
        
        project.setProjectName(request.getProjectName());
        project.setProjectType(request.getProjectType());
        project.setDescription(request.getDescription());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());
        project.setBudget(request.getBudget());
        if (request.getTargetAudience() != null) {
            project.setTargetAudience(request.getTargetAudience());
        }
        if (request.getExpectedResult() != null) {
            project.setExpectedResult(request.getExpectedResult());
        }
        if (request.getManagerId() != null) {
            project.setManagerId(request.getManagerId());
        }
        
        projectMapper.updateById(project);
        log.info("更新运营项目成功，id: {}, name: {}", id, project.getProjectName());
        return project;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        getById(id);
        projectMapper.deleteById(id);
        log.info("删除运营项目成功，id: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            try {
                delete(id);
            } catch (Exception e) {
                log.error("批量删除项目失败，id: {}, error: {}", id, e.getMessage());
            }
        }
        log.info("批量删除项目完成，总数：{}", ids.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateStatus(Integer id, String status) {
        PmsOperationProject project = getById(id);
        project.setStatus(status);
        projectMapper.updateById(project);
        log.info("更新项目状态成功，id: {}, status: {}", id, status);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeProject(Integer id, String actualResult) {
        PmsOperationProject project = getById(id);
        project.setStatus("completed");
        project.setActualResult(actualResult);
        projectMapper.updateById(project);
        log.info("完成项目成功，id: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancelProject(Integer id, String reason) {
        PmsOperationProject project = getById(id);
        project.setStatus("cancelled");
        project.setDescription(project.getDescription() + " [取消原因：" + reason + "]");
        projectMapper.updateById(project);
        log.info("取消项目成功，id: {}, reason: {}", id, reason);
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<PmsOperationProject> wrapper = new LambdaQueryWrapper<>();
        if (status != null) {
            wrapper.eq(PmsOperationProject::getStatus, status);
        }
        return projectMapper.selectCount(wrapper);
    }

    @Override
    public Map<String, Long> countByProjectType() {
        // 简化实现，实际应该使用 SQL GROUP BY
        return Map.of();
    }

    @Override
    public List<PmsOperationProject> listOngoingProjects() {
        LambdaQueryWrapper<PmsOperationProject> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsOperationProject::getStatus, "ongoing");
        return projectMapper.selectList(wrapper);
    }

    @Override
    public List<PmsOperationProject> listUpcomingProjects(int days) {
        LambdaQueryWrapper<PmsOperationProject> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsOperationProject::getStatus, "planning")
               .le(PmsOperationProject::getStartDate, LocalDate.now().plusDays(days));
        return projectMapper.selectList(wrapper);
    }

    @Override
    public List<PmsOperationProject> listExpiringProjects(int days) {
        LambdaQueryWrapper<PmsOperationProject> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(PmsOperationProject::getStatus, "ongoing", "planning")
               .le(PmsOperationProject::getEndDate, LocalDate.now().plusDays(days));
        return projectMapper.selectList(wrapper);
    }

    @Override
    public OperationProjectDTO getProjectOverview() {
        OperationProjectDTO dto = new OperationProjectDTO();
        dto.setTotalCount(projectMapper.selectCount(new LambdaQueryWrapper<>()));
        dto.setOngoingCount(countByStatus("ongoing"));
        dto.setCompletedCount(countByStatus("completed"));
        dto.setPlanningCount(countByStatus("planning"));
        return dto;
    }

    @Override
    public BigDecimal[] getBudgetStats(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PmsOperationProject> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PmsOperationProject::getStartDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsOperationProject::getEndDate, endDate);
        }
        
        List<PmsOperationProject> projects = projectMapper.selectList(wrapper);
        
        BigDecimal totalBudget = BigDecimal.ZERO;
        BigDecimal usedBudget = BigDecimal.ZERO;
        
        for (PmsOperationProject project : projects) {
            if (project.getBudget() != null) {
                totalBudget = totalBudget.add(project.getBudget());
                if ("completed".equals(project.getStatus()) || "ongoing".equals(project.getStatus())) {
                    usedBudget = usedBudget.add(project.getBudget().multiply(new BigDecimal("0.8")));
                }
            }
        }
        
        return new BigDecimal[]{totalBudget, usedBudget, totalBudget.subtract(usedBudget)};
    }
}
