package com.petshop.service.analytics.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.analytics.AnalyticsEvent;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.analytics.AnalyticsEventMapper;
import com.petshop.service.analytics.AnalyticsEventService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

/**
 * 埋点事件 Service 实现类
 *
 * @author Petshop
 * @since 2026-04-27
 */
@Slf4j
@Service
public class AnalyticsEventServiceImpl extends ServiceImpl<AnalyticsEventMapper, AnalyticsEvent>
        implements AnalyticsEventService {

    @Autowired
    private AnalyticsEventMapper analyticsEventMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean trackEvent(AnalyticsEvent event) {
        try {
            log.info("接收埋点事件，eventType: {}, eventName: {}", event.getEventType(), event.getEventName());

            if (!validateEvent(event)) {
                log.warn("埋点事件验证失败：{}", event);
                return false;
            }

            if (event.getEventTime() == null) {
                event.setEventTime(LocalDateTime.now());
            }

            int result = analyticsEventMapper.insert(event);
            log.info("埋点事件保存成功，ID: {}", event.getId());

            return result > 0;
        } catch (Exception e) {
            log.error("接收埋点事件失败", e);
            throw new BusinessException("接收埋点事件失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchTrackEvents(List<AnalyticsEvent> events) {
        try {
            log.info("批量接收埋点事件，数量: {}", events.size());

            List<AnalyticsEvent> validEvents = events.stream()
                    .filter(this::validateEvent)
                    .peek(event -> {
                        if (event.getEventTime() == null) {
                            event.setEventTime(LocalDateTime.now());
                        }
                    })
                    .collect(Collectors.toList());

            if (validEvents.isEmpty()) {
                log.warn("没有有效的埋点事件");
                return 0;
            }

            for (AnalyticsEvent event : validEvents) {
                analyticsEventMapper.insert(event);
            }

            log.info("批量保存埋点事件成功，数量: {}", validEvents.size());
            return validEvents.size();
        } catch (Exception e) {
            log.error("批量接收埋点事件失败", e);
            throw new BusinessException("批量接收埋点事件失败：" + e.getMessage());
        }
    }

    @Override
    public boolean validateEvent(AnalyticsEvent event) {
        if (event == null) {
            return false;
        }

        if (StrUtil.isBlank(event.getEventType())) {
            log.warn("事件类型不能为空");
            return false;
        }

        if (StrUtil.isBlank(event.getEventName())) {
            log.warn("事件名称不能为空");
            return false;
        }

        if (event.getUserId() == null && StrUtil.isBlank(event.getSessionId())) {
            log.warn("用户ID和会话ID至少需要一个");
            return false;
        }

        return true;
    }

    @Override
    @Async
    public boolean asyncWriteEvents(List<AnalyticsEvent> events) {
        try {
            log.info("异步写入埋点数据，数量: {}", events.size());
            return batchTrackEvents(events) > 0;
        } catch (Exception e) {
            log.error("异步写入埋点数据失败", e);
            return false;
        }
    }

    @Override
    public List<AnalyticsEvent> getUserEvents(Integer userId, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("查询用户事件列表，userId: {}, startTime: {}, endTime: {}", userId, startTime, endTime);

        LambdaQueryWrapper<AnalyticsEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsEvent::getUserId, userId)
                .ge(startTime != null, AnalyticsEvent::getEventTime, startTime)
                .le(endTime != null, AnalyticsEvent::getEventTime, endTime)
                .orderByDesc(AnalyticsEvent::getEventTime);

        return analyticsEventMapper.selectList(wrapper);
    }

    @Override
    public List<AnalyticsEvent> getSessionEvents(String sessionId) {
        log.info("查询会话事件列表，sessionId: {}", sessionId);

        LambdaQueryWrapper<AnalyticsEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsEvent::getSessionId, sessionId)
                .orderByAsc(AnalyticsEvent::getEventTime);

        return analyticsEventMapper.selectList(wrapper);
    }

    @Override
    public Page<AnalyticsEvent> getEventsPage(Page<AnalyticsEvent> page, String eventType, Integer userId,
                                               LocalDateTime startTime, LocalDateTime endTime) {
        log.info("分页查询事件列表，page: {}, eventType: {}, userId: {}", page.getCurrent(), eventType, userId);

        LambdaQueryWrapper<AnalyticsEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StrUtil.isNotBlank(eventType), AnalyticsEvent::getEventType, eventType)
                .eq(userId != null, AnalyticsEvent::getUserId, userId)
                .ge(startTime != null, AnalyticsEvent::getEventTime, startTime)
                .le(endTime != null, AnalyticsEvent::getEventTime, endTime)
                .orderByDesc(AnalyticsEvent::getEventTime);

        return analyticsEventMapper.selectPage(page, wrapper);
    }

    @Override
    public List<Map<String, Object>> countByEventType(Integer userId, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("按事件类型统计，userId: {}", userId);
        return analyticsEventMapper.countByEventType(userId, startTime, endTime);
    }

    @Override
    public List<Map<String, Object>> countByDate(Integer userId, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("按日期统计事件数量，userId: {}", userId);
        return analyticsEventMapper.countByDate(userId, startTime, endTime);
    }

    @Override
    public Long countDistinctUsers(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计活跃用户数，startTime: {}, endTime: {}", startTime, endTime);
        return analyticsEventMapper.countDistinctUsers(startTime, endTime);
    }

    @Override
    public List<Map<String, Object>> topEventsByType(String eventType, LocalDateTime startTime,
                                                      LocalDateTime endTime, Integer limit) {
        log.info("获取热门事件，eventType: {}, limit: {}", eventType, limit);
        return analyticsEventMapper.topEventsByType(eventType, startTime, endTime, limit);
    }

    @Override
    public Long countByUserIdAndEventType(Integer userId, String eventType) {
        log.info("统计用户特定事件类型数量，userId: {}, eventType: {}", userId, eventType);
        return analyticsEventMapper.countByUserIdAndEventType(userId, eventType);
    }

    @Override
    public List<Map<String, Object>> topViewedProducts(LocalDateTime startTime, LocalDateTime endTime, Integer limit) {
        log.info("获取浏览最多的商品，limit: {}", limit);
        return analyticsEventMapper.topViewedProducts(startTime, endTime, limit);
    }

    @Override
    public List<Map<String, Object>> getUserBehaviorPath(Integer userId, String sessionId) {
        log.info("获取用户行为路径，userId: {}, sessionId: {}", userId, sessionId);

        List<AnalyticsEvent> events;
        if (StrUtil.isNotBlank(sessionId)) {
            events = getSessionEvents(sessionId);
        } else if (userId != null) {
            events = getUserEvents(userId, LocalDateTime.now().minusDays(7), LocalDateTime.now());
        } else {
            return new ArrayList<>();
        }

        return events.stream()
                .map(event -> {
                    Map<String, Object> pathNode = new HashMap<>();
                    pathNode.put("eventType", event.getEventType());
                    pathNode.put("eventName", event.getEventName());
                    pathNode.put("eventTime", event.getEventTime());
                    pathNode.put("pageUrl", event.getPageUrl());
                    pathNode.put("pageTitle", event.getPageTitle());
                    return pathNode;
                })
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> analyzeFunnel(List<String> funnelSteps, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计事件漏斗，steps: {}", funnelSteps);

        Map<String, Object> result = new LinkedHashMap<>();
        if (funnelSteps == null || funnelSteps.isEmpty()) {
            return result;
        }

        Long previousCount = null;
        for (int i = 0; i < funnelSteps.size(); i++) {
            String stepName = funnelSteps.get(i);
            LambdaQueryWrapper<AnalyticsEvent> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(AnalyticsEvent::getEventName, stepName)
                    .ge(startTime != null, AnalyticsEvent::getEventTime, startTime)
                    .le(endTime != null, AnalyticsEvent::getEventTime, endTime);

            Long count = analyticsEventMapper.selectCount(wrapper);

            Map<String, Object> stepData = new HashMap<>();
            stepData.put("stepName", stepName);
            stepData.put("count", count);

            if (previousCount != null && previousCount > 0) {
                double conversionRate = (count.doubleValue() / previousCount.doubleValue()) * 100;
                stepData.put("conversionRate", String.format("%.2f%%", conversionRate));
            } else {
                stepData.put("conversionRate", "100.00%");
            }

            result.put("step_" + (i + 1), stepData);
            previousCount = count;
        }

        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int cleanExpiredEvents(LocalDateTime beforeTime) {
        log.info("清理过期事件数据，beforeTime: {}", beforeTime);

        LambdaQueryWrapper<AnalyticsEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.lt(AnalyticsEvent::getEventTime, beforeTime);

        int deletedCount = analyticsEventMapper.delete(wrapper);
        log.info("清理过期事件数据完成，删除记录数: {}", deletedCount);

        return deletedCount;
    }
}
