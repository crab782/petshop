package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ProjectTaskDTO;
import com.petshop.dto.pms.ProjectTaskRequest;
import com.petshop.entity.pms.PmsProjectTask;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 项目任务服务接口
 * 用于管理运营项目的具体任务分解和执行
 */
public interface PmsProjectTaskService extends IService<PmsProjectTask> {

    /**
     * 分页查询项目任务列表
     *
     * @param projectId 项目 ID
     * @param assigneeId 执行人 ID
     * @param status 任务状态
     * @param priority 优先级
     * @param pageable 分页参数
     * @return 任务列表分页数据
     */
    Page<PmsProjectTask> listTasks(Integer projectId, Integer assigneeId, String status, String priority, Pageable pageable);

    /**
     * 根据 ID 查询任务详情
     *
     * @param id 任务 ID
     * @return 任务详情
     */
    PmsProjectTask getById(Integer id);

    /**
     * 创建项目任务
     *
     * @param request 任务请求
     * @return 创建的任务
     */
    PmsProjectTask create(ProjectTaskRequest request);

    /**
     * 更新项目任务
     *
     * @param id 任务 ID
     * @param request 任务请求
     * @return 更新后的任务
     */
    PmsProjectTask update(Integer id, ProjectTaskRequest request);

    /**
     * 删除项目任务
     *
     * @param id 任务 ID
     */
    void delete(Integer id);

    /**
     * 批量删除任务
     *
     * @param ids 任务 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 更新任务状态
     *
     * @param id 任务 ID
     * @param status 状态
     */
    void updateStatus(Integer id, String status);

    /**
     * 完成任务
     *
     * @param id 任务 ID
     */
    void completeTask(Integer id);

    /**
     * 分配任务
     *
     * @param id 任务 ID
     * @param assigneeId 执行人 ID
     */
    void assignTask(Integer id, Integer assigneeId);

    /**
     * 更新任务优先级
     *
     * @param id 任务 ID
     * @param priority 优先级
     */
    void updatePriority(Integer id, String priority);

    /**
     * 统计任务数量
     *
     * @param projectId 项目 ID
     * @param status 状态
     * @return 任务数量
     */
    long countByProjectAndStatus(Integer projectId, String status);

    /**
     * 统计各状态任务数量
     *
     * @param projectId 项目 ID
     * @return 状态 - 数量映射
     */
    Map<String, Long> countByStatus(Integer projectId);

    /**
     * 统计各优先级任务数量
     *
     * @param projectId 项目 ID
     * @return 优先级 - 数量映射
     */
    Map<String, Long> countByPriority(Integer projectId);

    /**
     * 查询待处理任务
     *
     * @param assigneeId 执行人 ID
     * @return 待处理任务列表
     */
    List<PmsProjectTask> listPendingTasks(Integer assigneeId);

    /**
     * 查询逾期任务
     *
     * @param projectId 项目 ID
     * @return 逾期任务列表
     */
    List<PmsProjectTask> listOverdueTasks(Integer projectId);

    /**
     * 查询今日到期任务
     *
     * @param assigneeId 执行人 ID
     * @return 今日到期任务列表
     */
    List<PmsProjectTask> listDueTodayTasks(Integer assigneeId);

    /**
     * 获取任务概览数据
     *
     * @param projectId 项目 ID
     * @return 任务概览 DTO
     */
    ProjectTaskDTO getTaskOverview(Integer projectId);

    /**
     * 计算任务完成率
     *
     * @param projectId 项目 ID
     * @return 完成率（0-1 之间的小数）
     */
    Double calculateCompletionRate(Integer projectId);
}
