package com.petshop.service.analytics;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.analytics.AnalyticsEvent;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 埋点事件 Service 接口
 * 负责埋点数据接收、验证、存储、查询和统计等功能
 *
 * @author Petshop
 * @since 2026-04-27
 */
public interface AnalyticsEventService extends IService<AnalyticsEvent> {

    /**
     * 接收埋点事件
     *
     * @param event 埋点事件数据
     * @return 是否成功
     */
    boolean trackEvent(AnalyticsEvent event);

    /**
     * 批量接收埋点事件
     *
     * @param events 埋点事件列表
     * @return 成功接收的数量
     */
    int batchTrackEvents(List<AnalyticsEvent> events);

    /**
     * 验证埋点事件数据
     *
     * @param event 埋点事件数据
     * @return 是否有效
     */
    boolean validateEvent(AnalyticsEvent event);

    /**
     * 异步写入埋点数据
     *
     * @param events 埋点事件列表
     * @return 是否成功
     */
    boolean asyncWriteEvents(List<AnalyticsEvent> events);

    /**
     * 查询用户事件列表
     *
     * @param userId    用户 ID
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 事件列表
     */
    List<AnalyticsEvent> getUserEvents(Integer userId, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 查询会话事件列表
     *
     * @param sessionId 会话 ID
     * @return 事件列表
     */
    List<AnalyticsEvent> getSessionEvents(String sessionId);

    /**
     * 分页查询事件列表
     *
     * @param page      分页参数
     * @param eventType 事件类型
     * @param userId    用户 ID
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 事件分页列表
     */
    Page<AnalyticsEvent> getEventsPage(Page<AnalyticsEvent> page, String eventType, Integer userId,
                                       LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按事件类型统计
     *
     * @param userId    用户 ID
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计结果（事件类型和数量）
     */
    List<Map<String, Object>> countByEventType(Integer userId, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按日期统计事件数量
     *
     * @param userId    用户 ID
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计结果（日期和数量）
     */
    List<Map<String, Object>> countByDate(Integer userId, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 统计活跃用户数
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 活跃用户数
     */
    Long countDistinctUsers(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 获取热门事件
     *
     * @param eventType 事件类型
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @param limit     限制数量
     * @return 热门事件列表
     */
    List<Map<String, Object>> topEventsByType(String eventType, LocalDateTime startTime,
                                               LocalDateTime endTime, Integer limit);

    /**
     * 统计用户特定事件类型数量
     *
     * @param userId    用户 ID
     * @param eventType 事件类型
     * @return 事件数量
     */
    Long countByUserIdAndEventType(Integer userId, String eventType);

    /**
     * 获取浏览最多的商品
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @param limit     限制数量
     * @return 商品浏览排行
     */
    List<Map<String, Object>> topViewedProducts(LocalDateTime startTime, LocalDateTime endTime, Integer limit);

    /**
     * 获取用户行为路径
     *
     * @param userId    用户 ID
     * @param sessionId 会话 ID
     * @return 行为路径
     */
    List<Map<String, Object>> getUserBehaviorPath(Integer userId, String sessionId);

    /**
     * 统计事件漏斗
     *
     * @param funnelSteps 漏斗步骤（事件名称列表）
     * @param startTime   开始时间
     * @param endTime     结束时间
     * @return 漏斗统计结果
     */
    Map<String, Object> analyzeFunnel(List<String> funnelSteps, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 清理过期事件数据
     *
     * @param beforeTime 清理此时间之前的数据
     * @return 清理的记录数
     */
    int cleanExpiredEvents(LocalDateTime beforeTime);
}
