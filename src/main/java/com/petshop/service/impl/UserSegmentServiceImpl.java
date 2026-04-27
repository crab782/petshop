package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.UserSegmentResult;
import com.petshop.dto.UserSegmentRule;
import com.petshop.entity.Appointment;
import com.petshop.entity.Pet;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.User;
import com.petshop.entity.UserSegment;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.PetMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.UserSegmentMapper;
import com.petshop.service.UserSegmentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class UserSegmentServiceImpl implements UserSegmentService {

    private static final Logger logger = LoggerFactory.getLogger(UserSegmentServiceImpl.class);

    private static final BigDecimal HIGH_VALUE_THRESHOLD = new BigDecimal("5000");
    private static final int HIGH_FREQUENCY_THRESHOLD = 10;
    private static final int CHURN_RISK_DAYS_THRESHOLD = 30;
    private static final int CONSUMPTION_INTERVAL_THRESHOLD = 60;

    @Resource
    private UserMapper userMapper;

    @Resource
    private ProductOrderMapper productOrderMapper;

    @Resource
    private AppointmentMapper appointmentMapper;

    @Resource
    private PetMapper petMapper;

    @Resource
    private UserSegmentMapper userSegmentMapper;

    @Override
    public List<UserSegmentResult> identifyHighValueUsers() {
        UserSegmentRule defaultRule = UserSegmentRule.builder()
                .ruleName("高价值用户识别")
                .ruleType("high_value")
                .minConsumptionAmount(HIGH_VALUE_THRESHOLD)
                .minConsumptionCount(HIGH_FREQUENCY_THRESHOLD)
                .minPetCount(1)
                .minActivityScore(60)
                .build();
        return identifyHighValueUsers(defaultRule);
    }

    @Override
    public List<UserSegmentResult> identifyHighValueUsers(UserSegmentRule rule) {
        logger.info("开始识别高价值用户，规则: {}", rule.getRuleName());

        List<User> allUsers = userMapper.selectList(
                new LambdaQueryWrapper<User>().eq(User::getStatus, "active")
        );

        List<UserSegmentResult> highValueUsers = new ArrayList<>();

        for (User user : allUsers) {
            UserSegmentResult result = buildUserSegmentResult(user, "high_value", "高价值用户");

            calculateUserMetrics(result);

            int valueScore = calculateUserValueScore(user.getId());
            result.setValueScore(BigDecimal.valueOf(valueScore));

            boolean isHighValue = evaluateHighValueRule(result, rule);

            if (isHighValue) {
                result.setReason(buildHighValueReason(result, rule));
                highValueUsers.add(result);
            }
        }

        highValueUsers.sort((a, b) -> b.getValueScore().compareTo(a.getValueScore()));

        logger.info("识别到 {} 个高价值用户", highValueUsers.size());
        return highValueUsers;
    }

    @Override
    public List<UserSegmentResult> identifyChurnRiskUsers() {
        UserSegmentRule defaultRule = UserSegmentRule.builder()
                .ruleName("流失风险用户识别")
                .ruleType("churn_risk")
                .minInactiveDays(CHURN_RISK_DAYS_THRESHOLD)
                .minConsumptionIntervalDays(CONSUMPTION_INTERVAL_THRESHOLD)
                .build();
        return identifyChurnRiskUsers(defaultRule);
    }

    @Override
    public List<UserSegmentResult> identifyChurnRiskUsers(UserSegmentRule rule) {
        logger.info("开始识别流失风险用户，规则: {}", rule.getRuleName());

        List<User> allUsers = userMapper.selectList(
                new LambdaQueryWrapper<User>().eq(User::getStatus, "active")
        );

        List<UserSegmentResult> churnRiskUsers = new ArrayList<>();

        for (User user : allUsers) {
            UserSegmentResult result = buildUserSegmentResult(user, "churn_risk", "流失风险用户");

            calculateUserMetrics(result);

            int churnRiskScore = calculateChurnRiskScore(user.getId());
            result.setChurnRiskScore(churnRiskScore);
            result.setRiskLevel(determineRiskLevel(churnRiskScore));

            boolean isChurnRisk = evaluateChurnRiskRule(result, rule);

            if (isChurnRisk) {
                result.setReason(buildChurnRiskReason(result, rule));
                churnRiskUsers.add(result);
            }
        }

        churnRiskUsers.sort((a, b) -> Integer.compare(b.getChurnRiskScore(), a.getChurnRiskScore()));

        logger.info("识别到 {} 个流失风险用户", churnRiskUsers.size());
        return churnRiskUsers;
    }

    @Override
    @Transactional
    public UserSegment createSegment(UserSegment segment) {
        logger.info("创建用户分群: {}", segment.getSegmentName());

        if (segment.getSegmentCode() == null || segment.getSegmentCode().isEmpty()) {
            segment.setSegmentCode(generateSegmentCode());
        }

        UserSegment existingSegment = userSegmentMapper.selectBySegmentCode(segment.getSegmentCode());
        if (existingSegment != null) {
            throw new RuntimeException("分群代码已存在: " + segment.getSegmentCode());
        }

        segment.setUserCount(0L);
        segment.setStatus("active");
        segment.setCreatedAt(LocalDateTime.now());
        segment.setUpdatedAt(LocalDateTime.now());

        userSegmentMapper.insert(segment);

        logger.info("用户分群创建成功，ID: {}", segment.getId());
        return segment;
    }

    @Override
    public UserSegment getSegmentById(Long segmentId) {
        return userSegmentMapper.selectById(segmentId);
    }

    @Override
    public List<UserSegment> getAllSegments() {
        return userSegmentMapper.selectList(null);
    }

    @Override
    public List<UserSegment> getActiveSegments() {
        return userSegmentMapper.selectActiveSegments();
    }

    @Override
    public List<UserSegmentResult> getSegmentUsers(Long segmentId) {
        return getSegmentUsers(segmentId, 0, Integer.MAX_VALUE);
    }

    @Override
    public List<UserSegmentResult> getSegmentUsers(Long segmentId, int page, int size) {
        logger.info("获取分群用户列表，segmentId: {}, page: {}, size: {}", segmentId, page, size);

        UserSegment segment = userSegmentMapper.selectById(segmentId);
        if (segment == null) {
            throw new RuntimeException("分群不存在");
        }

        List<UserSegmentResult> users = new ArrayList<>();

        if ("high_value".equals(segment.getSegmentCode())) {
            users = identifyHighValueUsers();
        } else if ("churn_risk".equals(segment.getSegmentCode())) {
            users = identifyChurnRiskUsers();
        } else {
            users = identifyUsersByRule(parseRulesFromSegment(segment));
        }

        for (UserSegmentResult user : users) {
            user.setSegmentId(segmentId.intValue());
            user.setSegmentName(segment.getSegmentName());
        }

        int start = page * size;
        int end = Math.min(start + size, users.size());
        if (start >= users.size()) {
            return new ArrayList<>();
        }

        return users.subList(start, end);
    }

    @Override
    @Transactional
    public boolean updateSegmentUserCount(Long segmentId) {
        logger.info("更新分群用户数量，segmentId: {}", segmentId);

        List<UserSegmentResult> users = getSegmentUsers(segmentId);
        long userCount = users.size();

        int result = userSegmentMapper.updateUserCount(segmentId, userCount);
        return result > 0;
    }

    @Override
    @Transactional
    public UserSegment updateSegment(UserSegment segment) {
        logger.info("更新用户分群: {}", segment.getId());

        UserSegment existingSegment = userSegmentMapper.selectById(segment.getId());
        if (existingSegment == null) {
            throw new RuntimeException("分群不存在");
        }

        segment.setUpdatedAt(LocalDateTime.now());
        userSegmentMapper.updateById(segment);

        return userSegmentMapper.selectById(segment.getId());
    }

    @Override
    @Transactional
    public boolean deleteSegment(Long segmentId) {
        logger.info("删除用户分群: {}", segmentId);

        int result = userSegmentMapper.deleteById(segmentId);
        return result > 0;
    }

    @Override
    @Transactional
    public boolean addUsersToSegment(Long segmentId, List<Integer> userIds) {
        logger.info("添加用户到分群，segmentId: {}, 用户数: {}", segmentId, userIds.size());

        UserSegment segment = userSegmentMapper.selectById(segmentId);
        if (segment == null) {
            throw new RuntimeException("分群不存在");
        }

        updateSegmentUserCount(segmentId);

        return true;
    }

    @Override
    @Transactional
    public boolean removeUsersFromSegment(Long segmentId, List<Integer> userIds) {
        logger.info("从分群移除用户，segmentId: {}, 用户数: {}", segmentId, userIds.size());

        UserSegment segment = userSegmentMapper.selectById(segmentId);
        if (segment == null) {
            throw new RuntimeException("分群不存在");
        }

        updateSegmentUserCount(segmentId);

        return true;
    }

    @Override
    public List<UserSegmentResult> identifyUsersByRule(UserSegmentRule rule) {
        logger.info("根据规则识别用户，规则: {}", rule.getRuleName());

        if ("high_value".equals(rule.getRuleType())) {
            return identifyHighValueUsers(rule);
        } else if ("churn_risk".equals(rule.getRuleType())) {
            return identifyChurnRiskUsers(rule);
        }

        return new ArrayList<>();
    }

    @Override
    public int calculateUserValueScore(Integer userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            return 0;
        }

        UserSegmentResult result = buildUserSegmentResult(user, "score", "价值评分");
        calculateUserMetrics(result);

        int score = 0;

        BigDecimal consumptionScore = result.getTotalConsumption()
                .divide(new BigDecimal("100"), 0, RoundingMode.DOWN)
                .min(new BigDecimal("40"));
        score += consumptionScore.intValue();

        int frequencyScore = Math.min(result.getConsumptionCount() * 2, 20);
        score += frequencyScore;

        int petScore = Math.min(result.getPetCount() * 5, 15);
        score += petScore;

        int activityScore = Math.min(result.getActivityScore() / 10, 25);
        score += activityScore;

        return Math.min(score, 100);
    }

    @Override
    public int calculateChurnRiskScore(Integer userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            return 100;
        }

        UserSegmentResult result = buildUserSegmentResult(user, "risk", "流失风险评分");
        calculateUserMetrics(result);

        int score = 0;

        int inactiveDays = result.getInactiveDays();
        if (inactiveDays > 60) {
            score += 40;
        } else if (inactiveDays > 30) {
            score += 30;
        } else if (inactiveDays > 14) {
            score += 15;
        }

        int intervalDays = result.getConsumptionIntervalDays();
        if (intervalDays > 90) {
            score += 30;
        } else if (intervalDays > 60) {
            score += 20;
        } else if (intervalDays > 30) {
            score += 10;
        }

        if (result.getConsumptionCount() < 3) {
            score += 20;
        } else if (result.getConsumptionCount() < 5) {
            score += 10;
        }

        if (result.getActivityScore() < 20) {
            score += 10;
        }

        return Math.min(score, 100);
    }

    @Override
    @Transactional
    public void refreshAllSegments() {
        logger.info("刷新所有分群");

        List<UserSegment> activeSegments = getActiveSegments();

        for (UserSegment segment : activeSegments) {
            try {
                updateSegmentUserCount(segment.getId());
                logger.info("分群 {} 刷新完成", segment.getSegmentName());
            } catch (Exception e) {
                logger.error("刷新分群 {} 失败", segment.getSegmentName(), e);
            }
        }

        logger.info("所有分群刷新完成");
    }

    private UserSegmentResult buildUserSegmentResult(User user, String segmentType, String segmentName) {
        return UserSegmentResult.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .phone(user.getPhone())
                .email(user.getEmail())
                .segmentType(segmentType)
                .segmentName(segmentName)
                .identifiedAt(LocalDateTime.now())
                .build();
    }

    private void calculateUserMetrics(UserSegmentResult result) {
        Integer userId = result.getUserId();

        List<ProductOrder> orders = productOrderMapper.selectList(
                new LambdaQueryWrapper<ProductOrder>()
                        .eq(ProductOrder::getUserId, userId)
                        .in(ProductOrder::getStatus, "completed", "delivered")
        );

        BigDecimal totalConsumption = orders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        result.setTotalConsumption(totalConsumption);
        result.setConsumptionCount(orders.size());

        LocalDateTime lastOrderTime = orders.stream()
                .map(ProductOrder::getCreatedAt)
                .filter(Objects::nonNull)
                .max(LocalDateTime::compareTo)
                .orElse(null);
        result.setLastConsumptionTime(lastOrderTime);

        long petCount = petMapper.selectCount(
                new LambdaQueryWrapper<Pet>().eq(Pet::getUserId, userId)
        );
        result.setPetCount((int) petCount);

        List<Appointment> appointments = appointmentMapper.selectList(
                new LambdaQueryWrapper<Appointment>()
                        .eq(Appointment::getUserId, userId)
        );

        long appointmentCount = appointments.size();
        int activityScore = calculateActivityScore(orders.size(), (int) appointmentCount, (int) petCount);
        result.setActivityScore(activityScore);

        LocalDateTime lastLoginTime = userMapper.selectById(userId).getUpdatedAt();
        result.setLastLoginTime(lastLoginTime);

        int inactiveDays = 0;
        if (lastLoginTime != null) {
            inactiveDays = (int) ChronoUnit.DAYS.between(lastLoginTime, LocalDateTime.now());
        }
        result.setInactiveDays(inactiveDays);

        int consumptionIntervalDays = 0;
        if (lastOrderTime != null) {
            consumptionIntervalDays = (int) ChronoUnit.DAYS.between(lastOrderTime, LocalDateTime.now());
        }
        result.setConsumptionIntervalDays(consumptionIntervalDays);
    }

    private int calculateActivityScore(int orderCount, int appointmentCount, int petCount) {
        int score = 0;

        score += Math.min(orderCount * 3, 30);
        score += Math.min(appointmentCount * 5, 40);
        score += Math.min(petCount * 10, 30);

        return Math.min(score, 100);
    }

    private boolean evaluateHighValueRule(UserSegmentResult result, UserSegmentRule rule) {
        boolean matches = true;

        if (rule.getMinConsumptionAmount() != null) {
            matches = matches && result.getTotalConsumption().compareTo(rule.getMinConsumptionAmount()) >= 0;
        }

        if (rule.getMaxConsumptionAmount() != null) {
            matches = matches && result.getTotalConsumption().compareTo(rule.getMaxConsumptionAmount()) <= 0;
        }

        if (rule.getMinConsumptionCount() != null) {
            matches = matches && result.getConsumptionCount() >= rule.getMinConsumptionCount();
        }

        if (rule.getMaxConsumptionCount() != null) {
            matches = matches && result.getConsumptionCount() <= rule.getMaxConsumptionCount();
        }

        if (rule.getMinPetCount() != null) {
            matches = matches && result.getPetCount() >= rule.getMinPetCount();
        }

        if (rule.getMaxPetCount() != null) {
            matches = matches && result.getPetCount() <= rule.getMaxPetCount();
        }

        if (rule.getMinActivityScore() != null) {
            matches = matches && result.getActivityScore() >= rule.getMinActivityScore();
        }

        if (rule.getMaxActivityScore() != null) {
            matches = matches && result.getActivityScore() <= rule.getMaxActivityScore();
        }

        return matches;
    }

    private boolean evaluateChurnRiskRule(UserSegmentResult result, UserSegmentRule rule) {
        boolean matches = true;

        if (rule.getMinInactiveDays() != null) {
            matches = matches && result.getInactiveDays() >= rule.getMinInactiveDays();
        }

        if (rule.getMaxInactiveDays() != null) {
            matches = matches && result.getInactiveDays() <= rule.getMaxInactiveDays();
        }

        if (rule.getMinConsumptionIntervalDays() != null) {
            matches = matches && result.getConsumptionIntervalDays() >= rule.getMinConsumptionIntervalDays();
        }

        if (rule.getMaxConsumptionIntervalDays() != null) {
            matches = matches && result.getConsumptionIntervalDays() <= rule.getMaxConsumptionIntervalDays();
        }

        return matches;
    }

    private String buildHighValueReason(UserSegmentResult result, UserSegmentRule rule) {
        StringBuilder reason = new StringBuilder("符合高价值用户条件：");

        if (rule.getMinConsumptionAmount() != null && result.getTotalConsumption().compareTo(rule.getMinConsumptionAmount()) >= 0) {
            reason.append(String.format("消费金额%.2f元；", result.getTotalConsumption()));
        }

        if (rule.getMinConsumptionCount() != null && result.getConsumptionCount() >= rule.getMinConsumptionCount()) {
            reason.append(String.format("消费%d次；", result.getConsumptionCount()));
        }

        if (rule.getMinPetCount() != null && result.getPetCount() >= rule.getMinPetCount()) {
            reason.append(String.format("拥有%d只宠物；", result.getPetCount()));
        }

        if (rule.getMinActivityScore() != null && result.getActivityScore() >= rule.getMinActivityScore()) {
            reason.append(String.format("活跃度%d分；", result.getActivityScore()));
        }

        return reason.toString();
    }

    private String buildChurnRiskReason(UserSegmentResult result, UserSegmentRule rule) {
        StringBuilder reason = new StringBuilder("存在流失风险：");

        if (rule.getMinInactiveDays() != null && result.getInactiveDays() >= rule.getMinInactiveDays()) {
            reason.append(String.format("已%d天未登录；", result.getInactiveDays()));
        }

        if (rule.getMinConsumptionIntervalDays() != null && result.getConsumptionIntervalDays() >= rule.getMinConsumptionIntervalDays()) {
            reason.append(String.format("消费间隔%d天；", result.getConsumptionIntervalDays()));
        }

        if (result.getChurnRiskScore() >= 60) {
            reason.append("风险评分较高");
        }

        return reason.toString();
    }

    private String determineRiskLevel(int churnRiskScore) {
        if (churnRiskScore >= 70) {
            return "high";
        } else if (churnRiskScore >= 40) {
            return "medium";
        } else {
            return "low";
        }
    }

    private String generateSegmentCode() {
        return "SEG_" + System.currentTimeMillis();
    }

    private UserSegmentRule parseRulesFromSegment(UserSegment segment) {
        UserSegmentRule rule = new UserSegmentRule();
        rule.setRuleName(segment.getSegmentName());
        rule.setRuleType("high_value");

        if (segment.getRules() != null && !segment.getRules().isEmpty()) {
            try {
                String[] parts = segment.getRules().split(",");
                for (String part : parts) {
                    String[] keyValue = part.split(":");
                    if (keyValue.length == 2) {
                        String key = keyValue[0].trim();
                        String value = keyValue[1].trim();

                        switch (key) {
                            case "minConsumptionAmount":
                                rule.setMinConsumptionAmount(new BigDecimal(value));
                                break;
                            case "minConsumptionCount":
                                rule.setMinConsumptionCount(Integer.parseInt(value));
                                break;
                            case "minPetCount":
                                rule.setMinPetCount(Integer.parseInt(value));
                                break;
                            case "minActivityScore":
                                rule.setMinActivityScore(Integer.parseInt(value));
                                break;
                            case "ruleType":
                                rule.setRuleType(value);
                                break;
                            case "minInactiveDays":
                                rule.setMinInactiveDays(Integer.parseInt(value));
                                break;
                            case "minConsumptionIntervalDays":
                                rule.setMinConsumptionIntervalDays(Integer.parseInt(value));
                                break;
                        }
                    }
                }
            } catch (Exception e) {
                logger.warn("解析分群规则失败，使用默认规则", e);
            }
        }

        return rule;
    }
}
