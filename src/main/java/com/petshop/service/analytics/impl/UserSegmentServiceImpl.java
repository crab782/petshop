package com.petshop.service.analytics.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.analytics.UserSegment;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.analytics.UserSegmentMapper;
import com.petshop.service.analytics.AnalyticsEventService;
import com.petshop.service.analytics.UserSegmentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * 用户分群 Service 实现类
 *
 * @author Petshop
 * @since 2026-04-27
 */
@Slf4j
@Service
public class UserSegmentServiceImpl extends ServiceImpl<UserSegmentMapper, UserSegment>
        implements UserSegmentService {

    @Autowired
    private UserSegmentMapper userSegmentMapper;

    @Autowired
    private AnalyticsEventService analyticsEventService;

    private static final Map<Integer, Set<Integer>> SEGMENT_USER_CACHE = new ConcurrentHashMap<>();

    @Override
    @Transactional(rollbackFor = Exception.class)
    public UserSegment createSegment(String segmentName, String segmentCode, String segmentType,
                                      String description, Boolean isDynamic, Integer createdBy) {
        try {
            log.info("创建用户分群，segmentName: {}, segmentCode: {}", segmentName, segmentCode);

            UserSegment existingSegment = userSegmentMapper.selectBySegmentCode(segmentCode);
            if (existingSegment != null) {
                throw new BusinessException("分群代码已存在：" + segmentCode);
            }

            UserSegment segment = new UserSegment();
            segment.setSegmentName(segmentName);
            segment.setSegmentCode(segmentCode);
            segment.setSegmentType(segmentType);
            segment.setDescription(description);
            segment.setUserCount(0);
            segment.setStatus("active");
            segment.setIsDynamic(isDynamic != null ? isDynamic : false);
            segment.setCreatedBy(createdBy);
            segment.setCreatedAt(LocalDateTime.now());
            segment.setUpdatedAt(LocalDateTime.now());

            userSegmentMapper.insert(segment);
            log.info("用户分群创建成功，ID: {}", segment.getId());

            return segment;
        } catch (Exception e) {
            log.error("创建用户分群失败", e);
            throw new BusinessException("创建用户分群失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateSegment(Integer id, String segmentName, String description) {
        try {
            log.info("更新用户分群，ID: {}", id);

            UserSegment segment = userSegmentMapper.selectById(id);
            if (segment == null) {
                throw new BusinessException("分群不存在");
            }

            if (StrUtil.isNotBlank(segmentName)) {
                segment.setSegmentName(segmentName);
            }
            if (description != null) {
                segment.setDescription(description);
            }
            segment.setUpdatedAt(LocalDateTime.now());

            int result = userSegmentMapper.updateById(segment);
            log.info("用户分群更新成功");

            return result > 0;
        } catch (Exception e) {
            log.error("更新用户分群失败", e);
            throw new BusinessException("更新用户分群失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteSegment(Integer id) {
        try {
            log.info("删除用户分群，ID: {}", id);

            int result = userSegmentMapper.deleteById(id);
            SEGMENT_USER_CACHE.remove(id);

            log.info("用户分群删除成功");
            return result > 0;
        } catch (Exception e) {
            log.error("删除用户分群失败", e);
            throw new BusinessException("删除用户分群失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean toggleSegment(Integer id, boolean enabled) {
        try {
            log.info("切换分群状态，ID: {}, enabled: {}", id, enabled);

            UserSegment segment = userSegmentMapper.selectById(id);
            if (segment == null) {
                throw new BusinessException("分群不存在");
            }

            segment.setStatus(enabled ? "active" : "disabled");
            segment.setUpdatedAt(LocalDateTime.now());

            int result = userSegmentMapper.updateById(segment);
            log.info("分群状态切换成功");

            return result > 0;
        } catch (Exception e) {
            log.error("切换分群状态失败", e);
            throw new BusinessException("切换分群状态失败：" + e.getMessage());
        }
    }

    @Override
    public List<UserSegment> getActiveSegments() {
        return userSegmentMapper.selectActiveSegments();
    }

    @Override
    public UserSegment getBySegmentCode(String segmentCode) {
        return userSegmentMapper.selectBySegmentCode(segmentCode);
    }

    @Override
    public List<UserSegment> getDynamicSegments() {
        return userSegmentMapper.selectDynamicSegments();
    }

    @Override
    public List<UserSegment> getBySegmentType(String segmentType) {
        return userSegmentMapper.selectBySegmentType(segmentType);
    }

    @Override
    public Page<UserSegment> getSegmentsPage(Page<UserSegment> page, String segmentName,
                                              String segmentType, String status) {
        log.info("分页查询分群列表，page: {}", page.getCurrent());

        LambdaQueryWrapper<UserSegment> wrapper = new LambdaQueryWrapper<>();
        wrapper.like(StrUtil.isNotBlank(segmentName), UserSegment::getSegmentName, segmentName)
                .eq(StrUtil.isNotBlank(segmentType), UserSegment::getSegmentType, segmentType)
                .eq(StrUtil.isNotBlank(status), UserSegment::getStatus, status)
                .orderByAsc(UserSegment::getSortOrder)
                .orderByDesc(UserSegment::getCreatedAt);

        return userSegmentMapper.selectPage(page, wrapper);
    }

    @Override
    public List<UserSegment> calculateRealtimeSegment(Integer userId) {
        log.info("实时分群计算，userId: {}", userId);

        List<UserSegment> activeSegments = getActiveSegments();
        List<UserSegment> userSegments = new ArrayList<>();

        for (UserSegment segment : activeSegments) {
            if (evaluateSegmentRule(userId, segment.getId())) {
                userSegments.add(segment);
            }
        }

        log.info("用户 {} 属于 {} 个分群", userId, userSegments.size());
        return userSegments;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int calculateOfflineSegment(Integer segmentId) {
        log.info("离线分群计算，segmentId: {}", segmentId);

        List<UserSegment> segments;
        if (segmentId != null) {
            UserSegment segment = userSegmentMapper.selectById(segmentId);
            if (segment == null) {
                return 0;
            }
            segments = Collections.singletonList(segment);
        } else {
            segments = getDynamicSegments();
        }

        int totalCalculated = 0;
        for (UserSegment segment : segments) {
            int calculated = calculateSegmentUsers(segment);
            totalCalculated += calculated;
        }

        log.info("离线分群计算完成，计算用户数: {}", totalCalculated);
        return totalCalculated;
    }

    private int calculateSegmentUsers(UserSegment segment) {
        log.info("计算分群用户，segmentId: {}, segmentName: {}", segment.getId(), segment.getSegmentName());

        Set<Integer> matchedUserIds = new HashSet<>();

        // TODO: 根据分群规则查询符合条件的用户
        // 这里需要根据实际的分群规则引擎来实现
        // 示例：基于用户行为的简单分群逻辑
        if ("behavior".equals(segment.getSegmentType())) {
            // 查询最近30天活跃用户
            LocalDateTime startTime = LocalDateTime.now().minusDays(30);
            LocalDateTime endTime = LocalDateTime.now();
            Long activeUserCount = analyticsEventService.countDistinctUsers(startTime, endTime);
            // 这里简化处理，实际应该查询具体的用户ID列表
        }

        updateUserCount(segment.getId());

        return matchedUserIds.size();
    }

    @Override
    public boolean evaluateSegmentRule(Integer userId, Integer segmentId) {
        log.info("分群规则评估，userId: {}, segmentId: {}", userId, segmentId);

        UserSegment segment = userSegmentMapper.selectById(segmentId);
        if (segment == null || !"active".equals(segment.getStatus())) {
            return false;
        }

        // TODO: 实现具体的分群规则引擎
        // 这里需要根据 segment 的规则配置来判断用户是否符合条件
        // 示例规则：
        // - 活跃用户：最近30天有登录
        // - 高价值用户：累计消费金额 > 1000
        // - 新用户：注册时间 < 7天

        return true;
    }

    @Override
    public Page<Integer> getSegmentUsers(Integer segmentId, Page<Integer> page) {
        log.info("获取分群用户列表，segmentId: {}", segmentId);

        // TODO: 从 user_segment_relation 表查询用户列表
        // 这里需要实现分页查询逻辑

        return page;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addUsersToSegment(Integer segmentId, List<Integer> userIds) {
        try {
            log.info("添加用户到分群，segmentId: {}, 用户数: {}", segmentId, userIds.size());

            // TODO: 批量插入 user_segment_relation 表

            updateUserCount(segmentId);

            return true;
        } catch (Exception e) {
            log.error("添加用户到分群失败", e);
            throw new BusinessException("添加用户到分群失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean removeUsersFromSegment(Integer segmentId, List<Integer> userIds) {
        try {
            log.info("从分群移除用户，segmentId: {}, 用户数: {}", segmentId, userIds.size());

            // TODO: 从 user_segment_relation 表删除记录

            updateUserCount(segmentId);

            return true;
        } catch (Exception e) {
            log.error("从分群移除用户失败", e);
            throw new BusinessException("从分群移除用户失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateUserCount(Integer segmentId) {
        log.info("更新分群用户数量，segmentId: {}", segmentId);

        // TODO: 统计 user_segment_relation 表中的用户数量
        int userCount = 0;

        int result = userSegmentMapper.updateUserCount(segmentId, userCount);
        return result > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int refreshDynamicSegments() {
        log.info("刷新动态分群");

        List<UserSegment> dynamicSegments = getDynamicSegments();
        int refreshedCount = 0;

        for (UserSegment segment : dynamicSegments) {
            try {
                calculateSegmentUsers(segment);
                segment.setLastRefreshTime(LocalDateTime.now());
                userSegmentMapper.updateById(segment);
                refreshedCount++;
            } catch (Exception e) {
                log.error("刷新分群失败，segmentId: {}", segment.getId(), e);
            }
        }

        log.info("动态分群刷新完成，刷新数量: {}", refreshedCount);
        return refreshedCount;
    }

    @Override
    public List<UserSegment> getUserSegments(Integer userId) {
        log.info("获取用户所属分群，userId: {}", userId);

        // TODO: 从 user_segment_relation 表查询用户所属的分群
        // 这里简化处理，返回实时计算的分群

        return calculateRealtimeSegment(userId);
    }

    @Override
    public Map<String, Object> getSegmentStatistics() {
        log.info("获取分群统计数据");

        Map<String, Object> statistics = new HashMap<>();

        Long totalSegments = userSegmentMapper.countActiveSegments();
        statistics.put("totalSegments", totalSegments);

        List<UserSegment> activeSegments = getActiveSegments();
        statistics.put("activeSegments", activeSegments.size());

        List<UserSegment> dynamicSegments = getDynamicSegments();
        statistics.put("dynamicSegments", dynamicSegments.size());

        Map<String, Long> typeCount = activeSegments.stream()
                .collect(Collectors.groupingBy(UserSegment::getSegmentType, Collectors.counting()));
        statistics.put("typeDistribution", typeCount);

        return statistics;
    }

    @Override
    public List<Integer> exportSegmentUsers(Integer segmentId) {
        log.info("导出分群用户，segmentId: {}", segmentId);

        // TODO: 从 user_segment_relation 表查询所有用户ID

        return new ArrayList<>();
    }
}
