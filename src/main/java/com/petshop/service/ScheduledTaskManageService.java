package com.petshop.service;

import com.petshop.entity.ScheduledTask;
import org.springframework.data.domain.Page;

import java.util.Map;

/**
 * 定时任务管理服务接口
 */
public interface ScheduledTaskManageService {

    /**
     * 分页查询定时任务
     *
     * @param keyword  关键字
     * @param type     任务类型
     * @param status   任务状态
     * @param page     页码
     * @param pageSize 每页数量
     * @return 分页结果
     */
    Page<ScheduledTask> getTasks(String keyword, String type, String status, int page, int pageSize);

    /**
     * 根据 ID 查询定时任务
     *
     * @param id 任务 ID
     * @return 定时任务
     */
    ScheduledTask findById(Integer id);

    /**
     * 创建定时任务
     *
     * @param task 任务信息
     * @return 创建后的任务
     */
    ScheduledTask create(ScheduledTask task);

    /**
     * 更新定时任务
     *
     * @param id   任务 ID
     * @param task 任务信息
     * @return 更新后的任务
     */
    ScheduledTask update(Integer id, ScheduledTask task);

    /**
     * 删除定时任务
     *
     * @param id 任务 ID
     */
    void delete(Integer id);

    /**
     * 执行定时任务
     *
     * @param id 任务 ID
     * @return 执行结果
     */
    Map<String, Object> executeTask(Integer id);
}
