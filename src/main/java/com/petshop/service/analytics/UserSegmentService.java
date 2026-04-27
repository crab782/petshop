package com.petshop.service.analytics;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.analytics.UserSegment;

import java.util.List;
import java.util.Map;

/**
 * 用户分群 Service 接口
 * 负责分群规则引擎、实时分群计算、离线分群计算等功能
 *
 * @author Petshop
 * @since 2026-04-27
 */
public interface UserSegmentService extends IService<UserSegment> {

    /**
     * 创建用户分群
     *
     * @param segmentName  分群名称
     * @param segmentCode  分群代码
     * @param segmentType  分群类型
     * @param description  分群描述
     * @param isDynamic    是否动态分群
     * @param createdBy    创建人 ID
     * @return 分群实体
     */
    UserSegment createSegment(String segmentName, String segmentCode, String segmentType,
                              String description, Boolean isDynamic, Integer createdBy);

    /**
     * 更新用户分群
     *
     * @param id           分群 ID
     * @param segmentName  分群名称
     * @param description  分群描述
     * @return 是否成功
     */
    boolean updateSegment(Integer id, String segmentName, String description);

    /**
     * 删除用户分群
     *
     * @param id 分群 ID
     * @return 是否成功
     */
    boolean deleteSegment(Integer id);

    /**
     * 启用/禁用分群
     *
     * @param id      分群 ID
     * @param enabled 是否启用
     * @return 是否成功
     */
    boolean toggleSegment(Integer id, boolean enabled);

    /**
     * 获取活跃的分群列表
     *
     * @return 分群列表
     */
    List<UserSegment> getActiveSegments();

    /**
     * 根据分群代码获取分群
     *
     * @param segmentCode 分群代码
     * @return 分群实体
     */
    UserSegment getBySegmentCode(String segmentCode);

    /**
     * 获取动态分群列表
     *
     * @return 动态分群列表
     */
    List<UserSegment> getDynamicSegments();

    /**
     * 根据分群类型获取分群列表
     *
     * @param segmentType 分群类型
     * @return 分群列表
     */
    List<UserSegment> getBySegmentType(String segmentType);

    /**
     * 分页查询分群列表
     *
     * @param page        分页参数
     * @param segmentName 分群名称
     * @param segmentType 分群类型
     * @param status      状态
     * @return 分群分页列表
     */
    Page<UserSegment> getSegmentsPage(Page<UserSegment> page, String segmentName,
                                      String segmentType, String status);

    /**
     * 实时分群计算
     * 根据用户行为实时判断用户所属分群
     *
     * @param userId 用户 ID
     * @return 用户所属分群列表
     */
    List<UserSegment> calculateRealtimeSegment(Integer userId);

    /**
     * 离线分群计算
     * 批量计算所有用户的分群归属
     *
     * @param segmentId 分群 ID（如果为 null 则计算所有动态分群）
     * @return 计算的用户数量
     */
    int calculateOfflineSegment(Integer segmentId);

    /**
     * 分群规则引擎
     * 根据规则条件判断用户是否属于某个分群
     *
     * @param userId    用户 ID
     * @param segmentId 分群 ID
     * @return 是否属于该分群
     */
    boolean evaluateSegmentRule(Integer userId, Integer segmentId);

    /**
     * 获取分群用户列表
     *
     * @param segmentId 分群 ID
     * @param page      分页参数
     * @return 用户 ID 列表
     */
    Page<Integer> getSegmentUsers(Integer segmentId, Page<Integer> page);

    /**
     * 添加用户到分群
     *
     * @param segmentId 分群 ID
     * @param userIds   用户 ID 列表
     * @return 是否成功
     */
    boolean addUsersToSegment(Integer segmentId, List<Integer> userIds);

    /**
     * 从分群移除用户
     *
     * @param segmentId 分群 ID
     * @param userIds   用户 ID 列表
     * @return 是否成功
     */
    boolean removeUsersFromSegment(Integer segmentId, List<Integer> userIds);

    /**
     * 更新分群用户数量
     *
     * @param segmentId 分群 ID
     * @return 是否成功
     */
    boolean updateUserCount(Integer segmentId);

    /**
     * 刷新动态分群
     * 定时任务调用，刷新所有动态分群的用户列表
     *
     * @return 刷新的分群数量
     */
    int refreshDynamicSegments();

    /**
     * 获取用户所属分群
     *
     * @param userId 用户 ID
     * @return 分群列表
     */
    List<UserSegment> getUserSegments(Integer userId);

    /**
     * 分群统计分析
     *
     * @return 统计数据
     */
    Map<String, Object> getSegmentStatistics();

    /**
     * 导出分群用户
     *
     * @param segmentId 分群 ID
     * @return 用户 ID 列表
     */
    List<Integer> exportSegmentUsers(Integer segmentId);
}
