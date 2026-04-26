package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsProjectTask;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 项目任务 Mapper 接口
 * 用于管理运营项目任务
 */
@Mapper
public interface PmsProjectTaskMapper extends BaseMapper<PmsProjectTask> {

    /**
     * 根据项目 ID 查询任务
     * @param projectId 项目 ID
     * @return 任务列表
     */
    @Select("SELECT * FROM pms_project_task WHERE project_id = #{projectId} ORDER BY created_at DESC")
    List<PmsProjectTask> selectByProjectId(@Param("projectId") Integer projectId);

    /**
     * 根据负责人查询任务
     * @param assigneeId 负责人 ID
     * @return 任务列表
     */
    @Select("SELECT * FROM pms_project_task WHERE assignee_id = #{assigneeId} ORDER BY created_at DESC")
    List<PmsProjectTask> selectByAssigneeId(@Param("assigneeId") Integer assigneeId);

    /**
     * 根据任务状态查询
     * @param status 状态
     * @return 任务列表
     */
    @Select("SELECT * FROM pms_project_task WHERE status = #{status} ORDER BY created_at DESC")
    List<PmsProjectTask> selectByStatus(@Param("status") String status);

    /**
     * 根据优先级查询
     * @param priority 优先级
     * @return 任务列表
     */
    @Select("SELECT * FROM pms_project_task WHERE priority = #{priority} ORDER BY created_at DESC")
    List<PmsProjectTask> selectByPriority(@Param("priority") String priority);

    /**
     * 查询待开始的任务
     * @return 任务列表
     */
    @Select("SELECT * FROM pms_project_task WHERE status = 'pending' ORDER BY created_at ASC")
    List<PmsProjectTask> selectPendingTasks();

    /**
     * 查询进行中的任务
     * @return 任务列表
     */
    @Select("SELECT * FROM pms_project_task WHERE status = 'in_progress' ORDER BY created_at DESC")
    List<PmsProjectTask> selectInProgressTasks();

    /**
     * 查询逾期的任务
     * @param currentTime 当前时间
     * @return 任务列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_project_task " +
            "WHERE status != 'completed' " +
            "AND due_date &lt; #{currentTime} " +
            "ORDER BY due_date ASC" +
            "</script>")
    List<PmsProjectTask> selectOverdueTasks(@Param("currentTime") LocalDateTime currentTime);

    /**
     * 查询子任务
     * @param parentTaskId 父任务 ID
     * @return 子任务列表
     */
    @Select("SELECT * FROM pms_project_task WHERE parent_task_id = #{parentTaskId} ORDER BY created_at ASC")
    List<PmsProjectTask> selectSubTasks(@Param("parentTaskId") Integer parentTaskId);

    /**
     * 统计任务数量
     * @param projectId 项目 ID
     * @param status 状态
     * @return 任务数量
     */
    @Select("SELECT COUNT(*) FROM pms_project_task WHERE project_id = #{projectId} AND status = #{status}")
    Integer countByProjectAndStatus(@Param("projectId") Integer projectId, @Param("status") String status);

    /**
     * 统计任务完成率
     * @param projectId 项目 ID
     * @return 完成率
     */
    @Select("<script>" +
            "SELECT COUNT(CASE WHEN status = 'completed' THEN 1 END) * 1.0 / COUNT(*) " +
            "FROM pms_project_task WHERE project_id = #{projectId}" +
            "</script>")
    Double calculateTaskCompletionRate(@Param("projectId") Integer projectId);
}
